import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BUILDINGS, CENTRAL_STAIR, CONTEXT_BUILDINGS, SITE_PROPS, localToWorld } from './layout-data.js';

const SHRUB_MAT = new THREE.MeshStandardMaterial({ color: '#4c2638', roughness: 0.9 });
const WOOD_MAT = new THREE.MeshStandardMaterial({ color: '#9a6840', roughness: 0.78, metalness: 0.04 });

export function mergeStaticMeshes(root) {
  root.updateMatrixWorld(true);

  const buckets = new Map();
  root.traverse((obj) => {
    if (
      obj.isMesh &&
      !obj.isInstancedMesh &&
      obj.geometry &&
      obj.material &&
      !Array.isArray(obj.material) &&
      !obj.material.transparent
    ) {
      let byShadow = buckets.get(obj.material);
      if (!byShadow) {
        byShadow = new Map();
        buckets.set(obj.material, byShadow);
      }
      const key = `${obj.castShadow ? 1 : 0}:${obj.receiveShadow ? 1 : 0}`;
      let list = byShadow.get(key);
      if (!list) {
        list = [];
        byShadow.set(key, list);
      }
      list.push(obj);
    }
  });

  const keepAttrs = new Set(['position', 'normal', 'uv']);
  for (const [material, byShadow] of buckets) {
    for (const [key, meshes] of byShadow) {
      if (meshes.length <= 1) continue;

      const geos = [];
      let allHaveUv = true;
      for (const m of meshes) {
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        g.applyMatrix4(m.matrixWorld);
        if (!g.attributes.normal) g.computeVertexNormals();
        if (!g.attributes.uv) allHaveUv = false;
        for (const attrName of Object.keys(g.attributes)) {
          if (!keepAttrs.has(attrName)) g.deleteAttribute(attrName);
        }
        g.clearGroups();
        geos.push(g);
      }

      if (!allHaveUv) {
        for (const g of geos) {
          if (g.attributes.uv) g.deleteAttribute('uv');
        }
      }

      const merged = mergeGeometries(geos, false);
      for (const g of geos) g.dispose();
      if (!merged) continue;

      const [castFlag, recvFlag] = key.split(':');
      const mergedMesh = new THREE.Mesh(merged, material);
      mergedMesh.castShadow = castFlag === '1';
      mergedMesh.receiveShadow = recvFlag === '1';
      root.add(mergedMesh);

      for (const m of meshes) {
        if (m.parent) m.parent.remove(m);
        m.geometry.dispose();
      }
    }
  }
}

