import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_FILES = [
  { key: 'car', file: 'car-mpv.glb', rotateY: Math.PI },
  { key: 'scooter', file: 'scooter.glb', rotateY: Math.PI },
  { key: 'shelter', file: 'canopy-shelter.glb', rotateY: 0 },
  { key: 'chiller', file: 'ac-chiller.glb', rotateY: 0 },
  { key: 'bollard', file: 'bollard-lamp.glb', rotateY: 0 },
  { key: 'trafo', file: 'pln-transformer.glb', rotateY: 0 },
];

function extractModelParts(gltf, rotateY = 0) {
  gltf.scene.updateMatrixWorld(true);
  const parts = {};
  let minY = Infinity;
  const rotMat = rotateY !== 0 ? new THREE.Matrix4().makeRotationY(rotateY) : null;

  gltf.scene.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return;
    const geo = obj.geometry.clone();
    geo.applyMatrix4(obj.matrixWorld);
    if (rotMat) geo.applyMatrix4(rotMat);
    geo.computeBoundingBox();
    if (geo.boundingBox && geo.boundingBox.min.y < minY) {
      minY = geo.boundingBox.min.y;
    }
    const name = obj.name || `part_${Object.keys(parts).length}`;
    parts[name] = {
      geometry: geo,
      material: obj.material,
      name,
    };
  });

  // Ground lowest vertex across all parts of this model to y = 0
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-4) {
    Object.values(parts).forEach((p) => {
      p.geometry.translate(0, -minY, 0);
      p.geometry.computeBoundingBox();
    });
  }

  return parts;
}

export async function loadFormaAssets() {
  const loader = new GLTFLoader();
  const base = import.meta.env.BASE_URL || '/';

  const entries = await Promise.all(
    MODEL_FILES.map(async ({ key, file, rotateY }) => {
      const gltf = await loader.loadAsync(`${base}models/${file}`);
      return [key, extractModelParts(gltf, rotateY)];
    })
  );

  return Object.fromEntries(entries);
}
