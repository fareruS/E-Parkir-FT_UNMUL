import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { createTextureLibrary } from './textures.js';
import { loadFormaAssets } from './model-loader.js';
import { buildAllBuildings } from './buildings.js';
import { buildEnvironment } from './environment.js';
import { buildParkingAndVehicles } from './parking.js';

export const AREA_TO_ZONE_ID = {
  'gedung-c-mobil': 'car-lecture',
  'gedung-c-motor': 'moto-lecture-wrap',
  'gedung-d-mobil': 'car-lab',
  'gedung-d-motor': 'moto-ict-ne',
  'masjaya-mobil': 'car-masjaya',
  'masjaya-motor': 'moto-masjaya-se',
};

export const ZONE_TO_AREA_ID = Object.fromEntries(
  Object.entries(AREA_TO_ZONE_ID).map(([areaId, zoneId]) => [zoneId, areaId])
);

export const CAMERA_PRESETS = {
  overview: { pos: [-26, 52, 86], target: [4, 4, 8] },
  entrance: { pos: [-3, 6.5, 68], target: [6, 7, 16] },
  courtyard: { pos: [-2, 13, 18], target: [0, 5, -18] },
  rear: { pos: [-56, 14, -14], target: [-28, 3, -44] },
};

const LIGHTING_PRESETS = {
  day: {
    elevation: 36,
    azimuth: 142,
    turbidity: 3.2,
    rayleigh: 2.3,
    mieCoefficient: 0.004,
    mieDirectionalG: 0.78,
    sunColor: 0xfff6e5,
    sunIntensity: 2.8,
    hemiSky: 0xbfe2ff,
    hemiGround: 0x5c6850,
    hemiIntensity: 0.82,
    fogColor: 0xcfe4f5,
    fogDensity: 0.0014,
    exposure: 0.92,
    lampGlow: 0.15,
  },
  sunset: {
    elevation: 7.5,
    azimuth: 245,
    turbidity: 9.5,
    rayleigh: 3.1,
    mieCoefficient: 0.008,
    mieDirectionalG: 0.86,
    sunColor: 0xffab5e,
    sunIntensity: 2.7,
    hemiSky: 0xf4a872,
    hemiGround: 0x3b3342,
    hemiIntensity: 0.72,
    fogColor: 0xdba078,
    fogDensity: 0.0024,
    exposure: 0.92,
    lampGlow: 2.2,
  },
};

const STATUS_COLORS = {
  Tersedia: { fill: '#16a34a', border: '#4ade80' },
  'Hampir Penuh': { fill: '#d97706', border: '#fbbf24' },
  Penuh: { fill: '#dc2626', border: '#f87171' },
};

const yieldFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

// Match exact 2D orthographic top-down extent (cx=6, cz=-2, 148m x 132m, FOV=48deg)
function getMatchedOverheadPose(aspect = 1) {
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(24));
  const distV = 66 / tanHalfFov;
  const distH = 74 / (tanHalfFov * Math.max(0.25, aspect));
  const heightY = Math.max(distV, distH);
  return {
    pos: [6, heightY, 2.5],
    target: [6, 0, -2],
  };
}

function disposeObject3D(root) {
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const mat of mats) {
      for (const value of Object.values(mat)) {
        if (value && typeof value === 'object' && value.isTexture && !value.userData?.sharedAsset) {
          value.dispose();
        }
      }
      mat.dispose();
    }
  });
}