function addBox(parent, w, h, d, x, y, z, mat, castShadow = true, receiveShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

function createHippedRoofGeometry(w, d, h, ridgeLen) {
  const hw = w / 2;
  const hd = d / 2;
  const hr = ridgeLen / 2;
  const positions = new Float32Array([
    -hw, 0, hd,  hw, 0, hd,  hr, h, 0,
    -hw, 0, hd,  hr, h, 0,  -hr, h, 0,
    hw, 0, -hd, -hw, 0, -hd, -hr, h, 0,
    hw, 0, -hd, -hr, h, 0,   hr, h, 0,
    -hw, 0, -hd, -hw, 0, hd, -hr, h, 0,
    hw, 0, hd,  hw, 0, -hd,  hr, h, 0,
  ]);
  const uvs = new Float32Array([
    0, 0,  w * 0.12, 0,  (hw + hr) * 0.12, h * 0.16,
    0, 0,  (hw + hr) * 0.12, h * 0.16,  (hw - hr) * 0.12, h * 0.16,
    0, 0,  w * 0.12, 0,  (hw + hr) * 0.12, h * 0.16,
    0, 0,  (hw + hr) * 0.12, h * 0.16,  (hw - hr) * 0.12, h * 0.16,
    0, 0,  d * 0.12, 0,  d * 0.06, h * 0.16,
    0, 0,  d * 0.12, 0,  d * 0.06, h * 0.16,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function createHorizontalSlabGeo(pts, yBottom, thickness) {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, yBottom + thickness, 0);
  return geo;
}

function createTriangleGableMesh(width, height, mat) {
  const hw = width / 2;
  const positions = new Float32Array([
    -hw, 0, 0,
     hw, 0, 0,
      0, height, 0,
  ]);
  const uvs = new Float32Array([0, 0, 1, 0, 0.5, 1]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

// Helper to instantiate a multi-part Forma GLB model at one or more world transforms
function placeFormaModel(parent, modelParts, transforms) {
  const dummy = new THREE.Object3D();
  for (const part of Object.values(modelParts)) {
    const inst = new THREE.InstancedMesh(part.geometry, part.material, transforms.length);
    inst.castShadow = true;
    inst.receiveShadow = true;
    transforms.forEach((tr, i) => {
      dummy.position.set(tr.x, tr.y ?? 0, tr.z);
      dummy.rotation.set(0, tr.rotY ?? 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    parent.add(inst);
  }
}

// Lecture Building or Laboratory Building (34m x 18m)
function buildAcademicWing(spec, tex) {
  const { materials } = tex;
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);
  group.rotation.y = spec.rotY;

  const W = spec.width;
  const D = spec.depth;
  const H = spec.height;
  const signTex = spec.id === 'lecture' ? tex.signLecture : tex.signLab;

  addBox(group, W + 0.6, 0.5, D + 0.6, 0, 0.25, 0, materials.concrete);
  addBox(group, W - 0.6, H, D - 0.8, 0, H / 2, 0, materials.plaster);

  // Front facade (+Z): 3 glazed bays + bottom 1/3 white louver strips (Photos 7 & 8)
  const bayCenters = [-6.8, 0, 6.8];
  for (const bx of bayCenters) {
    addBox(group, 5.4, 5.2, 0.25, bx, 8.6, D / 2 - 0.35, materials.glass, false, true);
    addBox(group, 5.5, 0.14, 0.36, bx, 8.8, D / 2 - 0.3, materials.plaster, false, false);
    addBox(group, 0.14, 5.2, 0.36, bx - 1.8, 8.6, D / 2 - 0.3, materials.plaster, false, false);
    addBox(group, 0.14, 5.2, 0.36, bx + 1.8, 8.6, D / 2 - 0.3, materials.plaster, false, false);

    // Upper 2/3 of ground floor glass + bottom 1/3 white horizontal louver vents
    addBox(group, 5.4, 2.4, 0.25, bx, 2.9, D / 2 - 0.35, materials.glass, false, true);
    addBox(group, 5.4, 1.2, 0.27, bx, 1.1, D / 2 - 0.33, materials.lowerLouver, false, true);
    addBox(group, 5.8, 0.22, 1.1, bx, 4.35, D / 2 + 0.15, materials.plaster);
  }

  for (const px of [-10.4, -3.4, 3.4, 10.4]) {
    addBox(group, 1.15, 12.2, 0.75, px, 6.1, D / 2 - 0.1, materials.plaster);
  }

  // Corner stairwell glass + crisp white-backed emerald Dayak lattice (Photos 2, 7, 8)
  for (const side of [-1, 1]) {
    const sx = side * 13.6;
    addBox(group, 1.6, 11.5, 0.3, sx, 6.2, D / 2 - 0.25, materials.glass, false, true);
    addBox(group, 1.1, 11.5, 0.45, side * 15.4, 6.2, D / 2 - 0.15, materials.jadeLattice);
    addBox(group, 1.25, 12.5, 0.85, side * 16.4, 6.25, D / 2 - 0.05, materials.plaster);
  }

  // Narrow dark-purple shrub planter trench along front base (Photos 2 & 7)
  addBox(group, 22.0, 0.38, 0.65, 0, 0.44, D / 2 + 0.35, SHRUB_MAT, true, true);

  addBox(group, W + 0.2, 1.1, D + 0.2, 0, 12.15, 0, materials.plaster);

  const signPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(13.0, 1.75),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true })
  );
  signPlane.position.set(0, 12.15, D / 2 + 0.14);
  group.add(signPlane);

  addBox(group, W - 1.2, 1.25, D - 1.2, 0, 13.35, 0, materials.darkMetal, false, true);
  for (let mx = -14; mx <= 14; mx += 2.5) {
    addBox(group, 0.22, 1.3, 0.3, mx, 13.35, D / 2 - 0.55, materials.plaster, false, false);
    addBox(group, 0.22, 1.3, 0.3, mx, 13.35, -D / 2 + 0.55, materials.plaster, false, false);
  }

  addBox(group, W + 2.2, 0.55, D + 2.2, 0, 14.25, 0, materials.plaster);

  // Side walls (+/- X) punched windows + AC condensers
  for (const side of [-1, 1]) {
    for (const wz of [-4.5, 0, 4.5]) {
      for (const wy of [2.5, 6.8, 9.8]) {
        addBox(group, 0.2, 1.6, 2.0, side * (W / 2 - 0.26), wy, wz, materials.glass, false, false);
      }
      addBox(group, 0.55, 0.7, 0.9, side * (W / 2 - 0.02), 5.3, wz + 1.5, materials.concrete);
    }
  }

  // Rear facade (-Z) windows
  for (const bx of [-8.4, -2.8, 2.8, 8.4]) {
    addBox(group, 4.2, 4.8, 0.25, bx, 8.6, -D / 2 + 0.35, materials.glass, false, false);
    addBox(group, 4.2, 3.2, 0.25, bx, 2.2, -D / 2 + 0.35, materials.glass, false, false);
  }

  const roofGeo = createHippedRoofGeometry(W + 3.0, D + 3.0, 5.8, 16.0);
  const roofMesh = new THREE.Mesh(roofGeo, materials.roof);
  roofMesh.position.set(0, H, 0);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  group.add(roofMesh);

  for (const side of [-1, 1]) {
    const miniGable = createTriangleGableMesh(4.4, 2.0, materials.dayakGable);
    miniGable.position.set(side * 8.1, H + 3.2, 0);
    miniGable.rotation.y = side * (Math.PI / 2);
    group.add(miniGable);
  }

  return group;
}

function buildCentralStaircase(tex) {
  const { materials } = tex;
  const group = new THREE.Group();
  group.position.set(CENTRAL_STAIR.x, 0, CENTRAL_STAIR.z);

  const stepCount = 20;
  const stairW = CENTRAL_STAIR.width;
  const startZ = 6.5;
  const totalRun = 12.0;
  const totalRise = 4.6;
  const stepD = totalRun / stepCount;
  const stepH = totalRise / stepCount;

  for (let i = 0; i < stepCount; i++) {
    const yTop = (i + 1) * stepH;
    const yBot = Math.max(0, yTop - 0.65);
    const h = yTop - yBot;
    const zPos = startZ - i * stepD;
    addBox(group, stairW, h, stepD + 0.06, 0, yBot + h / 2, zPos, materials.concrete);
  }

  for (const side of [-1, 1]) {
    addBox(group, 0.25, 0.9, totalRun + 0.4, side * (stairW / 2 + 0.1), 2.5, startZ - totalRun / 2, materials.darkMetal);
    const supportCol = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 4.2, 12), materials.plaster);
    supportCol.position.set(side * 6.3, 2.1, -5.4);
    supportCol.castShadow = true;
    supportCol.receiveShadow = true;
    group.add(supportCol);
  }

  // Ground-floor (Lantai 1) covered lobby floor + side rear entrance steps aligned with Lecture-side walkway
  const lobbyFloorPts = [[-7.2, -5.5], [7.2, -5.5], [16.4, -21.8], [-16.4, -21.8]];
  const lobbyFloor = new THREE.Mesh(createHorizontalSlabGeo(lobbyFloorPts, 0.0, 0.22), materials.concrete);
  lobbyFloor.receiveShadow = true;
  group.add(lobbyFloor);
  addBox(group, 7.4, 0.16, 0.75, -10.5, 0.08, -22.15, materials.concrete, false, true);
  addBox(group, 7.8, 0.08, 0.75, -10.5, 0.04, -22.88, materials.concrete, false, true);

  // Lantai 2 horizontal divider deck bridging top of grand stairs to both academic wings
  const deckPts = [[-7.2, -5.5], [7.2, -5.5], [16.4, -21.6], [-16.4, -21.6]];
  const upperDeck = new THREE.Mesh(createHorizontalSlabGeo(deckPts, 4.2, 0.55), materials.concrete);
  upperDeck.castShadow = true;
  upperDeck.receiveShadow = true;
  group.add(upperDeck);

  // Walled middle Lobby core (x = -6.5..+6.5, z = -13.0..-20.8) across Lantai 1 & 2, leaving side passages open
  addBox(group, 13.0, 9.63, 0.36, 0, 5.035, -20.8, materials.plaster);
  addBox(group, 13.0, 3.98, 0.36, 0, 2.21, -13.0, materials.plaster);
  for (const side of [-1, 1]) {
    addBox(group, 0.36, 9.63, 7.8, side * 6.5, 5.035, -16.9, materials.plaster);
  }
  for (const wy of [2.4, 7.2]) {
    addBox(group, 8.6, 2.0, 0.18, 0, wy, -21.0, materials.glass, false, false);
  }
  addBox(group, 13.3, 0.32, 0.65, 0, 4.48, -21.0, materials.concrete);

  // Rear Lantai 2 glass balustrades only on the two open side bays overlooking the rear courtyard
  for (const side of [-1, 1]) {
    const bxCenter = side * 10.7;
    addBox(group, 8.2, 0.85, 0.08, bxCenter, 5.18, -21.3, materials.glass, false, false);
    addBox(group, 8.4, 0.08, 0.14, bxCenter, 5.64, -21.3, materials.darkMetal, false, false);
    for (const px of [side * 6.7, side * 10.7, side * 14.7]) {
      addBox(group, 0.1, 0.9, 0.1, px, 5.2, -21.3, materials.darkMetal, false, false);
    }
  }

  // Side colonnade columns outside the walled central core supporting Lantai 2 deck & continuous roof
  const colonnadeRows = [
    { cz: -13.0, xs: [-9.5, 9.5] },
    { cz: -20.5, xs: [-13.5, 13.5] },
  ];
  for (const row of colonnadeRows) {
    for (const cx of row.xs) {
      const lowerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 3.98, 12), materials.plaster);
      lowerCol.position.set(cx, 2.21, row.cz);
      lowerCol.castShadow = true;
      lowerCol.receiveShadow = true;
      group.add(lowerCol);

      const upperCol = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 5.1, 12), materials.plaster);
      upperCol.position.set(cx, 7.3, row.cz);
      upperCol.castShadow = true;
      upperCol.receiveShadow = true;
      group.add(upperCol);
    }
  }

  // Continuous portico roof spanning from front FACULTY OF ENGINEERING fascia all the way to the rear
  const canopyY = 10.2;
  const contRoofPts = [
    [-6.0, 2.4], [6.0, 2.4], [6.0, -5.0], [7.8, -9.5],
    [17.0, -22.0], [-17.0, -22.0], [-7.8, -9.5], [-6.0, -5.0],
  ];
  const contRoof = new THREE.Mesh(createHorizontalSlabGeo(contRoofPts, 9.84, 0.72), materials.plaster);
  contRoof.castShadow = true;
  contRoof.receiveShadow = true;
  group.add(contRoof);

  const rearDarkRoofPts = [
    [-5.6, -4.6], [5.6, -4.6], [7.4, -9.5],
    [16.5, -21.6], [-16.5, -21.6], [-7.4, -9.5],
  ];
  const rearDarkRoof = new THREE.Mesh(createHorizontalSlabGeo(rearDarkRoofPts, 10.56, 0.16), materials.roof);
  rearDarkRoof.castShadow = true;
  rearDarkRoof.receiveShadow = true;
  group.add(rearDarkRoof);

  for (const cx of [-4.6, 4.6]) {
    for (const cz of [1.6, -4.0]) {
      const baseY = cz > 0 ? 1.8 : 4.6;
      const colH = 9.84 - baseY;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, colH, 16), materials.plaster);
      col.position.set(cx, baseY + colH / 2, cz);
      col.castShadow = true;
      col.receiveShadow = true;
      group.add(col);
    }
  }

  const facSign = new THREE.Mesh(
    new THREE.PlaneGeometry(11.2, 1.2),
    new THREE.MeshBasicMaterial({ map: tex.signFaculty, transparent: true })
  );
  facSign.position.set(0, canopyY, 2.43);
  group.add(facSign);

  return group;
}

