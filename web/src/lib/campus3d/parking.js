import * as THREE from 'three';
import { STALL_DIMS, generateAllStalls, getBuildingById, localToWorld } from './layout-data.js';

function mergeBoxMatrices(matrices) {
  const baseGeo = new THREE.BoxGeometry(1, 1, 1);
  const posAttr = baseGeo.attributes.position;
  const normAttr = baseGeo.attributes.normal;
  const idxAttr = baseGeo.index;

  const vertCount = posAttr.count;
  const idxCount = idxAttr.count;
  const totalVerts = vertCount * matrices.length;
  const totalIdx = idxCount * matrices.length;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIdx);

  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();

  matrices.forEach((m, mi) => {
    const vOff = mi * vertCount;
    const iOff = mi * idxCount;
    normalMat.getNormalMatrix(m);

    for (let i = 0; i < vertCount; i++) {
      v.fromBufferAttribute(posAttr, i).applyMatrix4(m);
      n.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
      positions[(vOff + i) * 3] = v.x;
      positions[(vOff + i) * 3 + 1] = v.y;
      positions[(vOff + i) * 3 + 2] = v.z;
      normals[(vOff + i) * 3] = n.x;
      normals[(vOff + i) * 3 + 1] = n.y;
      normals[(vOff + i) * 3 + 2] = n.z;
    }
    for (let i = 0; i < idxCount; i++) {
      indices[iOff + i] = idxAttr.getX(i) + vOff;
    }
  });

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
}

const CAR_PALETTE = [
  '#f2f4f7', // white Ayla (Photo 8)
  '#c4c9cf', // silver APV (Photo 8)
  '#c81e24', // red Sienta (Photo 7)
  '#d44b27', // burnt orange (Image 2)
  '#2d333b', // dark graphite
  '#2b6cb0', // steel blue
];

const MOTO_PALETTE = [
  '#1f2329', // matte black
  '#e5e7eb', // pearl white
  '#991b1b', // crimson red
  '#1e3a8a', // navy blue
  '#64748b', // slate grey
  '#14532d', // dark green Vario (Photo 2)
];

