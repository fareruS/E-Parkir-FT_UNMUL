import * as THREE from 'three';
import { mergeStaticMeshes } from './buildings.js';
import {
  BUILDINGS,
  CENTRAL_STAIR,
  CONTEXT_BUILDINGS,
  MASJAYA_STAIR,
  SITE_PROPS,
  createRng,
  generateAllStalls,
  localToWorld,
  worldToLocal,
} from './layout-data.js';

function createRoadRibbonGeometry(curve, width, segments) {
  const halfW = width / 2;
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const normals = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices = [];

  let totalLen = 0;
  let prevPt = curve.getPointAt(0);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    if (i > 0) totalLen += pt.distanceTo(prevPt);
    prevPt = pt;

    const nx = -tan.z;
    const nz = tan.x;

    const vi = i * 2;
    positions[vi * 3] = pt.x + nx * halfW;
    positions[vi * 3 + 1] = pt.y;
    positions[vi * 3 + 2] = pt.z + nz * halfW;

    positions[(vi + 1) * 3] = pt.x - nx * halfW;
    positions[(vi + 1) * 3 + 1] = pt.y;
    positions[(vi + 1) * 3 + 2] = pt.z - nz * halfW;

    normals[vi * 3 + 1] = 1;
    normals[(vi + 1) * 3 + 1] = 1;

    uvs[vi * 2] = totalLen * 0.08;
    uvs[vi * 2 + 1] = 0;
    uvs[(vi + 1) * 2] = totalLen * 0.08;
    uvs[(vi + 1) * 2 + 1] = 1;

    if (i < segments) {
      const a = vi;
      const b = vi + 1;
      const c = vi + 2;
      const d = vi + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

export function buildEnvironment(tex, assets) {
  const { materials } = tex;
  const root = new THREE.Group();
  root.name = 'Environment';
  const rng = createRng(9911);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), materials.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  root.add(ground);

  function makeWorldPolygonMesh(pts, mat, y = 0.012) {
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], -pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0], -pts[i][1]);
    }
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape);
    const uvAttr = geo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, uvAttr.getX(i) * 0.035, uvAttr.getY(i) * 0.035);
    }
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = y;
    mesh.receiveShadow = true;
    return mesh;
  }

  const plazaPts = [
    [-22, -26],
    [28, -26],
    [35, 8],
    [25, 35],
    [-12, 32],
    [-18, 8],
  ];
  root.add(makeWorldPolygonMesh(plazaPts, materials.conblock, 0.01));

  // Compact Lecture Building conblock apron: flush at x = -51.6 along the West pathway,
  // covering all 4 NW motorbike rows + both driving aisles + SW yard while keeping the outer NW corner green
  const lectureApronPts = [
    [-51.6, -26.8],
    [-29.5, -47.5],
    [-21.0, -54.0],
    [-3.5, -54.0],
    [-3.5, -28.0],
    [-12.0, 11.4],
    [-51.6, 11.4],
  ];
  root.add(makeWorldPolygonMesh(lectureApronPts, materials.conblock, 0.012));

  const lecture = BUILDINGS.find((b) => b.id === 'lecture');
  const lab = BUILDINGS.find((b) => b.id === 'laboratory');
  const masjaya = BUILDINGS.find((b) => b.id === 'masjaya');

  const apronSpecs = [
    { b: lab, w: 46, d: 34, ox: 0, oz: 0 },
    { b: masjaya, w: 42, d: 56, ox: 1, oz: -4 },
  ];
  for (const ap of apronSpecs) {
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(ap.w, ap.d), materials.conblock);
    apron.rotation.x = -Math.PI / 2;
    apron.rotation.z = ap.b.rotY;
    const wp = localToWorld(ap.b, ap.ox, ap.oz);
    apron.position.set(wp.x, 0.012, wp.z);
    apron.receiveShadow = true;
    root.add(apron);
  }

  // Paved yard behind the Central Lobby & between Lecture/Lab connecting to the rear shelter canopy
  const rearLobbyApronPts = [
    [-24, -54.0],
    [22, -54.0],
    [26, -34.0],
    [16, -24.0],
    [-16, -24.0],
    [-28, -36.0],
  ];
  root.add(makeWorldPolygonMesh(rearLobbyApronPts, materials.conblock, 0.011));

  // Paved yard covering the widened Lab-Masjaya gap throat, immediate NE motorbike pocket, Rumah Genset, and 2 Canteens
  const nePocket = new THREE.Mesh(new THREE.PlaneGeometry(48, 30), materials.conblock);
  nePocket.rotation.x = -Math.PI / 2;
  nePocket.rotation.z = masjaya.rotY;
  const nePos = localToWorld(masjaya, -1.5, -23.0);
  nePocket.position.set(nePos.x, 0.013, nePos.z);
  nePocket.receiveShadow = true;
  root.add(nePocket);

  // Straight North-South West Campus Pathway + West T-stub (x = -54.0)
  const westPathMat = new THREE.MeshStandardMaterial({
    color: '#bfc2be',
    roughness: 0.86,
    metalness: 0.02,
  });
  const westPathCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-54.0, 0.022, -78),
    new THREE.Vector3(-54.0, 0.022, -45),
    new THREE.Vector3(-54.0, 0.022, -12),
    new THREE.Vector3(-54.0, 0.022, 24),
    new THREE.Vector3(-54.2, 0.022, 50),
    new THREE.Vector3(-56.4, 0.022, 60),
  ]);
  const westPathMesh = new THREE.Mesh(createRoadRibbonGeometry(westPathCurve, 4.4, 48), westPathMat);
  westPathMesh.receiveShadow = true;
  root.add(westPathMesh);

  // Concrete side curbs along the N-S West pathway
  for (const cx of [-51.75, -56.25]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 134), materials.concrete);
    curb.position.set(cx, 0.06, -12);
    curb.receiveShadow = true;
    root.add(curb);
  }

  // West T-connector pathway stub between Perpustakaan FK & Ruang CBT heading west
  const westStub = new THREE.Mesh(new THREE.PlaneGeometry(18, 3.8), westPathMat);
  westStub.rotation.x = -Math.PI / 2;
  westStub.position.set(-63.0, 0.023, 24.0);
  westStub.receiveShadow = true;
  root.add(westStub);

  // Student walkway entering along Lecture rear corner into the Lecture-side Lobby steps
  const rearWalkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-24.5, 0.021, -43.0),
    new THREE.Vector3(-18.5, 0.021, -41.0),
    new THREE.Vector3(-13.5, 0.021, -39.4),
    new THREE.Vector3(-10.5, 0.021, -37.8),
  ]);
  const rearWalkMesh = new THREE.Mesh(createRoadRibbonGeometry(rearWalkCurve, 3.2, 24), westPathMat);
  rearWalkMesh.receiveShadow = true;
  root.add(rearWalkMesh);

  // Sweeping conblock road in front of Masjaya front stairs + inner Jl. Sambaliung frontage lane
  const masjayaStairCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.0, 0.017, 32.5),
    new THREE.Vector3(9.5, 0.017, 39.5),
    new THREE.Vector3(18.5, 0.017, 48.0),
    new THREE.Vector3(25.0, 0.017, 50.5),
  ]);
  const masjayaStairRoad = new THREE.Mesh(createRoadRibbonGeometry(masjayaStairCurve, 4.8, 24), materials.conblock);
  masjayaStairRoad.receiveShadow = true;
  root.add(masjayaStairRoad);

  const masjayaFrontageCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(25.5, 0.018, 50.2),
    new THREE.Vector3(18.5, 0.018, 51.8),
    new THREE.Vector3(11.0, 0.018, 53.5),
    new THREE.Vector3(2.0, 0.018, 55.6),
  ]);
  const masjayaFrontageRoad = new THREE.Mesh(createRoadRibbonGeometry(masjayaFrontageCurve, 4.4, 24), materials.conblock);
  masjayaFrontageRoad.receiveShadow = true;
  root.add(masjayaFrontageRoad);

  // North perimeter fence with peach masonry pillars & dark iron rails behind shelter canopy (Photo 3)
  const peachMat = new THREE.MeshStandardMaterial({ color: '#dfa888', roughness: 0.85 });
  const northPillarCount = 10;
  const pillarInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 2.0, 0.45), peachMat, northPillarCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < northPillarCount; i++) {
    dummy.position.set(-26.5 + i * 4.0, 1.0, -54.8);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pillarInst.setMatrixAt(i, dummy.matrix);
  }
  pillarInst.castShadow = true;
  root.add(pillarInst);
  const northRail = new THREE.Mesh(new THREE.BoxGeometry(36.5, 1.3, 0.08), materials.darkMetal);
  northRail.position.set(-8.5, 0.9, -54.8);
  root.add(northRail);

  // Divided Twin Entrance Driveway (x = -3, z = +11 to +62)
  const driveway = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 51), materials.conblock);
  driveway.rotation.x = -Math.PI / 2;
  driveway.position.set(-3, 0.015, 36.5);
  driveway.receiveShadow = true;
  root.add(driveway);

  const ramp = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 6), materials.concrete);
  ramp.rotation.x = -Math.PI / 2;
  ramp.position.set(-3, 0.02, 60.5);
  ramp.receiveShadow = true;
  root.add(ramp);

  const medianCurb = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 36), materials.concrete);
  medianCurb.position.set(-3, 0.11, 38);
  medianCurb.receiveShadow = true;
  medianCurb.castShadow = true;
  root.add(medianCurb);

  const medianGrass = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 35.2), materials.grass);
  medianGrass.rotation.x = -Math.PI / 2;
  medianGrass.position.set(-3, 0.23, 38);
  medianGrass.receiveShadow = true;
  root.add(medianGrass);

  const signPost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), materials.darkMetal);
  signPost.position.set(-3, 0.7, 57);
  signPost.castShadow = true;
  root.add(signPost);

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.95, 0.08),
    new THREE.MeshStandardMaterial({ map: tex.signDriveway, roughness: 0.5 })
  );
  signBoard.position.set(-3, 1.35, 57);
  signBoard.castShadow = true;
  root.add(signBoard);

  // Central U-Shaped Green Lawn & Roundabout Ornament (-1, 0, 5.5)
  const lawnCurb = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.7, 0.22, 24), materials.concrete);
  lawnCurb.position.set(-1, 0.11, 5.5);
  lawnCurb.receiveShadow = true;
  root.add(lawnCurb);

  const lawnTop = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.1, 0.06, 24), materials.grass);
  lawnTop.position.set(-1, 0.22, 5.5);
  lawnTop.receiveShadow = true;
  root.add(lawnTop);

  const ornament = new THREE.Mesh(
    new THREE.ConeGeometry(0.6, 1.75, 8),
    new THREE.MeshStandardMaterial({ color: '#d4a11e', roughness: 0.35, metalness: 0.6 })
  );
  ornament.position.set(-1, 1.12, 5.5);
  ornament.castShadow = true;
  root.add(ornament);

  for (const [bx, bz, bw, bd] of [
    [6.5, 48.5, 5.2, 5.2],
  ]) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.2, bd), materials.concrete);
    bed.position.set(bx, 0.1, bz);
    bed.receiveShadow = true;
    root.add(bed);
    const turf = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.5, bd - 0.5), materials.grass);
    turf.rotation.x = -Math.PI / 2;
    turf.position.set(bx, 0.21, bz);
    turf.receiveShadow = true;
    root.add(turf);
  }

  // Smooth Continuous Curved Jl. Sambaliung
  const roadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-150, 0.028, 75),
    new THREE.Vector3(-70, 0.028, 68),
    new THREE.Vector3(-28, 0.028, 65),
    new THREE.Vector3(-3, 0.028, 62),
    new THREE.Vector3(26, 0.028, 56),
    new THREE.Vector3(48, 0.028, 53),
    new THREE.Vector3(64, 0.028, 60),
    new THREE.Vector3(74, 0.028, 80),
    new THREE.Vector3(88, 0.028, 128),
  ]);
  const roadGeo = createRoadRibbonGeometry(roadCurve, 9.5, 96);
  const roadMesh = new THREE.Mesh(roadGeo, materials.asphalt);
  roadMesh.receiveShadow = true;
  root.add(roadMesh);

  const dashCount = 46;
  const dashMat = new THREE.MeshBasicMaterial({ color: '#e5e7eb' });
  const dashGeo = new THREE.PlaneGeometry(2.6, 0.2);
  const dashInst = new THREE.InstancedMesh(dashGeo, dashMat, dashCount);
  for (let i = 0; i < dashCount; i++) {
    const t = (i + 0.5) / dashCount;
    const pt = roadCurve.getPointAt(t);
    const tan = roadCurve.getTangentAt(t);
    const yaw = Math.atan2(tan.x, tan.z);
    dummy.position.set(pt.x, 0.04, pt.z);
    dummy.rotation.set(-Math.PI / 2, 0, yaw + Math.PI / 2);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dashInst.setMatrixAt(i, dummy.matrix);
  }
  root.add(dashInst);

  // Silver metal roadside guardrail along Jl. Sambaliung near SE Masjaya lot (Photo 5)
  const guardrailMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.72, roughness: 0.35 });
  const railPostGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.8, 6);
  const railPostInst = new THREE.InstancedMesh(railPostGeo, guardrailMat, 12);
  for (let i = 0; i < 12; i++) {
    const t = 0.53 + i * 0.015;
    const pt = roadCurve.getPointAt(t);
    const tan = roadCurve.getTangentAt(t).normalize();
    const nx = -tan.z;
    const nz = tan.x;
    dummy.position.set(pt.x - nx * 5.2, 0.4, pt.z - nz * 5.2);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    railPostInst.setMatrixAt(i, dummy.matrix);
  }
  railPostInst.castShadow = true;
  root.add(railPostInst);

  // Retention Pond south of Jl. Sambaliung bend
  const pond = new THREE.Mesh(
    new THREE.CircleGeometry(15, 28),
    new THREE.MeshStandardMaterial({
      color: '#1b3a32',
      roughness: 0.1,
      metalness: 0.25,
      envMapIntensity: 1.3,
    })
  );
  pond.rotation.x = -Math.PI / 2;
  pond.scale.set(1.2, 0.85, 1);
  pond.position.set(42, 0.02, 74);
  pond.receiveShadow = true;
  root.add(pond);

  // Instanced Tropical Trees with exclusion checks
  const { stalls } = generateAllStalls();
  const masjayaStairWorld = localToWorld(masjaya, MASJAYA_STAIR.localX, MASJAYA_STAIR.localZ);
  const buildingObstacles = [
    ...BUILDINGS,
    { ...CENTRAL_STAIR, id: 'central-stair', rotY: 0 },
    {
      id: 'masjaya-stair',
      x: masjayaStairWorld.x,
      z: masjayaStairWorld.z,
      rotY: masjaya.rotY,
      width: MASJAYA_STAIR.width,
      depth: MASJAYA_STAIR.depth,
    },
    ...CONTEXT_BUILDINGS,
    { id: 'shelter-canopy', ...SITE_PROPS.shelterCanopy },
    { id: 'pln-transformer', ...SITE_PROPS.plnTransformer },
    { id: 'canteen-sitting', ...SITE_PROPS.canteenSitting },
    { id: 'gazebo-platform', ...SITE_PROPS.gazeboPlatform },
  ];
  const roadSamples = roadCurve.getPoints(60);
  const frontRoadSamples = [
    ...masjayaStairCurve.getPoints(18),
    ...masjayaFrontageCurve.getPoints(18),
  ];

  function pointInPolygon(px, pz, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, zi] = pts[i];
      const [xj, zj] = pts[j];
      if ((zi > pz) !== (zj > pz) && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function isTreeBlocked(tx, tz) {
    for (const obs of buildingObstacles) {
      const loc = worldToLocal(obs, tx, tz);
      if (Math.abs(loc.x) < obs.width / 2 + 3.2 && Math.abs(loc.z) < obs.depth / 2 + 3.2) {
        return true;
      }
    }
    if (tx > -10.5 && tx < 5 && tz > 0 && tz < 65) return true;
    if (tx > -22 && tx < -2 && tz > -55 && tz < -42) return true; // keep shelter canopy yard clear
    if (tx > -58.5 && tx < -49.5 && tz > -82 && tz < 62) return true; // keep N-S West pathway clear
    if (tx > -74.0 && tx < -51.0 && tz > 20.5 && tz < 27.5) return true; // keep West T-stub clear
    // Keep all paved conblock plazas and aprons clear of ground trees
    if (pointInPolygon(tx, tz, plazaPts) || pointInPolygon(tx, tz, lectureApronPts) || pointInPolygon(tx, tz, rearLobbyApronPts)) {
      return true;
    }
    const labLoc = worldToLocal(lab, tx, tz);
    if (Math.abs(labLoc.x) < 24.5 && Math.abs(labLoc.z) < 18.5) return true;
    const masLoc = worldToLocal(masjaya, tx, tz);
    if (Math.abs(masLoc.x) < 22.5 && masLoc.z > -39.5 && masLoc.z < 26.0) return true;
    if (masLoc.x > -27.0 && masLoc.x < 24.0 && masLoc.z > -39.5 && masLoc.z < -7.0) return true;
    // Keep the Lecture NW/SW paved motorbike lot clear of trees
    const lecLoc = worldToLocal(lecture, tx, tz);
    if (lecLoc.x > -36 && lecLoc.x < 19 && lecLoc.z > -27.0 && lecLoc.z < 12) return true;
    if (Math.hypot((tx - 42) / 19, (tz - 74) / 14) < 1.05) return true;
    for (const rp of roadSamples) {
      if (Math.hypot(tx - rp.x, tz - rp.z) < 7.2) return true;
    }
    for (const fp of frontRoadSamples) {
      if (Math.hypot(tx - fp.x, tz - fp.z) < 3.8) return true;
    }
    for (const st of stalls) {
      if (Math.hypot(tx - st.x, tz - st.z) < 3.6) return true;
    }
    return false;
  }

  const candidateTrees = [];
  for (let i = 0; i < 46; i++) {
    candidateTrees.push([-58 + rng() * 140, -56 - rng() * 32, 0.9 + rng() * 0.65]);
  }
  for (let i = 0; i < 32; i++) {
    candidateTrees.push([58 + rng() * 40, -35 + rng() * 88, 0.9 + rng() * 0.65]);
  }
  for (let i = 0; i < 6; i++) {
    candidateTrees.push([-12.5 - rng() * 3.0, 35 + i * 4.2, 0.8 + rng() * 0.4]);
  }
  candidateTrees.push(
    [22, 50, 1.1],
    [28, 49, 1.15],
    [54, 42, 1.1],
    [58, 30, 1.15],
    [55, 72, 1.05],
    [22, 74, 1.1],
    [-60, 54, 1.1],
    [-62, 30, 1.2],
    [-62, 4, 1.1],
    [-62, -22, 1.15],
    [-46.5, -39.5, 1.05], // Shade trees in the green corner outside the NW paving
    [-42.0, -45.0, 1.1],
    [-48.0, -32.5, 0.95],
    [52.5, 13.5, 0.95]    // Tree next to Rumah Genset (Photo 4)
  );

  const treeCoords = candidateTrees.filter(([tx, tz]) => !isTreeBlocked(tx, tz));

  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 4.2, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4938', roughness: 0.92 });
  const canopyGeo = new THREE.SphereGeometry(2.3, 10, 8);
  const canopyMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.3,
  });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCoords.length * 3);
  trunkInst.castShadow = true;
  canopyInst.castShadow = true;
  canopyInst.receiveShadow = true;

  const treeColor = new THREE.Color();
  treeCoords.forEach(([tx, tz, sc], idx) => {
    dummy.position.set(tx, 2.1 * sc, tz);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    const lobes = [
      [0, 4.5, 0, 1.32, 0.7, 1.32, 0.14],
      [0.95, 5.0, 0.65, 1.0, 0.65, 1.0, 0.17],
      [-0.85, 5.4, -0.55, 0.92, 0.68, 0.92, 0.2],
    ];
    lobes.forEach(([ox, oy, oz, sx, sy, sz, lum], li) => {
      dummy.position.set(tx + ox * sc, oy * sc, tz + oz * sc);
      dummy.scale.set(sc * sx, sc * sy, sc * sz);
      dummy.updateMatrix();
      canopyInst.setMatrixAt(idx * 3 + li, dummy.matrix);
      treeColor.setHSL(0.29 + (rng() - 0.5) * 0.04, 0.5, lum + rng() * 0.04);
      canopyInst.setColorAt(idx * 3 + li, treeColor);
    });
  });
  root.add(trunkInst);
  root.add(canopyInst);

  const palmSpots = [
    [6.5, 48.5],
    [-3.0, 28.0],
    [-3.0, 42.0],
  ];
  const palmTrunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.11, 0.16, 2.5, 6),
    trunkMat,
    palmSpots.length
  );
  const palmCrownInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1.25, 8, 6),
    new THREE.MeshStandardMaterial({ color: '#4d8232', roughness: 0.78 }),
    palmSpots.length
  );
  palmTrunkInst.castShadow = true;
  palmCrownInst.castShadow = true;

  palmSpots.forEach(([px, pz], idx) => {
    dummy.position.set(px, 1.25, pz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    palmTrunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, 2.75, pz);
    dummy.scale.set(1.25, 0.55, 1.25);
    dummy.updateMatrix();
    palmCrownInst.setMatrixAt(idx, dummy.matrix);
  });
  root.add(palmTrunkInst);
  root.add(palmCrownInst);

  // Instanced Forma Square Black Bollard Lamps (Photo 4)
  const lampCoords = [
    [-3.0, 24], [-3.0, 34], [-3.0, 44], [-3.0, 54],
    [5.0, 12], [8.5, 34],
    [1.0, 46],
  ];
  const bollardBulbMat = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    emissive: new THREE.Color('#f59e0b'),
    emissiveIntensity: 0.15,
    roughness: 0.3,
  });

  if (assets?.bollard) {
    const framePart = assets.bollard.bollard_frame;
    const glassPart = assets.bollard.bollard_glass;
    const frameInst = new THREE.InstancedMesh(framePart.geometry, framePart.material, lampCoords.length);
    const bulbInst = new THREE.InstancedMesh(glassPart.geometry, bollardBulbMat, lampCoords.length);
    frameInst.castShadow = true;
    lampCoords.forEach(([lx, lz], idx) => {
      dummy.position.set(lx, 0, lz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      frameInst.setMatrixAt(idx, dummy.matrix);
      bulbInst.setMatrixAt(idx, dummy.matrix);
    });
    root.add(frameInst, bulbInst);
  }

  mergeStaticMeshes(root);

  return { group: root, bollardBulbMat };
}