function buildMasjayaBuilding(spec, tex) {
  const { materials } = tex;
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);
  group.rotation.y = spec.rotY;

  const W = spec.width;
  const D = spec.depth;
  const H = spec.height;

  addBox(group, W + 0.6, 0.5, D + 0.6, 0, 0.25, 0, materials.concrete);
  addBox(group, W - 0.6, H, D - 0.6, 0, H / 2, 0, materials.plaster);

  for (const side of [-1, 1]) {
    addBox(group, 2.5, 11.4, 0.45, side * 7.4, 7.2, D / 2 - 0.15, materials.jadeLattice);
    addBox(group, 1.1, 13.6, 0.85, side * 9.0, 6.8, D / 2, materials.plaster);
    addBox(group, 1.3, 6.8, 0.3, side * 4.5, 8.0, D / 2 - 0.2, materials.glass, false, true);
  }
  addBox(group, 4.4, 3.6, 0.3, 0, 8.2, D / 2 - 0.2, materials.glass, false, true);
  addBox(group, 2.4, 2.2, 0.3, 0, 11.5, D / 2 - 0.2, materials.glass, false, true);

  addBox(group, W + 1.8, 0.9, 1.8, 0, H - 0.2, D / 2 + 0.4, materials.plaster);

  const gableH = 6.2;
  const roofOverhangZ = 1.2;
  const roofShape = new THREE.Shape();
  const rw = (W + 2.4) / 2;
  roofShape.moveTo(-rw, 0);
  roofShape.lineTo(rw, 0);
  roofShape.lineTo(0, gableH + 0.45);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: D + roofOverhangZ * 2,
    bevelEnabled: false,
  });
  roofGeo.translate(0, H + 0.1, -(D / 2 + roofOverhangZ));
  const roofMesh = new THREE.Mesh(roofGeo, materials.roof);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  group.add(roofMesh);

  const gableFrontZ = D / 2 + roofOverhangZ + 0.04;
  const trimFront = createTriangleGableMesh(W + 1.4, gableH + 0.35, materials.plaster);
  trimFront.position.set(0, H + 0.1, gableFrontZ - 0.02);
  group.add(trimFront);

  const gableMeshFront = createTriangleGableMesh(W - 0.6, gableH - 0.2, materials.dayakGable);
  gableMeshFront.position.set(0, H + 0.22, gableFrontZ + 0.02);
  group.add(gableMeshFront);

  const gableRearZ = -(D / 2 + roofOverhangZ + 0.04);
  const trimRear = createTriangleGableMesh(W + 1.4, gableH + 0.35, materials.plaster);
  trimRear.position.set(0, H + 0.1, gableRearZ + 0.02);
  trimRear.rotation.y = Math.PI;
  group.add(trimRear);

  const gableMeshRear = createTriangleGableMesh(W - 0.6, gableH - 0.2, materials.dayakGable);
  gableMeshRear.position.set(0, H + 0.22, gableRearZ - 0.02);
  gableMeshRear.rotation.y = Math.PI;
  group.add(gableMeshRear);

  const stairW = 13.4;
  const steps = 16;
  const stairRun = 9.0;
  const stairRise = 4.2;
  for (let i = 0; i < steps; i++) {
    const yTop = (i + 1) * (stairRise / steps);
    const zPos = D / 2 + 9.1 - i * (stairRun / steps);
    addBox(group, stairW, yTop, stairRun / steps + 0.05, 0, yTop / 2, zPos, materials.concrete);
  }
  for (const side of [-1, 1]) {
    addBox(group, 0.22, 0.9, stairRun, side * (stairW / 2 + 0.1), 2.3, D / 2 + 4.7, materials.darkMetal);
  }

  const canopyY = 8.4;
  addBox(group, 12.0, 0.75, 8.2, 0, canopyY, D / 2 + 4.4, materials.plaster);
  addBox(group, 4.2, 0.16, 2.2, 0, canopyY + 0.4, D / 2 + 4.4, materials.glass, false, false);
  for (const cx of [-4.8, 4.8]) {
    for (const cz of [D / 2 + 1.4, D / 2 + 7.4]) {
      const baseY = cz > D / 2 + 5 ? 1.5 : 4.0;
      const colH = canopyY - baseY;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, colH, 16), materials.plaster);
      col.position.set(cx, baseY + colH / 2, cz);
      col.castShadow = true;
      group.add(col);
    }
  }

  addBox(group, 9.6, 1.8, 0.25, 0, canopyY + 0.9, D / 2 + 8.5, materials.darkMetal);
  const masjayaSign = new THREE.Mesh(
    new THREE.PlaneGeometry(9.4, 1.7),
    new THREE.MeshBasicMaterial({ map: tex.signMasjaya })
  );
  masjayaSign.position.set(0, canopyY + 0.9, D / 2 + 8.65);
  group.add(masjayaSign);

  for (const side of [-1, 1]) {
    for (const wz of [-10, -4, 2, 8]) {
      for (const wy of [2.4, 6.2, 9.8]) {
        addBox(group, 0.22, 1.8, 2.4, side * (W / 2 - 0.24), wy, wz, materials.glass, false, true);
      }
    }
    for (const pz of [-13.5, -7, -1, 5, 11.5]) {
      addBox(group, 0.6, H - 0.5, 0.9, side * (W / 2 - 0.1), (H - 0.5) / 2, pz, materials.plaster);
    }
  }

  for (const tz of [-6.5, -4.4]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.2, 16), materials.waterTank);
    tank.position.set(W / 2 - 1.5, H + 1.2, tz);
    tank.castShadow = true;
    group.add(tank);
  }

  for (const bx of [-4.5, 0, 4.5]) {
    addBox(group, 2.8, 4.4, 0.25, bx, 8.2, -D / 2 + 0.24, materials.glass, false, false);
    addBox(group, 2.8, 3.0, 0.25, bx, 2.2, -D / 2 + 0.24, materials.glass, false, false);
  }

  return group;
}