export function createCampus3DScene(container, options = {}) {
  let disposed = false;
  let rafId = 0;
  let resizeRafId = 0;
  let pendingFrames = 0;
  let camAnim = null;
  let parking = null;
  let latestAreas = options.initialAreas ?? [];
  let latestSelectedId = options.initialSelectedAreaId ?? '';
  let latestFilter = options.initialVehicleFilter ?? 'all';
  let pendingFlyAreaId = null;
  let lastW = Math.max(1, container.clientWidth || 360);
  let lastH = Math.max(1, container.clientHeight || 320);

  let renderer;
  const dpr = window.devicePixelRatio || 1;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: dpr < 2,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    options.onError?.(err);
    return null;
  }

  renderer.setPixelRatio(Math.min(dpr, 1.15));
  renderer.setSize(lastW, lastH, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(LIGHTING_PRESETS.day.fogColor, LIGHTING_PRESETS.day.fogDensity);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(48, lastW / lastH, 0.5, 1200);
  const startPose = options.startFromTopDown
    ? getMatchedOverheadPose(lastW / lastH)
    : CAMERA_PRESETS.overview;
  camera.position.set(...startPose.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI * 0.475;
  controls.minDistance = 16;
  controls.maxDistance = options.startFromTopDown ? 420 : 210;
  controls.target.set(...startPose.target);
  controls.update();

  const lastCamPos = camera.position.clone();
  const lastTarget = controls.target.clone();
  let lastFrame = performance.now();
  let isLoopActive = false;

  const setLoopActive = (active) => {
    if (isLoopActive === active) return;
    isLoopActive = active;
    options.onActivityChange?.(active);
  };

  function animate(now) {
    if (disposed) {
      rafId = 0;
      setLoopActive(false);
      return;
    }

    const dt = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;

    if (camAnim) {
      camAnim.progress = Math.min(1, camAnim.progress + dt * camAnim.speed);
      const t = camAnim.progress;
      const eased = camAnim.smoothDrop
        ? t < 0.5
          ? 4 * t * t * t
          : 1 - Math.pow(-2 * t + 2, 3) / 2
        : 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, eased);
      controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, eased);
      if (camAnim.progress >= 1) {
        if (camAnim.smoothDrop) controls.maxDistance = 210;
        camAnim = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    if (pendingFrames > 0) pendingFrames -= 1;

    const moved =
      camera.position.distanceToSquared(lastCamPos) +
        controls.target.distanceToSquared(lastTarget) >
      1e-6;
    lastCamPos.copy(camera.position);
    lastTarget.copy(controls.target);

    if (camAnim !== null || pendingFrames > 0 || moved) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = 0;
      setLoopActive(false);
    }
  }

  function requestRender(frames = 4) {
    if (disposed) return;
    pendingFrames = Math.max(pendingFrames, frames);
    setLoopActive(true);
    if (!rafId) {
      lastFrame = performance.now();
      rafId = requestAnimationFrame(animate);
    }
  }

  const onControlsStart = () => {
    camAnim = null;
    requestRender(8);
  };
  const onControlsChange = () => {
    requestRender(6);
  };
  controls.addEventListener('start', onControlsStart);
  controls.addEventListener('change', onControlsChange);

  const skyScene = new THREE.Scene();
  const sky = new Sky();
  sky.scale.setScalar(100);
  skyScene.add(sky);

  const cubeRtType = renderer.capabilities.isWebGL2
    ? THREE.HalfFloatType
    : THREE.UnsignedByteType;
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const lightingCache = new Map();

  const hemiLight = new THREE.HemisphereLight(0xbfe2ff, 0x5c6850, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff6e5, 2.8);
  sunLight.castShadow = true;
  const shadowDim = window.innerWidth < 768 ? 1024 : 1536;
  sunLight.shadow.mapSize.set(shadowDim, shadowDim);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 260;
  const shadowExtent = 82;
  sunLight.shadow.camera.left = -shadowExtent;
  sunLight.shadow.camera.right = shadowExtent;
  sunLight.shadow.camera.top = shadowExtent;
  sunLight.shadow.camera.bottom = -shadowExtent;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.04;
  sunLight.target.position.set(0, 0, 12);
  scene.add(sunLight);
  scene.add(sunLight.target);

  let bulbMat = null;

  function applyLighting(mode = 'day') {
    if (disposed) return;
    const key = LIGHTING_PRESETS[mode] ? mode : 'day';
    const cfg = LIGHTING_PRESETS[key];

    const phi = THREE.MathUtils.degToRad(90 - cfg.elevation);
    const theta = THREE.MathUtils.degToRad(cfg.azimuth);
    const sunDir = new THREE.Vector3().setFromSphericalCoords(1, phi, theta);

    sunLight.position.copy(sunDir).multiplyScalar(120).add(new THREE.Vector3(0, 0, 12));
    sunLight.color.setHex(cfg.sunColor);
    sunLight.intensity = cfg.sunIntensity;

    hemiLight.color.setHex(cfg.hemiSky);
    hemiLight.groundColor.setHex(cfg.hemiGround);
    hemiLight.intensity = cfg.hemiIntensity;

    fog.color.setHex(cfg.fogColor);
    fog.density = cfg.fogDensity;
    renderer.toneMappingExposure = cfg.exposure;
    if (bulbMat) bulbMat.emissiveIntensity = cfg.lampGlow;

    let cached = lightingCache.get(key);
    if (!cached) {
      const uniforms = sky.material.uniforms;
      uniforms.turbidity.value = cfg.turbidity;
      uniforms.rayleigh.value = cfg.rayleigh;
      uniforms.mieCoefficient.value = cfg.mieCoefficient;
      uniforms.mieDirectionalG.value = cfg.mieDirectionalG;
      uniforms.sunPosition.value.copy(sunDir);

      const bgRT = new THREE.WebGLCubeRenderTarget(128, {
        type: cubeRtType,
        generateMipmaps: false,
      });
      const skyCubeCam = new THREE.CubeCamera(0.1, 500, bgRT);
      skyScene.add(skyCubeCam);
      skyCubeCam.update(renderer, skyScene);
      skyScene.remove(skyCubeCam);

      const envRT = pmremGenerator.fromScene(skyScene, 0.04);
      cached = { bgRT, envRT };
      lightingCache.set(key, cached);
    }

    scene.background = cached.bgRT.texture;
    scene.environment = cached.envRT.texture;
    renderer.shadowMap.needsUpdate = true;
    requestRender(4);
  }

  function flyTo(pos, target, flyOpts = {}) {
    if (disposed) return;
    camAnim = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...pos),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...target),
      progress: 0,
      speed: flyOpts.speed ?? 1.45,
      smoothDrop: Boolean(flyOpts.smoothDrop),
    };
    requestRender(8);
  }

  function applyAreaSync() {
    if (!parking || disposed) return;
    const areaMap = new Map(latestAreas.map((a) => [a.id, a]));
    const selectedZoneId = AREA_TO_ZONE_ID[latestSelectedId] ?? null;

    parking.zoneVisuals.forEach((vis, zoneId) => {
      const mappedAreaId = ZONE_TO_AREA_ID[zoneId];
      const area = mappedAreaId ? areaMap.get(mappedAreaId) : undefined;
      const visible =
        !latestFilter ||
        latestFilter === 'all' ||
        !area ||
        area.vehicle === latestFilter;

      for (const mesh of vis.meshes) {
        mesh.visible = visible;
      }

      if (!visible) return;

      const palette =
        (area && STATUS_COLORS[area.status]) || STATUS_COLORS.Tersedia;
      const isSelected = zoneId === selectedZoneId;

      vis.overlayMat.color.set(palette.fill);
      vis.borderMat.color.set(palette.border);
      vis.overlayMat.opacity = isSelected ? 0.52 : 0.24;
      vis.borderMat.opacity = isSelected ? 1.0 : 0.8;
    });

    requestRender(2);
  }

  function flyToArea(areaId) {
    if (!areaId) return;
    if (!parking) {
      pendingFlyAreaId = areaId;
      return;
    }
    const zoneId = AREA_TO_ZONE_ID[areaId];
    if (!zoneId) return;
    const meta = parking.zonesMeta.find((z) => z.id === zoneId);
    if (meta?.cameraPreset) {
      flyTo(meta.cameraPreset.pos, meta.cameraPreset.target);
    }
  }

  // Click raycasting on 3D zone strips (ignores drags > 6px)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDown = null;

  const onPointerDown = (e) => {
    pointerDown = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e) => {
    if (!pointerDown || !parking || disposed) return;
    const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
    pointerDown = null;
    if (dist > 6) return;

    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const visiblePickables = parking.zonePickables.filter((mesh) => mesh.visible);
    const hits = raycaster.intersectObjects(visiblePickables, false);
    if (hits.length > 0) {
      const zoneId = hits[0].object.userData.zoneId;
      const areaId = ZONE_TO_AREA_ID[zoneId];
      if (areaId) options.onSelectArea?.(areaId);
    }
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  const resizeObserver = new ResizeObserver((entries) => {
    if (disposed) return;
    const entry = entries[0];
    const w = Math.max(1, Math.round(entry?.contentRect.width ?? container.clientWidth));
    const h = Math.max(1, Math.round(entry?.contentRect.height ?? container.clientHeight));
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    if (resizeRafId) cancelAnimationFrame(resizeRafId);
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = 0;
      if (disposed) return;
      camera.aspect = lastW / lastH;
      camera.updateProjectionMatrix();
      renderer.setSize(lastW, lastH, false);
      requestRender(3);
    });
  });
  resizeObserver.observe(container);

  // Time-sliced scene build to avoid blocking the main UI thread
  (async () => {
    try {
      const texLib = createTextureLibrary();
      await yieldFrame();
      if (disposed) return;

      const assets = await loadFormaAssets();
      await yieldFrame();
      if (disposed) return;

      const buildingsGroup = buildAllBuildings(texLib, assets);
      await yieldFrame();
      if (disposed) {
        disposeObject3D(buildingsGroup);
        return;
      }

      const env = buildEnvironment(texLib, assets);
      await yieldFrame();
      if (disposed) {
        disposeObject3D(buildingsGroup);
        disposeObject3D(env.group);
        return;
      }

      const builtParking = buildParkingAndVehicles(texLib, assets);
      await yieldFrame();
      if (disposed) {
        disposeObject3D(buildingsGroup);
        disposeObject3D(env.group);
        disposeObject3D(builtParking.group);
        return;
      }

      parking = builtParking;
      bulbMat = env.bollardBulbMat;

      scene.add(buildingsGroup);
      scene.add(env.group);
      scene.add(parking.group);

      for (const grp of [buildingsGroup, env.group, parking.group]) {
        grp.updateMatrixWorld(true);
        grp.traverse((obj) => {
          if (obj.isInstancedMesh) obj.computeBoundingSphere();
          obj.matrixAutoUpdate = false;
        });
      }

      applyLighting(options.initialLighting ?? 'day');
      applyAreaSync();

      if (options.startFromTopDown) {
        const matched = getMatchedOverheadPose(lastW / lastH);
        camera.position.set(...matched.pos);
        controls.target.set(...matched.target);
        controls.update();
      } else if (pendingFlyAreaId) {
        flyToArea(pendingFlyAreaId);
        pendingFlyAreaId = null;
      }

      await yieldFrame();
      if (disposed) return;

      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      await yieldFrame();
      if (disposed) return;

      renderer.render(scene, camera);
      requestRender(2);
      options.onReady?.();

      if (options.startFromTopDown) {
        flyTo(CAMERA_PRESETS.overview.pos, CAMERA_PRESETS.overview.target, {
          speed: 0.92,
          smoothDrop: true,
        });
      }
    } catch (err) {
      if (!disposed) options.onError?.(err);
    }
  })();

  return {
    setLighting(mode) {
      applyLighting(mode);
    },
    flyToPreset(key) {
      const preset = CAMERA_PRESETS[key];
      if (preset) flyTo(preset.pos, preset.target);
    },
    flyToArea,
    syncAreas(areas, selectedAreaId, vehicleFilter) {
      latestAreas = areas;
      latestSelectedId = selectedAreaId;
      latestFilter = vehicleFilter;
      applyAreaSync();
    },
    zoomBy(factor) {
      if (disposed) return;
      const offset = camera.position.clone().sub(controls.target);
      const currentDist = offset.length();
      const nextDist = THREE.MathUtils.clamp(
        currentDist * factor,
        controls.minDistance,
        controls.maxDistance
      );
      if (currentDist > 0.001) {
        offset.multiplyScalar(nextDist / currentDist);
        const nextPos = controls.target.clone().add(offset);
        flyTo(
          [nextPos.x, nextPos.y, nextPos.z],
          [controls.target.x, controls.target.y, controls.target.z]
        );
      }
    },
    resetView() {
      flyTo(CAMERA_PRESETS.overview.pos, CAMERA_PRESETS.overview.target);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      rafId = 0;
      resizeRafId = 0;
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      disposeObject3D(scene);
      lightingCache.forEach(({ bgRT, envRT }) => {
        bgRT.dispose();
        envRT.dispose();
      });
      lightingCache.clear();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
