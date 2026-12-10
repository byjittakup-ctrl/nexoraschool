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
    new THREE.PlaneGeometry(760, 660),
    mats.outerMeadow
  );
  worldGround.rotation.x = -Math.PI / 2;
  worldGround.position.set(0, -0.05, -25);
  worldGround.receiveShadow = true;
  group.add(worldGround);

  // Soft low-poly rolling hills on the distant horizon (clear outside 268x148 perimeter)
  const hillGeo = new THREE.ConeGeometry(38, 12, 7);
  const hillPositions: [number, number, number][] = [
    [-220, -210, 1.5],
    [-105, -225, 1.3],
    [20, -230, 1.6],
    [155, -215, 1.4],
    [-235, -25, 1.25],
    [240, -35, 1.35],
  ];
  for (const [hx, hz, hs] of hillPositions) {
    const hill = new THREE.Mesh(hillGeo, mats.outerMeadow);
    hill.position.set(hx, 4.8, hz);
    hill.scale.set(hs, 0.9, hs);
    group.add(hill);
  }

  // Expanded Campus inner ground pad (268 x 148 spanning x: -134..134, z: -104..44)
  const campusBase = new THREE.Mesh(
    new THREE.BoxGeometry(268, 0.08, 148),
    mats.lawn
  );
  campusBase.position.set(0, -0.01, -30);
  campusBase.receiveShadow = true;
  group.add(campusBase);

  // 2. Instanced Low-Poly Trees ("ต้นไม้รอบรั้ว") with per-instance scale & green tint
  const treeCoords: [number, number, number][] = [];

  // Perimeter trees along back (-100.5), left (-130.5), right (+130.5) fences
  for (let x = -128; x <= 128; x += 8.5) {
    treeCoords.push([x, -100.5, 1.1]);
  }
  for (let z = -94; z <= 38; z += 8.5) {
    treeCoords.push([-130.5, z, 1.05]);
    treeCoords.push([130.5, z, 1.05]);
  }
  // Trees along front inside border (skipping Gates at ±28 & School Sign at 0) & outer main road
  for (let x = -126; x <= 126; x += 9.5) {
    if (Math.abs(x) < 35) continue;
    treeCoords.push([x, 41.2, 0.92]);
  }
  for (let x = -150; x <= 150; x += 12.5) {
    treeCoords.push([x, 63.8, 1.15]);
  }

  // Accent trees placed cleanly in open green pockets (zero overlap with roads, buildings, plazas, parking, or courts)
  const accentTrees: [number, number, number][] = [
    // Flanking Central Plaza outer lawn edges
    [-25.8, 28.0, 0.72],
    [-25.8, 10.0, 0.72],
    [-25.8, -8.0, 0.72],
    [25.8, 28.0, 0.72],
    [25.8, 10.0, 0.72],
    [25.8, -8.0, 0.72],
    // Back zone flanking Auditorium, Garage, Moved Agriculture & Football Stadium
    [-21.0, -45.0, 0.92],
    [-21.0, -53.0, 0.9],
    [-41.5, -45.0, 0.88],
    [68.0, -44.5, 0.92],
    [77.0, -44.5, 0.88],
    [-40.5, -70.0, 0.98],
    [-40.5, -88.0, 0.98],
    [43.0, -70.0, 0.98],
    [43.0, -88.0, 0.98],
    // East edge around Christmas Plaza & Sports Wing
    [32.5, 11.5, 0.8],
    [32.5, 21.5, 0.8],
    [83.5, 11.5, 0.8],
    [83.5, 30.5, 0.8],
    [94.5, -36.0, 0.86],
    [94.5, -11.0, 0.84],
    [94.5, 14.0, 0.84],
    [126.5, -36.0, 0.88],
    [126.5, -11.0, 0.86],
    [126.5, 14.0, 0.86],
    [126.5, 36.0, 0.86],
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

  // 3. Cute Street Lamps ("ไฟถนน") along Main Road & Central Campus Walkways
  const lampPositions: [number, number, number][] = [
    // Main road front sidewalk
    [-96, 46.2, 0],
    [-68, 46.2, 0],
    [-40, 46.2, 0],
    [-14, 46.2, 0],
    [14, 46.2, 0],
    [40, 46.2, 0],
    [68, 46.2, 0],
    [96, 46.2, 0],
    // Inner Central Plaza bordering the internal roads
    [-25.6, 22, -Math.PI / 2],
    [-25.6, 4, -Math.PI / 2],
    [-25.6, -14, -Math.PI / 2],
    [25.6, 22, Math.PI / 2],
    [25.6, 4, Math.PI / 2],
    [25.6, -14, Math.PI / 2],
    // East Sports Avenue lamps
    [85.6, 22, Math.PI / 2],
    [85.6, 0, Math.PI / 2],
    [85.6, -22, Math.PI / 2],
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
    if (idx % 3 === 0 && !isSoftwareGl) {
      const pt = new THREE.PointLight(0xffcf70, 0, 20, 1.7);
      pt.position.set(lx, 4.0, lz);
      group.add(pt);
      nightPointLights.push(pt);
    }
  });

  // Warm point light pools inside Dome, Mega Canteen, Parking, Auditorium, Garage, Plazas & Sports Courts
  if (!isSoftwareGl) {
    const buildingLightCoords: [number, number, number][] = [
      [0, 10.0, -2.5], // Nexora Dome interior
      [0, 6.0, -39.0], // Auditorium lobby
      [-89.0, 4.0, -69.5], // Nexora Garage beside Mega Parking
      [-61.0, 6.0, -68.0], // 4-Story Hospital beside Garage
      [52.0, 4.0, -44.5], // Moved Agriculture greenhouses
      [58.0, 6.0, -6.5], // Mega Canteen interior
      [58.0, 6.0, 21.5], // Digital Christmas 2569 Plaza
      [-89.0, 8.0, -10.0], // Mega Parking 1,000-car Complex
      [-37.0, 4.5, 22.0], // NX1
      [-37.0, 4.5, 0.0], // NX2
      [-37.0, 4.5, -22.0], // NX3
      [0, 3.0, 46.0], // School Sign uplight
      [0, 12.0, -78.5], // Football Stadium floodlight center pool
      [111.0, 8.0, -24.0], // Basketball court light
      [111.0, 8.0, 2.0], // Volleyball court light
      [111.0, 8.0, 25.0], // Takraw court light
    ];
    for (const [bx, by, bz] of buildingLightCoords) {
      const bPt = new THREE.PointLight(0xffcb6b, 0, 36, 1.5);
      bPt.position.set(bx, by, bz);
      group.add(bPt);
      nightPointLights.push(bPt);
    }
  }

  // 4. Moving Cars on Expanded Front Main Road (static parked fleet is inside createMegaParkingComplex)
  const movingCars: MovingCar[] = [
    { group: buildLowPolyCar(0xffffff, mats), laneZ: 50.6, speed: 10.5, direction: 1 },
    { group: buildLowPolyCar(0x2563eb, mats), laneZ: 50.6, speed: 9.2, direction: 1 },
    { group: buildLowPolyCar(0xf43f5e, mats), laneZ: 56.4, speed: 11.0, direction: -1 },
    { group: buildLowPolyCar(0x334155, mats), laneZ: 56.4, speed: 9.5, direction: -1 },
  ];

  movingCars[0].group.position.set(-110, 0.12, movingCars[0].laneZ);
  movingCars[1].group.position.set(45, 0.12, movingCars[1].laneZ);
  movingCars[2].group.position.set(95, 0.12, movingCars[2].laneZ);
  movingCars[2].group.rotation.y = Math.PI;
  movingCars[3].group.position.set(-45, 0.12, movingCars[3].laneZ);
  movingCars[3].group.rotation.y = Math.PI;
  movingCars.forEach((c) => group.add(c.group));

  // 5. Night Starfield Dome
  const starCount = 320;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 230;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 14;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfef9c3,
    size: 1.65,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const starField = new THREE.Points(starGeo, starMat);
  group.add(starField);

  const update = (elapsed: number, delta: number, nightFactor: number) => {
    // Animate moving cars along wide main road
    for (const car of movingCars) {
      car.group.position.x += car.direction * car.speed * delta;
      if (car.direction === 1 && car.group.position.x > 210) {
        car.group.position.x = -210;
      } else if (car.direction === -1 && car.group.position.x < -210) {
        car.group.position.x = 210;
      }
    }

    // Update night point light intensities
    const ptIntensity = nightFactor * 15.0;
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