// Ruang Serbaguna FK Unmul (Photo 1: maroon-brown gable roof + clerestory + pilasters)
function buildSerbaguna(spec, tex) {
  const { materials } = tex;
  const b = new THREE.Group();
  b.position.set(spec.x, 0, spec.z);
  b.rotation.y = spec.rotY;

  addBox(b, spec.width, spec.height, spec.depth, 0, spec.height / 2, 0, materials.plaster);
  // Pilasters along south & east walls
  for (const px of [-9, -3, 3, 9]) {
    addBox(b, 0.65, spec.height, 0.4, px, spec.height / 2, spec.depth / 2 + 0.1, materials.plaster);
  }
  // High clerestory windows visible in Photo 1
  for (const wx of [-6, 0, 6]) {
    addBox(b, 3.2, 1.35, 0.25, wx, 7.2, spec.depth / 2 + 0.05, materials.glass, false, false);
  }

  // Maroon-brown pitched gable roof (ridge along X)
  const gableH = 4.6;
  const roofShape = new THREE.Shape();
  const hd = (spec.depth + 2.0) / 2;
  roofShape.moveTo(-hd, 0);
  roofShape.lineTo(hd, 0);
  roofShape.lineTo(0, gableH);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: spec.width + 2.0,
    bevelEnabled: false,
  });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-(spec.width + 2.0) / 2, spec.height, 0);
  const roof = new THREE.Mesh(roofGeo, materials.serbagunaRoof);
  roof.castShadow = true;
  roof.receiveShadow = true;
  b.add(roof);

  return b;
}

