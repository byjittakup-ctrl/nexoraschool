import * as THREE from 'three';
import { CampusMaterials } from './materials';

export interface MovingCar {
  group: THREE.Group;
  laneZ: number;
  speed: number;
  direction: 1 | -1;
}

export interface CampusEnvironment {
  group: THREE.Group;
  movingCars: MovingCar[];
  nightPointLights: THREE.PointLight[];
  starField: THREE.Points;
  update: (elapsed: number, delta: number, nightFactor: number) => void;
}

function buildLowPolyCar(colorHex: number, mats: CampusMaterials): THREE.Group {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.35,
    metalness: 0.25,
    flatShading: true,
  });

  // Lower chassis (+X is front of car)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.72, 1.65), bodyMat);
  chassis.position.y = 0.56;
  chassis.castShadow = true;
  car.add(chassis);

  // Cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 1.42), bodyMat);
  cabin.position.set(-0.2, 1.2, 0);
  cabin.castShadow = true;
  car.add(cabin);

  // Windshield & rear glass
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.98, 0.45, 1.46),
    mats.windowGlass
  );
  glass.position.set(-0.2, 1.18, 0);
  car.add(glass);

  // 4 wheels
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 10);
  wheelGeo.rotateX(Math.PI / 2);
  for (const wx of [-1.05, 1.05]) {
    for (const wz of [-0.82, 0.82]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.darkIron);
      wheel.position.set(wx, 0.32, wz);
      car.add(wheel);
    }
  }

  // Headlights (+X) & Taillights (-X)
  for (const lz of [-0.55, 0.55]) {
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.18, 0.32),
      mats.carHeadlight
    );
    head.position.set(1.76, 0.6, lz);
    car.add(head);

    const tail = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.18, 0.32),
      mats.carTaillight
    );
    tail.position.set(-1.76, 0.6, lz);
    car.add(tail);
  }

  return car;
}