export function buildParkingAndVehicles(tex, assets) {
  const root = new THREE.Group();
  root.name = 'ParkingAndVehicles';

  const { stalls, zonesMeta } = generateAllStalls();
  const carStalls = stalls.filter((s) => s.type === 'car');
  const motoStalls = stalls.filter((s) => s.type === 'moto');
  const occupiedCars = carStalls.filter((s) => s.occupied);
  const occupiedMotos = motoStalls.filter((s) => s.occupied);

  // 1. Merged painted parking bay lines
  const carLineMats = [];
  const motoLineMats = [];
  const wheelStopMats = [];
  const dummy = new THREE.Object3D();

  const buildStallLines = (stall, targetArr, lineThickness, yHeight) => {
    const hw = stall.width / 2;
    const hl = stall.length / 2;
    const c = Math.cos(stall.rotY);
    const s = Math.sin(stall.rotY);

    for (const side of [-1, 1]) {
      const lx = side * hw;
      dummy.position.set(stall.x + lx * c, yHeight, stall.z - lx * s);
      dummy.rotation.set(0, stall.rotY, 0);
      dummy.scale.set(lineThickness, 0.012, stall.length);
      dummy.updateMatrix();
      targetArr.push(dummy.matrix.clone());
    }
    const bz = -hl;
    dummy.position.set(stall.x + bz * s, yHeight, stall.z + bz * c);
    dummy.rotation.set(0, stall.rotY, 0);
    dummy.scale.set(stall.width + lineThickness, 0.012, lineThickness);
    dummy.updateMatrix();
    targetArr.push(dummy.matrix.clone());
  };

  for (const s of carStalls) {
    buildStallLines(s, carLineMats, 0.11, 0.025);
    const cos = Math.cos(s.rotY);
    const sin = Math.sin(s.rotY);
    const offsetZ = -s.length * 0.42;
    dummy.position.set(s.x + offsetZ * sin, 0.09, s.z + offsetZ * cos);
    dummy.rotation.set(0, s.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    wheelStopMats.push(dummy.matrix.clone());
  }

  for (const s of motoStalls) {
    buildStallLines(s, motoLineMats, 0.055, 0.026);
  }

  // White lane-divider lines along the two driving aisles between the 5 NW Lecture motorbike rows
  const lecture = getBuildingById('lecture');
  for (const lz of [-15.4, -17.3, -22.3, -24.2]) {
    const wp = localToWorld(lecture, -1.0, lz);
    dummy.position.set(wp.x, 0.027, wp.z);
    dummy.rotation.set(0, lecture.rotY, 0);
    dummy.scale.set(28.8, 0.012, 0.12);
    dummy.updateMatrix();
    motoLineMats.push(dummy.matrix.clone());
  }

  root.add(
    new THREE.Mesh(
      mergeBoxMatrices(carLineMats),
      new THREE.MeshBasicMaterial({ color: '#f1f5f9' })
    )
  );
  root.add(
    new THREE.Mesh(
      mergeBoxMatrices(motoLineMats),
      new THREE.MeshBasicMaterial({ color: '#fbbf24' })
    )
  );

  // Black-and-yellow striped curb wheel stops (Photos 2, 7, 8)
  const wheelStopInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.4, 0.16, 0.2),
    tex.materials.wheelStopStripe,
    wheelStopMats.length
  );
  wheelStopMats.forEach((m, i) => wheelStopInst.setMatrixAt(i, m));
  wheelStopInst.castShadow = true;
  wheelStopInst.receiveShadow = true;
  root.add(wheelStopInst);

  // 2. Zone highlight overlays & pickables
  const zoneOverlayGroup = new THREE.Group();
  const zonePickables = [];
  const zoneVisuals = new Map();

  for (const zone of zonesMeta) {
    const isCar = zone.type === 'car';
    const dims = STALL_DIMS[zone.type];
    const baseColor = isCar ? '#38bdf8' : '#f59e0b';

    const overlayMat = new THREE.MeshBasicMaterial({
      color: baseColor,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const borderMat = new THREE.LineBasicMaterial({
      color: isCar ? '#7dd3fc' : '#fcd34d',
      transparent: true,
      opacity: 0.85,
    });

    const meshes = [];
    for (const strip of zone.strips) {
      const parent = getBuildingById(strip.parent);
      const rows = strip.rows || 1;
      const stripLen = strip.count * strip.pitch + 0.6;
      const stripDep = rows === 2 ? strip.rowGap + dims.length + 0.6 : dims.length + 0.6;

      const wp = localToWorld(parent, strip.localCenterX, strip.localCenterZ);
      const planeGeo = new THREE.PlaneGeometry(stripLen, stripDep);
      planeGeo.rotateX(-Math.PI / 2);

      const hitMesh = new THREE.Mesh(planeGeo, overlayMat);
      hitMesh.position.set(wp.x, 0.04, wp.z);
      hitMesh.rotation.y = parent.rotY + strip.localRotY;
      hitMesh.userData.zoneId = zone.id;

      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(planeGeo), borderMat);
      hitMesh.add(edge);

      zoneOverlayGroup.add(hitMesh);
      zonePickables.push(hitMesh);
      meshes.push(hitMesh);
    }

    zoneVisuals.set(zone.id, { overlayMat, borderMat, baseOpacity: 0.22, meshes });
  }
  root.add(zoneOverlayGroup);

  // 3. Instanced Forma GLB Cars (5 InstancedMesh draw calls total)
  const carParts = assets.car;
  const carPaintMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.2,
    metalness: 0.6,
    envMapIntensity: 1.35,
  });

  const carBodyInst = new THREE.InstancedMesh(carParts.car_body.geometry, carPaintMat, occupiedCars.length);
  const carGlassInst = new THREE.InstancedMesh(carParts.car_glass.geometry, carParts.car_glass.material, occupiedCars.length);
  const carWheelsInst = new THREE.InstancedMesh(carParts.car_wheels.geometry, carParts.car_wheels.material, occupiedCars.length);
  const carRimsInst = new THREE.InstancedMesh(carParts.car_rims.geometry, carParts.car_rims.material, occupiedCars.length);
  const carTrimInst = new THREE.InstancedMesh(carParts.car_trim.geometry, carParts.car_trim.material, occupiedCars.length);

  [carBodyInst, carGlassInst, carWheelsInst, carRimsInst, carTrimInst].forEach((inst) => {
    inst.castShadow = true;
    inst.receiveShadow = true;
  });

  const tempColor = new THREE.Color();
  occupiedCars.forEach((s, idx) => {
    const yaw = s.rotY + s.jitterYaw;
    dummy.position.set(s.x + s.jitterX, 0.02, s.z + s.jitterZ);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();

    carBodyInst.setMatrixAt(idx, dummy.matrix);
    carGlassInst.setMatrixAt(idx, dummy.matrix);
    carWheelsInst.setMatrixAt(idx, dummy.matrix);
    carRimsInst.setMatrixAt(idx, dummy.matrix);
    carTrimInst.setMatrixAt(idx, dummy.matrix);

    const hex = CAR_PALETTE[Math.floor(s.colorSeed * CAR_PALETTE.length) % CAR_PALETTE.length];
    tempColor.set(hex);
    carBodyInst.setColorAt(idx, tempColor);
  });

  root.add(carBodyInst, carGlassInst, carWheelsInst, carRimsInst, carTrimInst);

  // 4. Instanced Forma GLB Scooters (4 InstancedMesh draw calls total)
  const motoParts = assets.scooter;
  const motoPaintMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.24,
    metalness: 0.48,
    envMapIntensity: 1.15,
  });

  const motoBodyInst = new THREE.InstancedMesh(motoParts.moto_body.geometry, motoPaintMat, occupiedMotos.length);
  const motoDarkInst = new THREE.InstancedMesh(motoParts.moto_dark.geometry, motoParts.moto_dark.material, occupiedMotos.length);
  const motoWheelsInst = new THREE.InstancedMesh(motoParts.moto_wheels.geometry, motoParts.moto_wheels.material, occupiedMotos.length);
  const motoChromeInst = new THREE.InstancedMesh(motoParts.moto_chrome.geometry, motoParts.moto_chrome.material, occupiedMotos.length);

  motoBodyInst.castShadow = true;
  motoBodyInst.receiveShadow = true;
  motoDarkInst.castShadow = false;
  motoDarkInst.receiveShadow = false;
  motoWheelsInst.castShadow = false;
  motoWheelsInst.receiveShadow = false;

  occupiedMotos.forEach((s, idx) => {
    const yaw = s.rotY + s.jitterYaw;
    dummy.position.set(s.x + s.jitterX, 0.02, s.z + s.jitterZ);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();

    motoBodyInst.setMatrixAt(idx, dummy.matrix);
    motoDarkInst.setMatrixAt(idx, dummy.matrix);
    motoWheelsInst.setMatrixAt(idx, dummy.matrix);
    motoChromeInst.setMatrixAt(idx, dummy.matrix);

    const hex = MOTO_PALETTE[Math.floor(s.colorSeed * MOTO_PALETTE.length) % MOTO_PALETTE.length];
    tempColor.set(hex);
    motoBodyInst.setColorAt(idx, tempColor);
  });

  root.add(motoBodyInst, motoDarkInst, motoWheelsInst, motoChromeInst);

  return {
    group: root,
    zonesMeta,
    zoneOverlayGroup,
    zonePickables,
    zoneVisuals,
  };
}