// Rumah Genset (Photo 4: open grilled bay left, 3 rooftop exhaust chimneys, 2 yellow double doors right)
function buildRumahGenset(spec, tex) {
  const { materials } = tex;
  const b = new THREE.Group();
  b.position.set(spec.x, 0, spec.z);
  b.rotation.y = spec.rotY;

  // Main body + flat cantilevered overhang roof
  addBox(b, spec.width, spec.height, spec.depth, 0, spec.height / 2, 0, materials.plaster);
  addBox(b, spec.width + 1.4, 0.45, spec.depth + 1.6, 0, spec.height + 0.2, 0.3, materials.plaster);

  // Dark security-grille bay on left side (-X) facing yard (+Z)
  addBox(b, 7.2, 2.9, 0.25, -2.6, 1.8, spec.depth / 2 + 0.04, materials.darkMetal, false, true);

  // Two bright industrial YELLOW double doors on right side (+X) facing yard (+Z)
  addBox(b, 1.8, 2.7, 0.14, 3.0, 1.35, spec.depth / 2 + 0.06, materials.yellowDoor);
  addBox(b, 2.1, 2.7, 0.14, 5.2, 1.35, spec.depth / 2 + 0.06, materials.yellowDoor);

  // Three rooftop louvered ventilation chimney shafts (Photo 4)
  for (const cx of [-5.2, -2.6, 0.0]) {
    addBox(b, 1.2, 1.85, 1.2, cx, spec.height + 1.1, -0.5, materials.plaster);
    addBox(b, 0.85, 1.2, 0.1, cx, spec.height + 1.15, 0.12, materials.darkMetal, false, false);
  }

  return b;
}