export function createCampusEnvironment(
  mats: CampusMaterials,
  isSoftwareGl: boolean
): CampusEnvironment {
  const group = new THREE.Group();

  // 1. Extended Ground Plane & Campus Courtyard Base (no floating void rectangle)
  const worldGround = new THREE.Mesh(
    new THREE.PlaneGeometry(540, 540),
    mats.outerMeadow
  );
  worldGround.rotation.x = -Math.PI / 2;
  worldGround.position.set(12, -0.05, -20);
  worldGround.receiveShadow = true;
  group.add(worldGround);

  // Soft low-poly rolling hills on the distant horizon
  const hillGeo = new THREE.ConeGeometry(34, 11, 7);
  const hillPositions: [number, number, number][] = [
    [-165, -165, 1.4],
    [-85, -175, 1.2],
    [15, -180, 1.5],
    [120, -170, 1.3],
    [-175, -10, 1.1],
    [185, -35, 1.3],
  ];
  for (const [hx, hz, hs] of hillPositions) {
    const hill = new THREE.Mesh(hillGeo, mats.outerMeadow);
    hill.position.set(hx, 4.6, hz);
    hill.scale.set(hs, 0.9, hs);
    group.add(hill);
  }

  // Expanded Campus inner ground pad (180 x 138 spanning x: -78..102, z: -94..44)
  const campusBase = new THREE.Mesh(
    new THREE.BoxGeometry(180, 0.08, 138),
    mats.lawn
  );
  campusBase.position.set(12, -0.01, -25);
  campusBase.receiveShadow = true;
  group.add(campusBase);

  // 2. Instanced Low-Poly Trees ("ต้นไม้รอบรั้ว") with per-instance scale & green tint
  const treeCoords: [number, number, number][] = [];

  // Perimeter trees along back (-91), left (-74.5), right (+98.5) fences
  for (let x = -74; x <= 98; x += 7.5) {
    treeCoords.push([x, -91.0, 1.08]);
  }
  for (let z = -86; z <= 38; z += 7.5) {
    treeCoords.push([-74.5, z, 1.04]);
    treeCoords.push([98.5, z, 1.04]);
  }
  // Trees along front sidewalk & outer main road
  for (let x = -74; x <= 98; x += 9.5) {
    if (Math.abs(x) < 27) continue;
    treeCoords.push([x, 41.2, 0.92]);
  }
  for (let x = -92; x <= 116; x += 12.0) {
    treeCoords.push([x, 63.8, 1.15]);
  }
  // Cute accent trees inside campus courtyards, walkways, and around sports grounds
  const accentTrees: [number, number, number][] = [
    [-18.8, 23.0, 0.72],
    [-18.8, 8.0, 0.72],
    [-18.8, -7.0, 0.72],
    [18.8, 23.0, 0.72],
    [18.8, 8.0, 0.72],
    [18.8, -7.0, 0.72],
    [-18.0, -39.5, 0.9],
    [17.5, -39.5, 0.86],
    [45.5, -39.5, 0.9],
    [-42.0, -58.5, 0.96],
    [-42.0, -82.0, 0.96],
    [42.0, -58.5, 0.96],
    [42.0, -82.0, 0.96],
    [60.5, -31.0, 0.82],
    [60.5, -6.5, 0.82],
    [60.5, 16.0, 0.82],
    [60.5, 38.0, 0.82],
    [35.0, 39.2, 0.85],
    [48.0, 39.2, 0.88],
    [-46.0, 39.5, 0.82],
  ];
  treeCoords.push(...accentTrees);

  const count = treeCoords.length;
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.42, 2.2, 7);
  trunkGeo.translate(0, 1.1, 0);
  const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.treeTrunk, count);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  const crownLowerGeo = new THREE.DodecahedronGeometry(1.9, 0);
  crownLowerGeo.translate(0, 3.2, 0);
  const crownLowerInst = new THREE.InstancedMesh(crownLowerGeo, mats.foliageBase, count);
  crownLowerInst.castShadow = true;
  crownLowerInst.receiveShadow = true;

  const crownUpperGeo = new THREE.DodecahedronGeometry(1.35, 0);
  crownUpperGeo.translate(0.15, 4.65, -0.1);
  const crownUpperInst = new THREE.InstancedMesh(crownUpperGeo, mats.foliageBase, count);
  crownUpperInst.castShadow = true;
  crownUpperInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const foliageTints = [0x47b849, 0x56c752, 0x3ea642, 0x6dd45b, 0x389c46];

  treeCoords.forEach(([tx, tz, baseScale], i) => {
    const jitterScale = baseScale * (0.88 + ((i * 37) % 25) / 100);
    dummy.position.set(tx, 0, tz);
    dummy.rotation.set(0, (i * 1.3) % (Math.PI * 2), 0);
    dummy.scale.setScalar(jitterScale);
    dummy.updateMatrix();

    trunkInst.setMatrixAt(i, dummy.matrix);
    crownLowerInst.setMatrixAt(i, dummy.matrix);
    crownUpperInst.setMatrixAt(i, dummy.matrix);

    color.setHex(foliageTints[i % foliageTints.length]);
    crownLowerInst.setColorAt(i, color);
    color.offsetHSL(0.01, 0.04, 0.06);
    crownUpperInst.setColorAt(i, color);
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  crownLowerInst.instanceMatrix.needsUpdate = true;
  crownUpperInst.instanceMatrix.needsUpdate = true;
  if (crownLowerInst.instanceColor) crownLowerInst.instanceColor.needsUpdate = true;
  if (crownUpperInst.instanceColor) crownUpperInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownLowerInst.computeBoundingSphere();
  crownUpperInst.computeBoundingSphere();

  group.add(trunkInst, crownLowerInst, crownUpperInst);

  // 3. Cute Street Lamps ("ไฟถนน") along Main Road & Lawn Walkways beside Internal Road
  const lampPositions: [number, number, number][] = [
    // Main road front sidewalk
    [-46, 46.2, 0],
    [-28, 46.2, 0],
    [-10, 46.2, 0],
    [10, 46.2, 0],
    [28, 46.2, 0],
    [46, 46.2, 0],
    // Inner lawn walkways bordering the internal loop road
    [-19.6, 20, -Math.PI / 2],
    [-19.6, 5, -Math.PI / 2],
    [-19.6, -10, -Math.PI / 2],
    [19.6, 20, Math.PI / 2],
    [19.6, 5, Math.PI / 2],
    [19.6, -10, Math.PI / 2],
  ];

  const nightPointLights: THREE.PointLight[] = [];
  const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 4.4, 8);
  const armGeo = new THREE.BoxGeometry(0.12, 0.12, 0.9);
  const hoodGeo = new THREE.ConeGeometry(0.36, 0.25, 8);
  const bulbGeo = new THREE.SphereGeometry(0.22, 8, 8);

  lampPositions.forEach(([lx, lz, rotY], idx) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = rotY;

    const pole = new THREE.Mesh(poleGeo, mats.darkIron);
    pole.position.y = 2.2;
    pole.castShadow = true;
    lamp.add(pole);

    const arm = new THREE.Mesh(armGeo, mats.darkIron);
    arm.position.set(0, 4.35, 0.38);
    lamp.add(arm);

    const hood = new THREE.Mesh(hoodGeo, mats.darkIron);
    hood.position.set(0, 4.3, 0.78);
    lamp.add(hood);

    const bulb = new THREE.Mesh(bulbGeo, mats.streetLampBulb);
    bulb.position.set(0, 4.1, 0.78);
    lamp.add(bulb);

    group.add(lamp);

    // Add real PointLights on alternating key lamps so GPU budget stays crisp
    if (idx % 2 === 0 && !isSoftwareGl) {
      const pt = new THREE.PointLight(0xffcf70, 0, 18, 1.7);
      pt.position.set(lx, 4.0, lz);
      group.add(pt);
      nightPointLights.push(pt);
    }
  });

  // Warm point light pools inside Auditorium, Garage, NX buildings & Canteen at night
  if (!isSoftwareGl) {
    const buildingLightCoords: [number, number, number][] = [
      [0, 5.5, -34], // Auditorium lobby
      [28.5, 4.0, -39.5], // Nexora Garage
      [40, 4.2, -7.5], // Canteen interior
      [-33, 4.5, 19.5], // NX1
      [-33, 4.5, 1], // NX2
      [-33, 4.5, -17.5], // NX3
      [0, 3.0, 46.0], // School Sign uplight
      [0, 12.0, -70.0], // Football Stadium floodlight center pool
      [77.5, 8.0, -21.0], // Basketball court light
      [77.5, 8.0, 5.0], // Volleyball court light
      [77.5, 8.0, 26.5], // Takraw court light
    ];
    for (const [bx, by, bz] of buildingLightCoords) {
      const bPt = new THREE.PointLight(0xffcb6b, 0, 32, 1.5);
      bPt.position.set(bx, by, bz);
      group.add(bPt);
      nightPointLights.push(bPt);
    }
  }

  // 4. Parked Cars in Left Parking Lot + Moving Cars on Main Road
  const parkedCarColors = [0xf8fafc, 0x3b82f6, 0xef4444, 0xfbbf24, 0x1e293b];
  const parkedOffsets = [-22, -13, -4, 5, 14];
  parkedOffsets.forEach((pz, i) => {
    const pCar = buildLowPolyCar(parkedCarColors[i % parkedCarColors.length], mats);
    pCar.position.set(-56.2, 0.08, pz);
    group.add(pCar);
  });

  const movingCars: MovingCar[] = [
    { group: buildLowPolyCar(0xffffff, mats), laneZ: 50.6, speed: 9.5, direction: 1 },
    { group: buildLowPolyCar(0x2563eb, mats), laneZ: 50.6, speed: 8.5, direction: 1 },
    { group: buildLowPolyCar(0xf43f5e, mats), laneZ: 56.4, speed: 10.2, direction: -1 },
    { group: buildLowPolyCar(0x334155, mats), laneZ: 56.4, speed: 9.0, direction: -1 },
  ];

  movingCars[0].group.position.set(-50, 0.12, movingCars[0].laneZ);
  movingCars[1].group.position.set(30, 0.12, movingCars[1].laneZ);
  movingCars[2].group.position.set(45, 0.12, movingCars[2].laneZ);
  movingCars[2].group.rotation.y = Math.PI;
  movingCars[3].group.position.set(-25, 0.12, movingCars[3].laneZ);
  movingCars[3].group.rotation.y = Math.PI;
  movingCars.forEach((c) => group.add(c.group));

  // 5. Night Starfield Dome
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 165;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 12;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfef9c3,
    size: 1.45,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const starField = new THREE.Points(starGeo, starMat);
  group.add(starField);

  const update = (elapsed: number, delta: number, nightFactor: number) => {
    // Animate moving cars along main road
    for (const car of movingCars) {
      car.group.position.x += car.direction * car.speed * delta;
      if (car.direction === 1 && car.group.position.x > 175) {
        car.group.position.x = -155;
      } else if (car.direction === -1 && car.group.position.x < -155) {
        car.group.position.x = 175;
      }
    }

    // Update night point light intensities
    const ptIntensity = nightFactor * 14.0;
    for (const pt of nightPointLights) {
      pt.intensity = ptIntensity;
    }

    // Star opacity & gentle twinkle at night
    starMat.opacity = Math.max(0, (nightFactor - 0.35) / 0.65) * 0.92;
    starField.rotation.y = elapsed * 0.008;
  };

  return {
    group,
    movingCars,
    nightPointLights,
    starField,
    update,
  };
}