// Kantin FT (2 compact canteen stalls in the NE corner beside Masjaya/Genset)
function buildKantin(spec, tex) {
  const { materials } = tex;
  const b = new THREE.Group();
  b.position.set(spec.x, 0, spec.z);
  b.rotation.y = spec.rotY;

  addBox(b, spec.width + 0.5, 0.22, spec.depth + 0.5, 0, 0.11, 0, materials.concrete);
  addBox(b, spec.width, spec.height, spec.depth, 0, spec.height / 2, 0, materials.plaster);
  // Serving counter opening facing the NE motorbike court (-X) and front (+Z)
  addBox(b, 0.18, 1.45, spec.depth - 1.1, -spec.width / 2 - 0.04, 1.85, 0, materials.glass, false, false);
  addBox(b, 0.42, 0.14, spec.depth - 0.7, -spec.width / 2 - 0.18, 1.08, 0, materials.concrete);
  addBox(b, 0.9, 0.14, spec.depth - 0.4, -spec.width / 2 - 0.45, 2.75, 0, materials.darkMetal);
  addBox(b, spec.width - 1.2, 1.4, 0.18, 0, 1.85, spec.depth / 2 + 0.02, materials.glass, false, false);
  addBox(b, spec.width - 0.8, 0.14, 0.85, 0, 2.75, spec.depth / 2 + 0.4, materials.darkMetal);

  const roof = new THREE.Mesh(
    createHippedRoofGeometry(spec.width + 1.2, spec.depth + 1.2, 1.5, spec.width * 0.4),
    materials.roof
  );
  roof.position.y = spec.height;
  roof.castShadow = true;
  roof.receiveShadow = true;
  b.add(roof);

  return b;
}

// Enlarged Rear Pump & Pipe Utility Building behind Central Lobby (3 pressure tanks + exterior pipe manifold)
function buildPumpHouse(spec, tex) {
  const { materials } = tex;
  const b = new THREE.Group();
  b.position.set(spec.x, 0, spec.z);
  b.rotation.y = spec.rotY;

  const bodyW = 11.8;
  const bodyX = -1.9;
  addBox(b, spec.width + 0.8, 0.24, spec.depth + 0.8, 0, 0.12, 0, materials.concrete);
  addBox(b, bodyW, spec.height, spec.depth, bodyX, spec.height / 2, 0, materials.plaster);
  addBox(b, bodyW + 0.8, 0.4, spec.depth + 0.8, bodyX, spec.height + 0.18, 0, materials.concrete);
  addBox(b, 3.0, 2.5, 0.18, bodyX - 2.6, 1.45, spec.depth / 2 + 0.04, materials.darkMetal, false, false);
  addBox(b, 3.8, 1.1, 0.18, bodyX + 2.2, 2.9, spec.depth / 2 + 0.04, materials.darkMetal, false, false);
  addBox(b, 5.6, 1.1, 0.18, bodyX, 2.85, -spec.depth / 2 - 0.04, materials.darkMetal, false, false);

  // Three cylindrical water/pressure tanks + exterior pipe manifold on east concrete pad
  for (const tz of [-3.4, 0.0, 3.4]) {
    addBox(b, 1.65, 0.28, 1.65, 6.3, 0.36, tz, materials.concrete);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.6, 12), materials.waterTank);
    tank.position.set(6.3, 1.8, tz);
    tank.castShadow = true;
    tank.receiveShadow = true;
    b.add(tank);

    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.2, 8), materials.darkMetal);
    riser.position.set(5.1, 1.84, tz);
    riser.castShadow = true;
    b.add(riser);

    const tee = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.2, 8), materials.darkMetal);
    tee.rotation.z = Math.PI / 2;
    tee.position.set(5.7, 2.95, tz);
    b.add(tee);
  }

  // Collector header along Z + overhead transfer pipes spanning across building roof
  const collector = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 8.4, 8), materials.darkMetal);
  collector.rotation.x = Math.PI / 2;
  collector.position.set(5.1, 3.35, 0);
  collector.castShadow = true;
  b.add(collector);

  for (const pz of [-1.2, 1.2]) {
    const feedPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.2, 8), materials.darkMetal);
    feedPipe.rotation.z = Math.PI / 2;
    feedPipe.position.set(0.7, spec.height + 0.62, pz);
    feedPipe.castShadow = true;
    b.add(feedPipe);

    const wallDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.6, 8), materials.darkMetal);
    wallDrop.position.set(5.1, spec.height - 0.15, pz);
    b.add(wallDrop);
  }

  // Steel pipe rack supports
  for (const rz of [-3.6, 3.6]) {
    addBox(b, 0.16, 3.6, 0.16, 5.1, 1.8, rz, materials.concrete);
  }

  return b;
}

// Raised platform topped with 6 pitched-roof campus gazebos (front/back seating + parking-facing end steps)
function buildGazeboPlatform(spec, tex) {
  const { materials } = tex;
  const g = new THREE.Group();
  g.position.set(spec.x, 0, spec.z);
  g.rotation.y = spec.rotY;

  const y0 = 0.52;
  addBox(g, spec.width, y0, spec.depth, 0, y0 / 2, 0, materials.concrete);
  addBox(g, spec.width + 0.24, 0.08, spec.depth + 0.24, 0, y0 - 0.04, 0, materials.plaster);

  // 2x3 gazebos sized cleanly to the 7.6m x 10.6m platform, with seating on both front (+Z) & back (-Z) sides
  for (const gx of [-1.85, 1.85]) {
    for (const gz of [-3.35, 0.0, 3.35]) {
      for (const px of [-1.05, 1.05]) {
        for (const pz of [-1.05, 1.05]) {
          addBox(g, 0.11, 2.3, 0.11, gx + px, y0 + 1.15, gz + pz, WOOD_MAT);
        }
      }

      const roof = new THREE.Mesh(createHippedRoofGeometry(2.75, 2.75, 0.92, 0.1), materials.roof);
      roof.position.set(gx, y0 + 2.3, gz);
      roof.castShadow = true;
      roof.receiveShadow = true;
      g.add(roof);

      // Left/right (+/-X) wooden benches with backrests + Z-aligned center table
      for (const side of [-1, 1]) {
        addBox(g, 0.4, 0.08, 1.95, gx + side * 0.88, y0 + 0.44, gz, WOOD_MAT);
        addBox(g, 0.06, 0.18, 1.95, gx + side * 1.06, y0 + 0.82, gz, WOOD_MAT);
        for (const lz of [-0.75, 0.75]) {
          addBox(g, 0.28, 0.4, 0.07, gx + side * 0.88, y0 + 0.2, gz + lz, materials.darkMetal);
        }
      }
      addBox(g, 0.58, 0.07, 1.55, gx, y0 + 0.74, gz, WOOD_MAT);
      for (const lz of [-0.6, 0.6]) {
        addBox(g, 0.44, 0.7, 0.07, gx, y0 + 0.35, gz + lz, materials.darkMetal);
      }
    }
  }

  // Small 3-step staircase on the -X (parking-facing) side near the +Z corner
  const stepZ = 3.9;
  for (let i = 0; i < 3; i++) {
    const h = ((i + 1) / 3) * y0;
    const xPos = -spec.width / 2 - 0.9 + i * 0.36;
    addBox(g, 0.38, h, 2.4, xPos, h / 2, stepZ, materials.concrete);
  }
  for (const sz of [-1.24, 1.24]) {
    addBox(g, 1.15, 0.38, 0.09, -spec.width / 2 - 0.54, 0.36, stepZ + sz, materials.darkMetal);
  }

  return g;
}

// Covered outdoor sitting patio with 6 picnic table sets & slatted pergola in front of both Canteens
function buildCanteenSittingArea(spec, tex) {
  const { materials } = tex;
  const g = new THREE.Group();
  g.position.set(spec.x, 0, spec.z);
  g.rotation.y = spec.rotY;

  addBox(g, spec.width, 0.14, spec.depth, 0, 0.07, 0, materials.concrete);

  // 2x3 wooden tables with paired benches
  for (const tx of [-3.6, 0, 3.6]) {
    for (const tz of [-1.1, 1.1]) {
      addBox(g, 1.8, 0.08, 0.9, tx, 0.84, tz, WOOD_MAT);
      for (const lx of [-0.72, 0.72]) {
        addBox(g, 0.08, 0.7, 0.72, tx + lx, 0.49, tz, materials.darkMetal);
      }
      for (const bz of [-0.72, 0.72]) {
        addBox(g, 1.8, 0.07, 0.32, tx, 0.48, tz + bz, WOOD_MAT);
        for (const lx of [-0.72, 0.72]) {
          addBox(g, 0.07, 0.34, 0.24, tx + lx, 0.31, tz + bz, materials.darkMetal);
        }
      }
    }
  }

  // Open slatted pergola shade frame so dining sets remain clearly visible from above
  const postH = 2.95;
  for (const px of [-spec.width / 2 + 0.35, 0, spec.width / 2 - 0.35]) {
    for (const pz of [-spec.depth / 2 + 0.35, spec.depth / 2 - 0.35]) {
      addBox(g, 0.12, postH, 0.12, px, 0.14 + postH / 2, pz, materials.darkMetal);
    }
  }
  for (const pz of [-spec.depth / 2 + 0.35, spec.depth / 2 - 0.35]) {
    addBox(g, spec.width - 0.4, 0.12, 0.12, 0, postH + 0.14, pz, materials.darkMetal);
  }
  for (let sx = -spec.width / 2 + 0.6; sx <= spec.width / 2 - 0.6; sx += 0.9) {
    addBox(g, 0.08, 0.1, spec.depth - 0.3, sx, postH + 0.24, 0, materials.darkMetal);
  }

  return g;
}

function buildContextBuildings(tex, assets) {
  const { materials } = tex;
  const group = new THREE.Group();

  for (const spec of CONTEXT_BUILDINGS) {
    if (spec.id === 'serbaguna') {
      group.add(buildSerbaguna(spec, tex));
      continue;
    }
    if (spec.id === 'genset') {
      group.add(buildRumahGenset(spec, tex));
      continue;
    }
    if (spec.id === 'kantin-1' || spec.id === 'kantin-2') {
      group.add(buildKantin(spec, tex));
      continue;
    }
    if (spec.id === 'pompa-belakang') {
      group.add(buildPumpHouse(spec, tex));
      continue;
    }

    const b = new THREE.Group();
    b.position.set(spec.x, 0, spec.z);
    b.rotation.y = spec.rotY;

    addBox(b, spec.width, spec.height, spec.depth, 0, spec.height / 2, 0, materials.plaster);
    addBox(b, spec.width + 0.4, 1.0, spec.depth + 0.4, 0, 4.5, 0, materials.concrete);
    addBox(b, spec.width + 0.4, 1.0, spec.depth + 0.4, 0, 7.8, 0, materials.concrete);
    addBox(b, spec.width - 1.2, 1.6, spec.depth + 0.1, 0, 2.6, 0, materials.glass, false, false);
    addBox(b, spec.width - 1.2, 1.6, spec.depth + 0.1, 0, 6.2, 0, materials.glass, false, false);

    const roof = new THREE.Mesh(
      createHippedRoofGeometry(spec.width + 1.8, spec.depth + 1.8, 3.8, spec.width * 0.45),
      materials.roof
    );
    roof.position.y = spec.height;
    roof.castShadow = true;
    b.add(roof);
    group.add(b);
  }

  // Place Forma Steel Motorbike Shelter Canopy + teal "AREA PARKIR DOSEN & STAFF" sign (Photo 3)
  if (assets?.shelter) {
    const sh = SITE_PROPS.shelterCanopy;
    placeFormaModel(group, assets.shelter, [{ x: sh.x, y: 0, z: sh.z, rotY: sh.rotY }]);

    const signPost = addBox(group, 0.08, 1.15, 0.08, sh.x - 4.0, 0.57, sh.z + 2.8, materials.darkMetal);
    signPost.castShadow = true;
    const dosenSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.62, 0.05),
      new THREE.MeshStandardMaterial({ map: tex.signDosenParkir, roughness: 0.45 })
    );
    dosenSign.position.set(sh.x - 4.0, 1.25, sh.z + 2.8);
    dosenSign.castShadow = true;
    group.add(dosenSign);
  }

  if (SITE_PROPS.canteenSitting) {
    group.add(buildCanteenSittingArea(SITE_PROPS.canteenSitting, tex));
  }
  if (SITE_PROPS.gazeboPlatform) {
    group.add(buildGazeboPlatform(SITE_PROPS.gazeboPlatform, tex));
  }

  // Place Forma 3-pole PLN Transformer Substation next to Rumah Genset (Photo 4)
  if (assets?.trafo) {
    const tr = SITE_PROPS.plnTransformer;
    placeFormaModel(group, assets.trafo, [{ x: tr.x, y: 0, z: tr.z, rotY: tr.rotY }]);
  }

  // Place instanced Forma Daikin AC Chillers along Lecture NW wall (Photo 1) & Lab side (Photo 6)
  if (assets?.chiller) {
    const lecture = BUILDINGS.find((b) => b.id === 'lecture');
    const lab = BUILDINGS.find((b) => b.id === 'laboratory');
    const chillerTransforms = [];

    for (const lx of [-10.5, -8.5, -6.5, -4.5, -2.5]) {
      const wp = localToWorld(lecture, lx, -9.65);
      chillerTransforms.push({ x: wp.x, y: 0, z: wp.z, rotY: lecture.rotY + Math.PI });
    }
    for (const lz of [-4.5, -2.5, -0.5]) {
      const wp = localToWorld(lab, 17.65, lz);
      chillerTransforms.push({ x: wp.x, y: 0, z: wp.z, rotY: lab.rotY + Math.PI / 2 });
    }
    placeFormaModel(group, assets.chiller, chillerTransforms);
  }

  return group;
}

export function buildAllBuildings(tex, assets) {
  const root = new THREE.Group();
  root.name = 'Buildings';

  for (const spec of BUILDINGS) {
    if (spec.id === 'lecture' || spec.id === 'laboratory') {
      root.add(buildAcademicWing(spec, tex));
    } else if (spec.id === 'masjaya') {
      root.add(buildMasjayaBuilding(spec, tex));
    }
  }

  root.add(buildCentralStaircase(tex));
  root.add(buildContextBuildings(tex, assets));
  mergeStaticMeshes(root);

  return root;
}
