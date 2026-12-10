import * as THREE from 'three';
import { CampusMaterials } from './materials';
import { LocationId } from './types';

function tagInteractive(obj: THREE.Object3D, locationId: LocationId) {
  obj.userData.locationId = locationId;
  obj.traverse((child) => {
    child.userData.locationId = locationId;
  });
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

/** Creates a custom hipped/gabled low-poly roof with ridge cap & eaves */
function createHippedRoof(
  width: number,
  depth: number,
  height: number,
  material: THREE.Material,
  trimMaterial: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  // Eave fascia base
  const eave = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.2, 0.36, depth + 1.2),
    trimMaterial
  );
  eave.position.y = 0.18;
  group.add(eave);

  // Hipped roof pyramid/prism geometry
  const hw = (width + 1.1) / 2;
  const hd = (depth + 1.1) / 2;
  const ridgeHalf = Math.max(0.5, hw - hd * 0.65);

  const vertices = new Float32Array([
    // Bottom rectangle corners: 0:(-hw,0,hd), 1:(hw,0,hd), 2:(hw,0,-hd), 3:(-hw,0,-hd)
    // Top ridge points: 4:(-ridgeHalf, height, 0), 5:(ridgeHalf, height, 0)
    // Front slope (2 triangles)
    -hw, 0.32, hd, hw, 0.32, hd, ridgeHalf, height, 0,
    -hw, 0.32, hd, ridgeHalf, height, 0, -ridgeHalf, height, 0,
    // Back slope
    hw, 0.32, -hd, -hw, 0.32, -hd, -ridgeHalf, height, 0,
    hw, 0.32, -hd, -ridgeHalf, height, 0, ridgeHalf, height, 0,
    // Left hip triangle
    -hw, 0.32, -hd, -hw, 0.32, hd, -ridgeHalf, height, 0,
    // Right hip triangle
    hw, 0.32, hd, hw, 0.32, -hd, ridgeHalf, height, 0,
  ]);

  const roofGeo = new THREE.BufferGeometry();
  roofGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  roofGeo.computeVertexNormals();

  const roofMesh = new THREE.Mesh(roofGeo, material);
  group.add(roofMesh);

  // Decorative ridge beam
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeHalf * 2 + 0.3, 0.24, 0.34),
    trimMaterial
  );
  ridge.position.y = height + 0.05;
  group.add(ridge);

  return group;
}

/** Creates an upright framed building signboard cleanly mounted with backing border */
function createUprightSignMount(opts: {
  width: number;
  height: number;
  depth: number;
  badgeMat: THREE.Material;
  frameMat: THREE.Material;
  strutHeight?: number;
}): THREE.Group {
  const { width, height, depth, badgeMat, frameMat, strutHeight = 0 } = opts;
  const mount = new THREE.Group();

  const badge = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), badgeMat);
  mount.add(badge);

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.26, height + 0.22, depth * 0.65),
    frameMat
  );
  backing.position.z = -depth * 0.45;
  mount.add(backing);

  if (strutHeight > 0) {
    for (const sx of [-width * 0.32, width * 0.32]) {
      const strut = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, strutHeight, 0.22),
        frameMat
      );
      strut.position.set(sx, -(height / 2 + strutHeight / 2 - 0.1), -0.04);
      mount.add(strut);
    }
  }

  return mount;
}

/**
 * 3-story Classroom Building (NX1 Gold, NX2 Blue, NX3 Silver)
 * Grounded at y = 0, front faces +X (toward Central Lawn) or customizable rotation.
 */
export function createClassroomBuilding(opts: {
  id: LocationId;
  roofMat: THREE.Material;
  badgeMat: THREE.Material;
  mats: CampusMaterials;
}): THREE.Group {
  const { id, roofMat, badgeMat, mats } = opts;
  const group = new THREE.Group();

  const W = 13.5; // length along local X
  const D = 8.0; // depth along local Z
  const floorH = 2.65;
  const floors = 3;
  const totalWallH = floorH * floors;

  // 1. Stone foundation plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.8, 0.45, D + 0.8),
    mats.stoneBase
  );
  plinth.position.y = 0.225;
  group.add(plinth);

  // 2. Main 3-story cream building core
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(W, totalWallH, D),
    mats.creamWall
  );
  body.position.y = 0.45 + totalWallH / 2;
  group.add(body);

  // 3. Floor ledges / projecting balconies + vertical columns + windows on all 3 floors
  const numBays = 5;
  const bayW = (W - 1.2) / numBays;

  for (let f = 0; f < floors; f++) {
    const floorBaseY = 0.45 + f * floorH;

    // Horizontal cream trim ledge between floors
    const ledge = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.45, 0.26, D + 0.65),
      mats.creamTrim
    );
    ledge.position.y = floorBaseY + floorH - 0.13;
    group.add(ledge);

    // Front & Back balcony railings on floors 2 & 3 (and windows on all 3)
    if (f > 0) {
      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(W + 0.2, 0.55, 0.14),
          mats.creamTrim
        );
        rail.position.set(0, floorBaseY + 0.28, side * (D / 2 + 0.24));
        group.add(rail);
      }
    }

    // Window bays front (+Z) and back (-Z)
    for (let i = 0; i < numBays; i++) {
      const wx = -W / 2 + 0.6 + bayW * (i + 0.5);
      for (const side of [-1, 1]) {
        // Window frame
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(bayW * 0.68, 1.35, 0.16),
          mats.creamTrim
        );
        frame.position.set(wx, floorBaseY + 1.38, side * (D / 2 + 0.02));
        group.add(frame);

        // Glowing glass pane
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(bayW * 0.56, 1.14, 0.18),
          mats.windowGlass
        );
        pane.position.set(wx, floorBaseY + 1.38, side * (D / 2 + 0.04));
        group.add(pane);
      }
    }

    // Side windows (-X and +X ends)
    for (const end of [-1, 1]) {
      for (const zOff of [-1.7, 1.7]) {
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 1.14, 1.6),
          mats.windowGlass
        );
        pane.position.set(end * (W / 2 + 0.03), floorBaseY + 1.38, zOff);
        group.add(pane);
      }
    }
  }

  // Vertical exterior pilasters
  for (let i = 0; i <= numBays; i++) {
    const px = -W / 2 + 0.6 + i * bayW;
    for (const side of [-1, 1]) {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, totalWallH, 0.34),
        mats.creamTrim
      );
      col.position.set(px, 0.45 + totalWallH / 2, side * (D / 2 + 0.08));
      group.add(col);
    }
  }

  // 4. Front Entrance Portico (+Z side faces lawn when rotated)
  const portico = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 2.7, 1.4),
    mats.creamWall
  );
  portico.position.set(0, 0.45 + 1.35, D / 2 + 0.55);
  group.add(portico);

  const porticoRoof = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.32, 1.75),
    roofMat
  );
  porticoRoof.position.set(0, 0.45 + 2.8, D / 2 + 0.6);
  group.add(porticoRoof);

  const doorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.0, 0.2),
    mats.auditoriumGlass
  );
  doorGlass.position.set(0, 0.45 + 1.0, D / 2 + 1.22);
  group.add(doorGlass);

  // 5. Hipped Roof
  const roof = createHippedRoof(W, D, 2.7, roofMat, mats.creamTrim);
  roof.position.y = 0.45 + totalWallH;
  group.add(roof);

  // 6. Upright Roof-Eave Sign Plaque (cleanly framed, zero tilt)
  const badgeMount = createUprightSignMount({
    width: 5.8,
    height: 1.15,
    depth: 0.2,
    badgeMat,
    frameMat: mats.creamTrim,
    strutHeight: 0.45,
  });
  badgeMount.position.set(0, 0.45 + totalWallH + 0.96, D / 2 + 0.48);
  group.add(badgeMount);

  enableShadows(group, true, true);
  tagInteractive(group, id);
  return group;
}

/**
 * Elevated Covered Skywalk Bridge connecting buildings
 */
export function createSkywalk(length: number, mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const floorSlab = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.25, length),
    mats.creamTrim
  );
  floorSlab.position.y = 4.6;
  group.add(floorSlab);

  const glassTunnel = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 1.85, length),
    mats.skywalkGlass
  );
  glassTunnel.position.y = 5.65;
  group.add(glassTunnel);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.28, length),
    mats.silverRoof
  );
  roof.position.y = 6.7;
  group.add(roof);

  // Support pillars
  for (const zOff of [-length * 0.28, length * 0.28]) {
    for (const xOff of [-0.85, 0.85]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 4.6, 8),
        mats.creamTrim
      );
      leg.position.set(xOff, 2.3, zOff);
      group.add(leg);
    }
  }

  enableShadows(group, true, true);
  return group;
}

/**
 * หอประชุมเน็กโซราประกายทอง (Nexora Golden Sparkle Auditorium)
 * Grand cream hall with tiered Thai-inspired golden roof and columned lobby.
 */
export function createAuditorium(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const W = 24;
  const D = 16;
  const wallH = 8.4;

  // 1. Wide Stepped Stone Podium
  const step1 = new THREE.Mesh(
    new THREE.BoxGeometry(W + 3.2, 0.35, D + 3.8),
    mats.stoneBase
  );
  step1.position.y = 0.175;
  group.add(step1);

  const step2 = new THREE.Mesh(
    new THREE.BoxGeometry(W + 1.8, 0.4, D + 2.4),
    mats.creamTrim
  );
  step2.position.y = 0.55;
  group.add(step2);

  // Front grand stairs
  for (let s = 0; s < 3; s++) {
    const stair = new THREE.Mesh(
      new THREE.BoxGeometry(10.5 - s * 0.5, 0.22, 1.8 - s * 0.45),
      mats.stoneBase
    );
    stair.position.set(0, 0.11 + s * 0.22, D / 2 + 2.1 - s * 0.35);
    group.add(stair);
  }

  // 2. Main Cream Hall Body
  const hall = new THREE.Mesh(
    new THREE.BoxGeometry(W, wallH, D),
    mats.creamWall
  );
  hall.position.y = 0.75 + wallH / 2;
  group.add(hall);

  // Mid-level horizontal cornice
  const midTrim = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.5, 0.32, D + 0.5),
    mats.creamTrim
  );
  midTrim.position.y = 0.75 + wallH * 0.52;
  group.add(midTrim);

  // 3. Central Curtain Glass Lobby (+Z face)
  const lobbyFrame = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 6.8, 0.45),
    mats.creamTrim
  );
  lobbyFrame.position.set(0, 0.75 + 3.4, D / 2 + 0.05);
  group.add(lobbyFrame);

  const lobbyGlass = new THREE.Mesh(
    new THREE.BoxGeometry(8.0, 6.2, 0.52),
    mats.auditoriumGlass
  );
  lobbyGlass.position.set(0, 0.75 + 3.3, D / 2 + 0.08);
  group.add(lobbyGlass);

  // Tall flanking windows on front & back
  for (const xOff of [-9.4, -6.4, 6.4, 9.4]) {
    for (const side of [-1, 1]) {
      for (const yOff of [2.5, 5.9]) {
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 2.2, 0.24),
          mats.windowGlass
        );
        win.position.set(xOff, 0.75 + yOff, side * (D / 2 + 0.04));
        group.add(win);
      }
    }
  }

  // Side colonnade windows (-X and +X)
  for (const end of [-1, 1]) {
    for (let z = -4.8; z <= 4.8; z += 3.2) {
      for (const yOff of [2.5, 5.9]) {
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 2.1, 1.9),
          mats.windowGlass
        );
        win.position.set(end * (W / 2 + 0.04), 0.75 + yOff, z);
        group.add(win);
      }
    }
  }

  // 4. Grand Front Portico Columns + Architrave Beam
  for (const cx of [-4.6, -2.5, 2.5, 4.6]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 7.2, 10),
      mats.creamTrim
    );
    col.position.set(cx, 0.75 + 3.6, D / 2 + 1.15);
    group.add(col);
  }
  const porticoBeam = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.65, 1.35),
    mats.creamTrim
  );
  porticoBeam.position.set(0, 0.75 + 7.45, D / 2 + 1.05);
  group.add(porticoBeam);

  // 5. Tiered Golden Thai-inspired Roof
  const lowerRoof = createHippedRoof(W + 0.6, D + 0.6, 3.2, mats.goldSparkleRoof, mats.creamTrim);
  lowerRoof.position.y = 0.75 + wallH;
  group.add(lowerRoof);

  // Upper royal golden gable tier
  const upperRoof = createHippedRoof(W * 0.68, D * 0.66, 3.1, mats.goldSparkleRoof, mats.goldRoof);
  upperRoof.position.y = 0.75 + wallH + 1.65;
  group.add(upperRoof);

  // Front triangular golden gable pediment recessed cleanly behind the upright portico signboard
  const gableGeo = new THREE.ConeGeometry(6.8, 3.2, 4);
  gableGeo.rotateY(Math.PI / 4);
  const frontGable = new THREE.Mesh(gableGeo, mats.goldSparkleRoof);
  frontGable.scale.set(1.25, 1.0, 0.28);
  frontGable.position.set(0, 0.75 + wallH + 1.35, D / 2 + 0.08);
  group.add(frontGable);

  // Decorative Golden Spire / Chofa finial on apex
  const finial = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 1.6, 6),
    mats.goldSparkleRoof
  );
  finial.position.set(0, 0.75 + wallH + 5.3, 0);
  group.add(finial);

  // 6. Upright Auditorium Sign Plaque seated cleanly atop the portico beam
  const badgeMount = createUprightSignMount({
    width: 9.6,
    height: 1.45,
    depth: 0.24,
    badgeMat: mats.auditoriumBadge,
    frameMat: mats.creamTrim,
    strutHeight: 0.3,
  });
  badgeMount.position.set(0, 0.75 + wallH + 0.05, D / 2 + 1.55);
  group.add(badgeMount);

  enableShadows(group, true, true);
  tagInteractive(group, 'auditorium');
  return group;
}

/**
 * โรงอาหารเน็กโซราขนาดใหญ่ รองรับ 10,000 คน (Mega Nexora Canteen)
 * Includes: ร้านค้าเน็กโซราขนาดใหญ่, ร้านอาหารเน็กโซรา, คาเฟ่เน็กโซรา, and ที่ทิ้งขยะ 4 สี (น้ำเงิน เขียว เหลือง แดง)
 */
export function createCanteen(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const W = 46;
  const D = 24;
  const eaveH = 6.2;

  // 1. Wide Paved Platform
  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(W + 1.6, 0.45, D + 1.6),
    mats.stoneBase
  );
  platform.position.y = 0.225;
  group.add(platform);

  const floorTop = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.8, 0.14, D + 0.8),
    mats.paver
  );
  floorTop.position.y = 0.52;
  group.add(floorTop);

  // 2. White Steel Structural Colonnade Pillars
  const colXs = [-W / 2 + 0.6, -W / 4, 0, W / 4, W / 2 - 0.6];
  const colZs = [-D / 2 + 0.6, 0, D / 2 - 0.6];
  for (const cx of colXs) {
    for (const cz of colZs) {
      if (cz === 0 && Math.abs(cx) < W / 2 - 2) continue; // Keep interior open-span
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.3, eaveH, 8),
        mats.steelPillar
      );
      col.position.set(cx, 0.55 + eaveH / 2, cz);
      group.add(col);
    }
  }

  // 3A. Interior Left Zone: ร้านค้าเน็กโซราขนาดใหญ่ (Nexora Mega Store)
  const storeGroup = new THREE.Group();
  storeGroup.position.set(-14.8, 0.58, -D / 2 + 3.0);

  const storeShell = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 3.6, 4.2),
    mats.creamWall
  );
  storeShell.position.y = 1.8;
  storeGroup.add(storeShell);

  const storeAwning = new THREE.Mesh(
    new THREE.BoxGeometry(12.4, 0.38, 5.0),
    mats.storeCoral
  );
  storeAwning.position.set(0, 3.65, 0.4);
  storeGroup.add(storeAwning);

  const storeCounter = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 1.05, 1.0),
    mats.warmWood
  );
  storeCounter.position.set(0, 0.52, 2.25);
  storeGroup.add(storeCounter);

  const storeSign = createUprightSignMount({
    width: 5.2,
    height: 1.05,
    depth: 0.18,
    badgeMat: mats.storeBadge,
    frameMat: mats.creamTrim,
  });
  storeSign.position.set(0, 4.35, 2.55);
  storeGroup.add(storeSign);
  group.add(storeGroup);

  // 3B. Interior Center Zone: ร้านอาหารเน็กโซรา (Nexora Mega Food Court)
  const restGroup = new THREE.Group();
  restGroup.position.set(0, 0.58, -D / 2 + 3.0);

  const restBack = new THREE.Mesh(
    new THREE.BoxGeometry(14.4, 3.8, 4.0),
    mats.creamWall
  );
  restBack.position.y = 1.9;
  restGroup.add(restBack);

  const restRoof = new THREE.Mesh(
    new THREE.BoxGeometry(15.0, 0.4, 4.8),
    mats.blueRoof
  );
  restRoof.position.set(0, 3.85, 0.4);
  restGroup.add(restRoof);

  // Serving counters & glowing food bays
  const restCounter = new THREE.Mesh(
    new THREE.BoxGeometry(13.8, 1.12, 1.25),
    mats.steelPillar
  );
  restCounter.position.set(0, 0.56, 2.2);
  restGroup.add(restCounter);

  const restTop = new THREE.Mesh(
    new THREE.BoxGeometry(14.0, 0.14, 1.4),
    mats.silverRoof
  );
  restTop.position.set(0, 1.18, 2.2);
  restGroup.add(restTop);

  const restSign = createUprightSignMount({
    width: 5.8,
    height: 1.1,
    depth: 0.18,
    badgeMat: mats.restaurantBadge,
    frameMat: mats.creamTrim,
  });
  restSign.position.set(0, 4.55, 2.55);
  restGroup.add(restSign);
  group.add(restGroup);

  // 3C. Interior Right Zone: คาเฟ่เน็กโซรา (Nexora Café)
  const cafeGroup = new THREE.Group();
  cafeGroup.position.set(14.8, 0.58, -D / 2 + 3.0);

  const cafeBack = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 3.6, 4.2),
    mats.creamWall
  );
  cafeBack.position.y = 1.8;
  cafeGroup.add(cafeBack);

  const cafeCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(12.4, 0.38, 5.0),
    mats.cafeMint
  );
  cafeCanopy.position.set(0, 3.65, 0.4);
  cafeGroup.add(cafeCanopy);

  const cafeBar = new THREE.Mesh(
    new THREE.BoxGeometry(10.2, 1.1, 1.1),
    mats.warmWood
  );
  cafeBar.position.set(0, 0.55, 2.25);
  cafeGroup.add(cafeBar);

  // Pastry glass case + espresso blocks on cafe bar
  const pastryCase = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.65, 0.8),
    mats.skywalkGlass
  );
  pastryCase.position.set(-2.5, 1.4, 2.25);
  cafeGroup.add(pastryCase);

  const cafeSign = createUprightSignMount({
    width: 5.2,
    height: 1.05,
    depth: 0.18,
    badgeMat: mats.cafeBadge,
    frameMat: mats.creamTrim,
  });
  cafeSign.position.set(0, 4.35, 2.55);
  cafeGroup.add(cafeSign);
  group.add(cafeGroup);

  // 4. Massive 10,000-Capacity Dining Table Rows (6 columns x 3 rows)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const tx = -17.5 + col * 7.0;
      const tz = -3.2 + row * 4.5;

      const table = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.16, 1.45),
        mats.warmWood
      );
      table.position.set(tx, 0.58 + 0.8, tz);
      group.add(table);

      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.74, 0.8),
        mats.darkIron
      );
      leg.position.set(tx, 0.58 + 0.37, tz);
      group.add(leg);

      for (const bSide of [-1.05, 1.05]) {
        const bench = new THREE.Mesh(
          new THREE.BoxGeometry(4.2, 0.14, 0.48),
          mats.warmWood
        );
        bench.position.set(tx, 0.58 + 0.46, tz + bSide);
        group.add(bench);
      }
    }
  }

  // 5. Three 4-Color Waste Sorting Bin Stations ("ที่ทิ้งขยะ 4 สี: น้ำเงิน เขียว เหลือง แดง")
  const binMats = [mats.binBlue, mats.binGreen, mats.binYellow, mats.binRed];
  for (const stationX of [-14.0, 0, 14.0]) {
    const station = new THREE.Group();
    station.position.set(stationX, 0.58, D / 2 - 1.3);

    const padBase = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.12, 1.4),
      mats.stoneBase
    );
    padBase.position.y = 0.06;
    station.add(padBase);

    binMats.forEach((bMat, idx) => {
      const bx = -1.65 + idx * 1.1;
      const binBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 1.15, 0.82),
        bMat
      );
      binBody.position.set(bx, 0.68, 0);
      station.add(binBody);

      const binHood = new THREE.Mesh(
        new THREE.ConeGeometry(0.56, 0.38, 4),
        bMat
      );
      binHood.rotation.y = Math.PI / 4;
      binHood.position.set(bx, 1.42, 0);
      station.add(binHood);
    });

    const binSign = createUprightSignMount({
      width: 3.4,
      height: 0.72,
      depth: 0.12,
      badgeMat: mats.binsBadge,
      frameMat: mats.creamTrim,
      strutHeight: 0.45,
    });
    binSign.position.set(0, 2.25, -0.35);
    station.add(binSign);

    group.add(station);
  }

  // 6. Grand Vaulted Curved Silver Roof (48 wide x 26 long)
  const roofHalfW = W / 2 + 1.1;
  const roofLength = D + 2.2;
  const archRise = 4.2;
  const roofThickness = 0.52;
  const baseEaveY = 0.58 + eaveH;

  const archShape = new THREE.Shape();
  const segments = 18;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = -roofHalfW + t * (roofHalfW * 2);
    const normX = (t - 0.5) * 2;
    const y = baseEaveY + roofThickness + archRise * (1 - normX * normX);
    if (i === 0) archShape.moveTo(x, y);
    else archShape.lineTo(x, y);
  }
  for (let i = segments; i >= 0; i--) {
    const t = i / segments;
    const x = -roofHalfW + t * (roofHalfW * 2);
    const normX = (t - 0.5) * 2;
    const y = baseEaveY + archRise * (1 - normX * normX);
    archShape.lineTo(x, y);
  }
  archShape.closePath();

  const vaultedRoofGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: roofLength,
    bevelEnabled: false,
    curveSegments: 18,
  });
  vaultedRoofGeo.translate(0, 0, -roofLength / 2);
  const roofArch = new THREE.Mesh(vaultedRoofGeo, mats.silverRoof);
  group.add(roofArch);

  // Structural arch ribs & eave beams
  for (let r = -3; r <= 3; r++) {
    const rz = r * (roofLength * 0.15);
    for (let i = 0; i < segments; i += 2) {
      const t = (i + 0.5) / segments;
      const x = -roofHalfW + t * (roofHalfW * 2);
      const normX = (t - 0.5) * 2;
      const y = baseEaveY + roofThickness + archRise * (1 - normX * normX);
      const slope = (-2 * archRise * normX) / roofHalfW;

      const rib = new THREE.Mesh(
        new THREE.BoxGeometry((roofHalfW * 2) / segments + 0.2, 0.16, 0.34),
        r === -3 || r === 3 ? mats.creamTrim : mats.steelPillar
      );
      rib.position.set(x, y + 0.06, rz);
      rib.rotation.z = Math.atan(slope);
      group.add(rib);
    }
  }

  // Hanging Warm Pendant Lamps across Mega Canteen
  for (const lx of [-15, -5, 5, 15]) {
    for (const lz of [-3.5, 3.5]) {
      const normX = lx / roofHalfW;
      const ceilingY = baseEaveY + archRise * (1 - normX * normX);
      const cordLen = Math.max(0.8, ceilingY - (baseEaveY - 0.6));

      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, cordLen, 6),
        mats.darkIron
      );
      cord.position.set(lx, ceilingY - cordLen / 2, lz);
      group.add(cord);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 8, 8),
        mats.canteenLampBulb
      );
      bulb.position.set(lx, ceilingY - cordLen - 0.15, lz);
      group.add(bulb);
    }
  }

  // 7. Upright Exterior Signboard "โรงอาหารเน็กโซรา"
  const badgeMount = createUprightSignMount({
    width: 8.6,
    height: 1.45,
    depth: 0.24,
    badgeMat: mats.canteenBadge,
    frameMat: mats.creamTrim,
    strutHeight: 0.4,
  });
  badgeMount.position.set(0, baseEaveY + 2.2, roofLength / 2 + 0.18);
  group.add(badgeMount);

  enableShadows(group, true, true);
  tagInteractive(group, 'canteen');
  return group;
}

/**
 * โรงจอดรถเน็กโซรา (Nexora Covered Parking Garage)
 * Located beside the Auditorium with silver/blue canopy roof, parking stalls, night lights, and cars.
 */
export function createNexoraGarage(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const W = 16.4;
  const D = 10.6;
  const roofH = 3.8;

  // 1. Paved Asphalt Parking Pad + Driveway Apron to Back Road
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.8, 0.12, D + 0.8),
    mats.asphaltDrive
  );
  pad.position.y = 0.06;
  pad.receiveShadow = true;
  group.add(pad);

  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(12.5, 0.1, 8.2),
    mats.asphaltDrive
  );
  apron.position.set(0, 0.05, D / 2 + 4.1);
  apron.receiveShadow = true;
  group.add(apron);

  // Curb & low cream back/side dwarf walls
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.4, 1.05, 0.4),
    mats.creamWall
  );
  backWall.position.set(0, 0.525, -D / 2 + 0.1);
  group.add(backWall);

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 1.05, D),
      mats.creamWall
    );
    sideWall.position.set(side * (W / 2 - 0.1), 0.525, 0);
    group.add(sideWall);
  }

  // 2. White Parking Stall Lines (5 bays)
  for (let i = 0; i <= 5; i++) {
    const sx = -W / 2 + 0.7 + i * ((W - 1.4) / 5);
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.03, 5.4),
      mats.whitePaint
    );
    line.position.set(sx, 0.13, -1.2);
    group.add(line);
  }

  // 3. White Steel Support Columns
  const colXs = [-W / 2 + 0.35, -W / 6, W / 6, W / 2 - 0.35];
  const colZs = [-D / 2 + 0.35, D / 2 - 0.35];
  for (const cx of colXs) {
    for (const cz of colZs) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.19, roofH, 8),
        mats.steelPillar
      );
      col.position.set(cx, 0.12 + roofH / 2, cz);
      group.add(col);
    }
  }

  // 4. Modern Sloped Silver Roof Canopy with Blue Accent Trim
  const roofShape = new THREE.Shape();
  const rw = W / 2 + 0.7;
  roofShape.moveTo(-rw, roofH + 0.15);
  roofShape.lineTo(0, roofH + 1.35);
  roofShape.lineTo(rw, roofH + 0.15);
  roofShape.lineTo(rw, roofH - 0.15);
  roofShape.lineTo(0, roofH + 1.0);
  roofShape.lineTo(-rw, roofH - 0.15);
  roofShape.closePath();

  const canopyGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: D + 1.2,
    bevelEnabled: false,
  });
  canopyGeo.translate(0, 0, -(D + 1.2) / 2);
  const canopy = new THREE.Mesh(canopyGeo, mats.silverRoof);
  group.add(canopy);

  // Blue front/back fascia trim
  const frontFascia = new THREE.Mesh(
    new THREE.BoxGeometry(W + 1.4, 0.36, 0.25),
    mats.blueRoof
  );
  frontFascia.position.set(0, roofH + 0.05, (D + 1.2) / 2);
  group.add(frontFascia);

  // 5. Warm Ceiling Lights inside Garage (glow at night)
  for (const lx of [-4.8, 0, 4.8]) {
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.12, 0.32),
      mats.canteenLampBulb
    );
    lamp.position.set(lx, roofH + 0.45, 0);
    group.add(lamp);
  }

  // 6. Front Entry Guide Markings (all 5 garage stalls kept open and clearly striped)
  for (let i = 0; i < 5; i++) {
    const cx = -W / 2 + 0.7 + (i + 0.5) * ((W - 1.4) / 5);
    const stopBar = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.03, 0.18),
      mats.whitePaint
    );
    stopBar.position.set(cx, 0.13, -3.7);
    group.add(stopBar);
  }

  // 7. Upright Signboard "โรงจอดรถเน็กโซรา" mounted cleanly atop front fascia
  const badgeMount = createUprightSignMount({
    width: 7.0,
    height: 1.15,
    depth: 0.22,
    badgeMat: mats.garageBadge,
    frameMat: mats.creamTrim,
    strutHeight: 0.25,
  });
  badgeMount.position.set(0, roofH + 0.86, (D + 1.2) / 2 + 0.16);
  group.add(badgeMount);

  enableShadows(group, true, true);
  tagInteractive(group, 'garage');
  return group;
}

/**
 * ที่จอดรถเน็กโซราขนาดใหญ่ จอดรถได้ 1,000 คัน (Nexora Mega Parking Complex)
 * 2-tier covered parking deck + sprawling ground parking aisles + 320 instanced low-poly cars.
 */
export function createMegaParkingComplex(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const W = 72;
  const D = 82;

  // 1. Wide Asphalt Parking Plaza
  const basePad = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.1, D),
    mats.asphaltDrive
  );
  basePad.position.y = 0.05;
  basePad.receiveShadow = true;
  group.add(basePad);

  // Driveway aprons linking east to Parking Boulevard (x=-50.5) & west to West Parking Access Road (x=-124.5)
  const eastApron = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.08, D - 10),
    mats.asphaltDrive
  );
  eastApron.position.set(W / 2 + 2.5, 0.04, 0);
  group.add(eastApron);

  const westRampApron = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.08, 12.0),
    mats.asphaltDrive
  );
  westRampApron.position.set(-W / 2 - 1.5, 0.04, -9.5);
  group.add(westRampApron);

  // 2. Covered 2-Tier Parking Deck on North Half (44 x 28) with Full Safety Guardrails + Left UP Ramp + Right DOWN Ramp
  const deckW = 44;
  const deckD = 28;
  const deckX = -1.5;
  const deckZ = -18;
  const deckY = 3.8;
  const rampZ = -9.5; // Clear driving corridor on south side of 2nd floor
  const rampW = 5.0;

  const upperSlab = new THREE.Mesh(
    new THREE.BoxGeometry(deckW, 0.36, deckD),
    mats.bleacherConcrete
  );
  upperSlab.position.set(deckX, deckY, deckZ);
  upperSlab.castShadow = true;
  upperSlab.receiveShadow = true;
  group.add(upperSlab);

  // Helper to build a solid crash-barrier parapet wall + double steel safety guardrails against falling cars
  const buildDeckBarrierWall = (
    cx: number,
    cz: number,
    len: number,
    alongX: boolean
  ) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(cx, deckY, cz);
    if (!alongX) bGroup.rotation.y = Math.PI / 2;

    // Solid concrete crash curb wall
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.72, 0.3),
      mats.creamTrim
    );
    wall.position.y = 0.48;
    bGroup.add(wall);

    // Double steel pipe safety railings atop the parapet wall
    for (const ry of [0.98, 1.24]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.08, 0.1),
        mats.darkIron
      );
      rail.position.y = ry;
      bGroup.add(rail);
    }

    // Steel stanchion posts along the wall
    const postCount = Math.max(2, Math.round(len / 4.4) + 1);
    for (let i = 0; i < postCount; i++) {
      const px = -len / 2 + 0.2 + (i / (postCount - 1)) * Math.max(0.1, len - 0.4);
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.52, 0.12),
        mats.darkIron
      );
      post.position.set(px, 1.04, 0);
      bGroup.add(post);
    }

    group.add(bGroup);
  };

  // Full North & South 2nd-floor safety barrier walls
  buildDeckBarrierWall(deckX, deckZ - deckD / 2 + 0.16, deckW, true);
  buildDeckBarrierWall(deckX, deckZ + deckD / 2 - 0.16, deckW, true);

  // West (Left) & East (Right) 2nd-floor safety barrier walls, leaving clean 5.2m openings at rampZ (-12.1..-6.9)
  const northSegLen = rampZ - rampW / 2 - 0.1 - (deckZ - deckD / 2); // 19.9m
  const northSegZ = deckZ - deckD / 2 + northSegLen / 2;
  const southSegLen = deckZ + deckD / 2 - (rampZ + rampW / 2 + 0.1); // 2.9m
  const southSegZ = deckZ + deckD / 2 - southSegLen / 2;

  for (const edgeX of [deckX - deckW / 2 + 0.16, deckX + deckW / 2 - 0.16]) {
    buildDeckBarrierWall(edgeX, northSegZ, northSegLen, false);
    buildDeckBarrierWall(edgeX, southSegZ, southSegLen, false);
  }

  // Deck pillars supporting the 2nd floor slab
  for (let px = -deckW / 2 + 2.5; px <= deckW / 2 - 2.5; px += 9.75) {
    for (let pz = -deckD / 2 + 2.5; pz <= deckD / 2 - 2.5; pz += 11.5) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, deckY, 8),
        mats.steelPillar
      );
      col.position.set(deckX + px, deckY / 2, deckZ + pz);
      group.add(col);
    }
  }

  // Helper to build a sloped vehicle access ramp with side safety guardrails & support pier
  const buildSideRamp = (opts: {
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    badgeMat: THREE.Material;
    signX: number;
    signRotY: number;
  }) => {
    const { startX, startY, endX, endY, badgeMat, signX, signRotY } = opts;
    const dx = endX - startX;
    const dy = endY - startY;
    const rampLen = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;

    const rGroup = new THREE.Group();
    rGroup.position.set(midX, midY, rampZ);
    rGroup.rotation.z = angle;

    // Solid asphalt ramp deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(rampLen + 0.35, 0.34, rampW),
      mats.asphaltDrive
    );
    rGroup.add(deck);

    // Side safety crash walls + top iron rails along both edges of the ramp
    for (const sz of [-(rampW / 2 + 0.14), rampW / 2 + 0.14]) {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(rampLen + 0.2, 0.72, 0.26),
        mats.creamTrim
      );
      curb.position.set(0, 0.45, sz);
      rGroup.add(curb);

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(rampLen + 0.2, 0.08, 0.1),
        mats.darkIron
      );
      rail.position.set(0, 0.96, sz);
      rGroup.add(rail);
    }

    // Painted white directional arrows pointing up/down along the ramp centerline
    for (const ax of [-3.2, 0, 3.2]) {
      const arrowStem = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.03, 0.24),
        mats.whitePaint
      );
      arrowStem.position.set(ax, 0.18, 0);
      rGroup.add(arrowStem);

      const arrowHead = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.03, 3),
        mats.whitePaint
      );
      arrowHead.rotation.y = Math.PI / 2;
      arrowHead.position.set(ax + 0.9, 0.18, 0);
      rGroup.add(arrowHead);
    }

    group.add(rGroup);

    // Concrete structural mid-support pier under the ramp
    const pierH = Math.max(0.5, midY - 0.15);
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, pierH, rampW - 0.6),
      mats.stoneBase
    );
    pier.position.set(midX, pierH / 2, rampZ);
    group.add(pier);

    // Overhead Portal Arch Sign ("ทางขึ้น ชั้น 2 ↑" on Left / "ทางลง ↓" on Right)
    const portal = new THREE.Group();
    portal.position.set(signX, 0, rampZ);
    portal.rotation.y = signRotY;

    const baseH = signX > 0 ? deckY : 0.1;
    for (const pz of [-(rampW / 2 + 0.15), rampW / 2 + 0.15]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.14, 3.6, 8),
        mats.steelPillar
      );
      post.position.set(0, baseH + 1.8, pz);
      portal.add(post);
    }
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 1.05, 0.22),
      badgeMat
    );
    signBoard.rotation.y = Math.PI / 2;
    signBoard.position.set(0, baseH + 3.45, 0);
    portal.add(signBoard);

    group.add(portal);
  };

  // Left Side UP Ramp ("ทางขึ้น ฝั่งซ้าย"): rises from West ground (-35.2, 0.14) onto Left edge (-23.5, 3.8)
  buildSideRamp({
    startX: -35.2,
    startY: 0.14,
    endX: deckX - deckW / 2,
    endY: deckY,
    badgeMat: mats.upRampBadge,
    signX: -34.2,
    signRotY: 0,
  });

  // Right Side DOWN Ramp ("ทางลง ฝั่งขวา"): descends from Right edge (+20.5, 3.8) to East aisle (+32.2, 0.14)
  buildSideRamp({
    startX: deckX + deckW / 2,
    startY: deckY,
    endX: 32.2,
    endY: 0.14,
    badgeMat: mats.downRampBadge,
    signX: deckX + deckW / 2 - 0.6,
    signRotY: 0,
  });

  // Solar/Blue Roof Canopy strips over upper deck parking bays (clear north of the ramp corridor)
  for (const rOff of [-6.8, 1.2]) {
    for (let px = -deckW / 2 + 3.5; px <= deckW / 2 - 3.5; px += 9.25) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 3.2, 6),
        mats.steelPillar
      );
      post.position.set(deckX + px, deckY + 1.6, deckZ + rOff);
      group.add(post);
    }
    const solarRoof = new THREE.Mesh(
      new THREE.BoxGeometry(deckW - 2, 0.18, 6.2),
      mats.blueRoof
    );
    solarRoof.position.set(deckX, deckY + 3.25, deckZ + rOff);
    solarRoof.rotation.x = 0.08;
    group.add(solarRoof);
  }

  // 3. Crisp Empty Painted Parking Stall Grid ("ตีเส้นที่จอดรถว่างเปล่า") on Ground & Upper Deck
  const stallDividers: [number, number, number][] = [];
  const stallBaselines: [number, number, number, number][] = [];

  // South Open Ground Lot: 5 rows x 18 stalls per row
  for (let row = 0; row < 5; row++) {
    const rz = 4.0 + row * 7.2;
    stallBaselines.push([-2.5, 0.11, rz, 60.0]);
    for (let col = 0; col <= 18; col++) {
      const sx = -32.5 + col * (60.0 / 18);
      stallDividers.push([sx, 0.11, rz]);
    }
  }

  // North Ground Level Under Deck & Upper Deck: 3 rows x 12 stalls per row (leaving z = -12..-6.5 open for UP/DOWN ramp corridor)
  for (let row = 0; row < 3; row++) {
    const rz = deckZ - 9.8 + row * 6.5;
    stallBaselines.push([deckX, 0.11, rz, 37.0]);
    stallBaselines.push([deckX, deckY + 0.19, rz, 37.0]);
    for (let col = 0; col <= 12; col++) {
      const sx = deckX - 18.5 + col * (37.0 / 12);
      stallDividers.push([sx, 0.11, rz]);
      stallDividers.push([sx, deckY + 0.19, rz]);
    }
  }

  // Instanced perpendicular white stall divider lines
  const divGeo = new THREE.BoxGeometry(0.15, 0.025, 4.4);
  const divInst = new THREE.InstancedMesh(divGeo, mats.whitePaint, stallDividers.length);
  const dummy = new THREE.Object3D();
  stallDividers.forEach(([lx, ly, lz], i) => {
    dummy.position.set(lx, ly, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    divInst.setMatrixAt(i, dummy.matrix);
  });
  divInst.instanceMatrix.needsUpdate = true;
  divInst.computeBoundingSphere();
  group.add(divInst);

  // Horizontal row centerlines dividing head-to-head parking stalls
  for (const [bx, by, bz, bw] of stallBaselines) {
    const baseLine = new THREE.Mesh(
      new THREE.BoxGeometry(bw, 0.025, 0.18),
      mats.whitePaint
    );
    baseLine.position.set(bx, by, bz);
    group.add(baseLine);
  }

  // Yellow driving lane guide dashes along East main aisle, West approach corridor to UP ramp, & 2nd-floor ramp corridor
  for (let az = -36; az <= 34; az += 4.5) {
    const laneDash = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.025, 2.2),
      mats.binYellow
    );
    laneDash.position.set(W / 2 - 2.2, 0.11, az);
    group.add(laneDash);
  }
  // Cross-aisle connecting main East aisle (x=+34) across south front of deck (z=-1.0) to West UP ramp approach
  for (let ax = -33; ax <= 33; ax += 4.2) {
    const crossDash = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.025, 0.2),
      mats.binYellow
    );
    crossDash.position.set(ax, 0.11, -1.0);
    group.add(crossDash);
  }
  // West approach guide dashes curving north into Left UP ramp (-34.0, z=-1..-9.5)
  for (let az = -9.0; az <= -1.0; az += 2.6) {
    const westDash = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.025, 1.4),
      mats.binYellow
    );
    westDash.position.set(-34.0, 0.11, az);
    group.add(westDash);
  }
  for (let ax = deckX - 19; ax <= deckX + 19; ax += 4.2) {
    const upperDash = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.025, 0.2),
      mats.binYellow
    );
    upperDash.position.set(ax, deckY + 0.19, rampZ);
    group.add(upperDash);
  }

  // 4. Upright Signboards "ที่จอดรถเน็กโซรา (1,000 คัน)" at East & South Entries
  const eastSign = createUprightSignMount({
    width: 9.6,
    height: 1.5,
    depth: 0.22,
    badgeMat: mats.megaParkingBadge,
    frameMat: mats.creamTrim,
    strutHeight: 2.8,
  });
  eastSign.rotation.y = Math.PI / 2;
  eastSign.position.set(W / 2 - 0.5, 3.6, 12);
  group.add(eastSign);

  const southSign = createUprightSignMount({
    width: 9.6,
    height: 1.5,
    depth: 0.22,
    badgeMat: mats.megaParkingBadge,
    frameMat: mats.creamTrim,
    strutHeight: 2.8,
  });
  southSign.position.set(0, 3.6, D / 2 - 0.8);
  group.add(southSign);

  enableShadows(group, true, true);
  tagInteractive(group, 'mega_parking');
  return group;
}

/**
 * อาคารพยาบาล 4 ชั้น ขนาดใหญ่ ข้างโรงจอดรถเน็กโซรา (4-Story Campus Hospital)
 * Features 4 clinical stories, ambulance drop-off canopy, 3D Red Cross emblem, and school ambulance.
 */
export function createHospitalBuilding(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const W = 28;
  const D = 15;
  const floorH = 2.85;
  const floors = 4;
  const totalWallH = floorH * floors;

  // 1. Stone foundation plinth + front ambulance drop-off apron connecting south to Stadium Promenade (z=-58.5)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(W + 1.4, 0.55, D + 1.4),
    mats.stoneBase
  );
  plinth.position.y = 0.275;
  group.add(plinth);

  const ambulanceDrive = new THREE.Mesh(
    new THREE.BoxGeometry(15.5, 0.1, 10.5),
    mats.asphaltDrive
  );
  ambulanceDrive.position.set(0, 0.05, D / 2 + 5.0);
  ambulanceDrive.receiveShadow = true;
  group.add(ambulanceDrive);

  // 2. Main 4-Story Clinical Cream Building Body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(W, totalWallH, D),
    mats.creamWall
  );
  body.position.y = 0.55 + totalWallH / 2;
  group.add(body);

  // Vertical side elevator / stair wings flanking the center clinical lobby
  for (const sx of [-W / 2 + 2.2, W / 2 - 2.2]) {
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, totalWallH + 0.8, D + 0.6),
      mats.creamTrim
    );
    wing.position.set(sx, 0.55 + (totalWallH + 0.8) / 2, 0);
    group.add(wing);
  }

  // 3. Floor Spandrel Ledges & Clinical Windows across all 4 floors
  const numBays = 7;
  const bayW = (W - 6.4) / numBays;
  for (let f = 0; f < floors; f++) {
    const fy = 0.55 + f * floorH;
    const ledge = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.5, 0.28, D + 0.7),
      mats.creamTrim
    );
    ledge.position.y = fy + floorH - 0.14;
    group.add(ledge);

    for (let i = 0; i < numBays; i++) {
      const wx = -(W - 6.4) / 2 + bayW * (i + 0.5);
      for (const side of [-1, 1]) {
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(bayW * 0.72, 1.5, 0.18),
          mats.creamTrim
        );
        frame.position.set(wx, fy + 1.48, side * (D / 2 + 0.04));
        group.add(frame);

        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(bayW * 0.6, 1.28, 0.22),
          mats.windowGlass
        );
        glass.position.set(wx, fy + 1.48, side * (D / 2 + 0.06));
        group.add(glass);
      }
    }

    // Side end windows (-X and +X)
    for (const end of [-1, 1]) {
      for (const zOff of [-3.2, 3.2]) {
        const sideGlass = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 1.28, 2.2),
          mats.windowGlass
        );
        sideGlass.position.set(end * (W / 2 + 0.05), fy + 1.48, zOff);
        group.add(sideGlass);
      }
    }
  }

  // 4. Center Clinical Atrium Glass Curtain & Projecting Ambulance Emergency Canopy (+Z front)
  const atriumGlass = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, totalWallH - 0.8, 0.35),
    mats.auditoriumGlass
  );
  atriumGlass.position.set(0, 0.55 + totalWallH / 2, D / 2 + 0.12);
  group.add(atriumGlass);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.52, 4.6),
    mats.cafeMint
  );
  canopy.position.set(0, 0.55 + 3.4, D / 2 + 2.3);
  group.add(canopy);

  for (const cx of [-4.6, 4.6]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 3.4, 8),
      mats.steelPillar
    );
    col.position.set(cx, 0.55 + 1.7, D / 2 + 4.1);
    group.add(col);
  }

  // Glowing 3D Red Cross ("+") Emblem on Ambulance Canopy Front + Roof Penthouse
  const makeRedCross = (scale: number) => {
    const cGroup = new THREE.Group();
    const vBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.42 * scale, 1.35 * scale, 0.2 * scale),
      mats.binRed
    );
    const hBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.35 * scale, 0.42 * scale, 0.2 * scale),
      mats.binRed
    );
    cGroup.add(vBar, hBar);
    return cGroup;
  };
  const canopyCross = makeRedCross(0.9);
  canopyCross.position.set(-4.2, 0.55 + 4.45, D / 2 + 4.4);
  group.add(canopyCross);

  // 5. Roof Parapet Penthouse & Medical Red Cross Beacon
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.8, 0.48, D + 0.8),
    mats.cafeMint
  );
  roofCap.position.y = 0.55 + totalWallH + 0.24;
  group.add(roofCap);

  const penthouse = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 2.4, 6.2),
    mats.creamWall
  );
  penthouse.position.y = 0.55 + totalWallH + 1.65;
  group.add(penthouse);

  const roofCross = makeRedCross(1.45);
  roofCross.position.set(0, 0.55 + totalWallH + 1.85, 3.22);
  group.add(roofCross);

  // 6. Upright Framed Signboard "อาคารพยาบาลเน็กโซรา" atop the front roof parapet
  const badgeMount = createUprightSignMount({
    width: 8.4,
    height: 1.45,
    depth: 0.24,
    badgeMat: mats.hospitalBadge,
    frameMat: mats.creamTrim,
    strutHeight: 0.55,
  });
  badgeMount.position.set(0, 0.55 + totalWallH + 1.5, D / 2 + 0.35);
  group.add(badgeMount);

  // 7. Parked Campus Ambulance at Drop-off Bay
  const amb = new THREE.Group();
  amb.position.set(2.4, 0.1, D / 2 + 2.4);
  amb.rotation.y = Math.PI / 2;

  const ambBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 1.35, 3.8),
    mats.whitePaint
  );
  ambBody.position.y = 0.95;
  amb.add(ambBody);

  const ambStripe = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.22, 3.85),
    mats.binRed
  );
  ambStripe.position.y = 0.92;
  amb.add(ambStripe);

  const ambGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.5, 0.8),
    mats.windowGlass
  );
  ambGlass.position.set(0, 1.25, 1.55);
  amb.add(ambGlass);

  const ambSiren = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.2, 0.35),
    mats.binRed
  );
  ambSiren.position.set(0, 1.72, 1.1);
  amb.add(ambSiren);

  const ambWheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 8);
  ambWheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.92, 0.92]) {
    for (const wz of [-1.2, 1.2]) {
      const w = new THREE.Mesh(ambWheelGeo, mats.darkIron);
      w.position.set(wx, 0.32, wz);
      amb.add(w);
    }
  }
  group.add(amb);

  enableShadows(group, true, true);
  tagInteractive(group, 'hospital');
  return group;
}

/**
 * ม้านั่ง และสวนดอกไม้ริมถนนในโรงเรียน (Roadside Park Benches & Colorful Flower Gardens)
 */
export function createRoadsideBenchesAndGardens(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const flowerGeo = new THREE.DodecahedronGeometry(0.24, 0);
  const flowerMats = [mats.binRed, mats.binYellow, mats.storeCoral, mats.cafeMint];

  // Clean, unobstructed roadside pocket coordinates [x, z, rotY] along campus loop roads
  const spots: [number, number, number][] = [
    // Along Left Internal Road / Central Plaza West Walk (between festive arches)
    [-23.6, 26.5, -Math.PI / 2],
    [-23.6, 16.0, -Math.PI / 2],
    [-23.6, 4.0, -Math.PI / 2],
    [-23.6, -8.0, -Math.PI / 2],
    [-23.6, -18.5, -Math.PI / 2],
    // Along Right Internal Road / Central Plaza East Walk
    [23.6, 26.5, Math.PI / 2],
    [23.6, 16.0, Math.PI / 2],
    [23.6, 4.0, Math.PI / 2],
    [23.6, -8.0, Math.PI / 2],
    [23.6, -18.5, Math.PI / 2],
    // Along Front Loop Road facing North (flanking Flagpole Plaza & Canteen/Christmas Plaza)
    [-17.5, 32.0, 0],
    [-10.5, 32.0, 0],
    [10.5, 32.0, 0],
    [17.5, 32.0, 0],
    // Along Right Internal Road East Curb (bordering Mega Canteen & Christmas Plaza)
    [32.2, 16.5, -Math.PI / 2],
    [32.2, 26.0, -Math.PI / 2],
    [32.2, 0.0, -Math.PI / 2],
    [32.2, -13.5, -Math.PI / 2],
    // Along Back Internal Road & Stadium Promenade
    [-16.0, -31.8, 0],
    [16.0, -31.8, 0],
    [-17.5, -55.2, Math.PI],
    [17.5, -55.2, Math.PI],
  ];

  spots.forEach(([sx, sz, rotY], idx) => {
    const unit = new THREE.Group();
    unit.position.set(sx, 0, sz);
    unit.rotation.y = rotY;

    // Stone flower garden curb bed (left side of bench)
    const bedFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.28, 1.05),
      mats.stoneBase
    );
    bedFrame.position.set(-1.35, 0.14, 0);
    unit.add(bedFrame);

    const soilTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, 0.1, 0.84),
      mats.soil
    );
    soilTop.position.set(-1.35, 0.29, 0);
    unit.add(soilTop);

    // Lush green leaves + colorful blossoms inside flower garden bed
    for (let f = 0; f < 5; f++) {
      const fx = -2.1 + f * 0.38;
      const fz = f % 2 === 0 ? -0.18 : 0.18;
      const leaf = new THREE.Mesh(flowerGeo, mats.cropGreen);
      leaf.scale.set(1.1, 0.75, 1.1);
      leaf.position.set(fx, 0.42, fz);
      unit.add(leaf);

      const bloom = new THREE.Mesh(
        flowerGeo,
        flowerMats[(idx + f) % flowerMats.length]
      );
      bloom.scale.setScalar(0.68);
      bloom.position.set(fx, 0.62, fz);
      unit.add(bloom);
    }

    // Warm Wooden & Iron Roadside Park Bench (right side)
    const benchX = 1.05;
    for (const lx of [benchX - 0.75, benchX + 0.75]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.48, 0.56),
        mats.darkIron
      );
      leg.position.set(lx, 0.24, 0);
      unit.add(leg);
    }
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.1, 0.58),
      mats.warmWood
    );
    seat.position.set(benchX, 0.5, 0.04);
    unit.add(seat);

    const backrest = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.42, 0.09),
      mats.warmWood
    );
    backrest.position.set(benchX, 0.78, -0.22);
    backrest.rotation.x = -0.18;
    unit.add(backrest);

    group.add(unit);
  });

  enableShadows(group, true, true);
  return group;
}

/**
 * แปลงเกษตร (Agricultural Plots & Greenhouses)
 */
export function createAgricultureZone(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const W = 20;
  const D = 16;

  // 1. Rich earth base pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(W, 0.14, D), mats.soil);
  pad.position.y = 0.07;
  group.add(pad);

  // 2. Cute White Picket Fence perimeter (with front gate opening)
  const postGeo = new THREE.BoxGeometry(0.18, 0.95, 0.18);
  const railGeoX = new THREE.BoxGeometry(W, 0.12, 0.1);
  const railGeoZ = new THREE.BoxGeometry(0.1, 0.12, D);

  // Left & Right rails
  for (const side of [-1, 1]) {
    const r1 = new THREE.Mesh(railGeoZ, mats.whiteWood);
    r1.position.set(side * (W / 2), 0.72, 0);
    group.add(r1);
    const r2 = new THREE.Mesh(railGeoZ, mats.whiteWood);
    r2.position.set(side * (W / 2), 0.36, 0);
    group.add(r2);

    for (let z = -D / 2; z <= D / 2; z += 1.6) {
      const post = new THREE.Mesh(postGeo, mats.whiteWood);
      post.position.set(side * (W / 2), 0.48, z);
      group.add(post);
    }
  }

  // Back rail
  const backR1 = new THREE.Mesh(railGeoX, mats.whiteWood);
  backR1.position.set(0, 0.72, -D / 2);
  group.add(backR1);
  const backR2 = new THREE.Mesh(railGeoX, mats.whiteWood);
  backR2.position.set(0, 0.36, -D / 2);
  group.add(backR2);
  for (let x = -W / 2; x <= W / 2; x += 1.6) {
    const post = new THREE.Mesh(postGeo, mats.whiteWood);
    post.position.set(x, 0.48, -D / 2);
    group.add(post);
  }

  // Front fence with center entrance gap
  for (const side of [-1, 1]) {
    const segLen = W / 2 - 2.0;
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(segLen, 0.12, 0.1),
      mats.whiteWood
    );
    seg.position.set(side * (W / 4 + 1.0), 0.72, D / 2);
    group.add(seg);
    const segLow = seg.clone();
    segLow.position.y = 0.36;
    group.add(segLow);
  }

  // 3. Raised Crop Rows (left & center section of farm)
  const cropSphere = new THREE.DodecahedronGeometry(0.42, 0);
  for (let row = 0; row < 5; row++) {
    const rx = -7.2 + row * 2.6;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 11.5), mats.soil);
    bed.position.set(rx, 0.24, 0.5);
    group.add(bed);

    for (let c = 0; c < 8; c++) {
      const cz = -4.4 + c * 1.4;
      const plant = new THREE.Mesh(
        cropSphere,
        (row + c) % 2 === 0 ? mats.cropGreen : mats.cropLightGreen
      );
      plant.scale.set(1.05, 0.75, 1.05);
      plant.position.set(rx, 0.52, cz);
      group.add(plant);
    }
  }

  // 4. Two Arched Translucent Greenhouses on the right side of farm
  for (let g = 0; g < 2; g++) {
    const gx = 6.2;
    const gz = -3.4 + g * 6.8;

    const ghGroup = new THREE.Group();
    ghGroup.position.set(gx, 0.14, gz);

    // Base frame
    const ghBed = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 4.6), mats.soil);
    ghBed.position.y = 0.11;
    ghGroup.add(ghBed);

    // Arched translucent canopy
    const arch = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.3, 5.2, 12, 1, false, 0, Math.PI),
      mats.greenhousePlastic
    );
    arch.rotation.z = Math.PI / 2;
    arch.rotation.x = Math.PI / 2;
    arch.position.y = 0.25;
    ghGroup.add(arch);

    // Structural white ribs
    for (let rx = -2.4; rx <= 2.4; rx += 1.2) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(2.32, 0.06, 6, 14, Math.PI),
        mats.steelPillar
      );
      rib.rotation.y = Math.PI / 2;
      rib.position.set(rx, 0.25, 0);
      ghGroup.add(rib);
    }

    // Crops inside greenhouse
    for (let iz = -1.2; iz <= 1.2; iz += 1.2) {
      for (let ix = -1.6; ix <= 1.6; ix += 1.1) {
        const sprout = new THREE.Mesh(cropSphere, mats.cropLightGreen);
        sprout.scale.set(0.7, 0.6, 0.7);
        sprout.position.set(ix, 0.45, iz);
        ghGroup.add(sprout);
      }
    }

    group.add(ghGroup);
  }

  // 5. Wooden "แปลงเกษตร" Signboard at front
  for (const px of [-2.1, 2.1]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 2.1, 6),
      mats.warmWood
    );
    post.position.set(px, 1.05, D / 2 + 0.4);
    group.add(post);
  }
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 1.35, 0.18),
    mats.farmSignFace
  );
  signBoard.position.set(0, 1.75, D / 2 + 0.4);
  group.add(signBoard);

  enableShadows(group, true, true);
  tagInteractive(group, 'agriculture');
  return group;
}

/**
 * สนามหญ้า + แท่นเสาธงชาติ (อยู่นอกโดม) + โดมเน็กโซราขนาดใหญ่รองรับนักเรียน 10,000 คน
 * Centered at world (0, 0, 0). Returns group + flagMesh.
 */
export function createCentralPlaza(mats: CampusMaterials): {
  group: THREE.Group;
  flagMesh: THREE.Mesh;
} {
  const group = new THREE.Group();

  // 1. Expansive Central Assembly Lawn (48 x 58 spanning x: -24..24, z: -24.5..33.5)
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(48, 0.12, 58), mats.lawn);
  lawn.position.set(0, 0.06, 4.5);
  lawn.receiveShadow = true;
  group.add(lawn);

  // Paved walkway frame bordering the entire central plaza
  const walkThickness = 2.6;
  const walkY = 0.04;
  const northWalk = new THREE.Mesh(
    new THREE.BoxGeometry(53.2, 0.08, walkThickness),
    mats.paver
  );
  northWalk.position.set(0, walkY, -24.5);
  group.add(northWalk);

  const southWalk = new THREE.Mesh(
    new THREE.BoxGeometry(53.2, 0.08, walkThickness),
    mats.paver
  );
  southWalk.position.set(0, walkY, 33.2);
  group.add(southWalk);

  for (const side of [-1, 1]) {
    const sideWalk = new THREE.Mesh(
      new THREE.BoxGeometry(walkThickness, 0.08, 58),
      mats.paver
    );
    sideWalk.position.set(side * 24.4, walkY, 4.5);
    group.add(sideWalk);
  }

  // 2. Outdoor Raised Flagpole Stage ("แท่นเสาธงชาติอยู่นอกโดม") at (0, 0.12, 26.8)
  const plinthGroup = new THREE.Group();
  plinthGroup.position.set(0, 0.12, 26.8);

  const stagePad = new THREE.Mesh(
    new THREE.BoxGeometry(15.0, 0.38, 6.4),
    mats.paver
  );
  stagePad.position.y = 0.19;
  plinthGroup.add(stagePad);

  const stageDeck = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.48, 4.8),
    mats.stoneBase
  );
  stageDeck.position.set(0, 0.6, 0);
  plinthGroup.add(stageDeck);

  // Stairs on front (+Z) & dome-facing (-Z) edges
  for (const sz of [-2.75, 2.75]) {
    const steps = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.24, 0.9),
      mats.creamTrim
    );
    steps.position.set(0, 0.46, sz);
    plinthGroup.add(steps);
  }

  // Circular flagpole base in the center of the outdoor stage
  const step1 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.9, 2.2, 0.4, 18),
    mats.creamTrim
  );
  step1.position.set(0, 1.02, 0);
  plinthGroup.add(step1);

  // Announcement Lectern facing the Dome & outdoor lawn
  const lectern = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 1.05, 0.65),
    mats.warmWood
  );
  lectern.position.set(0, 1.35, -1.75);
  plinthGroup.add(lectern);

  // Colorful low-poly flower borders flanking the outdoor stage
  const flowerColors = [0xf43f5e, 0xfbbf24, 0xec4899, 0xf97316];
  const flowerGeo = new THREE.DodecahedronGeometry(0.3, 0);
  for (let i = 0; i < 12; i++) {
    const fMat = new THREE.MeshStandardMaterial({
      color: flowerColors[i % flowerColors.length],
      roughness: 0.7,
      flatShading: true,
    });
    const fx = i < 6 ? -6.7 : 6.7;
    const fz = -2.2 + (i % 6) * 0.88;
    const bush = new THREE.Mesh(flowerGeo, fMat);
    bush.position.set(fx, 0.5, fz);
    plinthGroup.add(bush);
  }

  // Tall White Flagpole & Waving Thai Flag (standing proudly OUTSIDE the Dome!)
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, 17.5, 12),
    mats.whitePaint
  );
  pole.position.set(0, 1.2 + 8.75, 0);
  plinthGroup.add(pole);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 12, 10),
    mats.goldSparkleRoof
  );
  finial.position.set(0, 18.85, 0);
  plinthGroup.add(finial);

  const flagGeo = new THREE.PlaneGeometry(4.6, 3.0, 16, 8);
  flagGeo.translate(2.3, 0, 0);
  const flagMesh = new THREE.Mesh(flagGeo, mats.thaiFlag);
  flagMesh.position.set(0.14, 16.9, 0);
  flagMesh.castShadow = true;
  plinthGroup.add(flagMesh);

  enableShadows(plinthGroup, true, true);
  tagInteractive(plinthGroup, 'flagpole');
  group.add(plinthGroup);

  // 3. โดมเน็กโซราขนาดใหญ่ รองรับนักเรียน 10,000 คน (Nexora Mega Assembly Dome at (0, 0, -2.5))
  const domeGroup = new THREE.Group();
  domeGroup.position.set(0, 0.12, -2.5);

  const domeW = 42;
  const domeD = 37;
  const domeEaveH = 6.2;
  const domeArchRise = 7.6;

  // Paved Mega Assembly Courtyard Floor inside & connecting to Outdoor Flagpole
  const domeFloor = new THREE.Mesh(
    new THREE.BoxGeometry(domeW + 1.2, 0.24, domeD + 1.4),
    mats.paver
  );
  domeFloor.position.y = 0.12;
  domeFloor.receiveShadow = true;
  domeGroup.add(domeFloor);

  // Connecting walkway ramp from Dome South entrance straight to Outdoor Flagpole Stage
  const connectorWalk = new THREE.Mesh(
    new THREE.BoxGeometry(14.0, 0.16, 8.5),
    mats.paver
  );
  connectorWalk.position.set(0, 0.08, domeD / 2 + 4.0);
  domeGroup.add(connectorWalk);

  // Student Morning Assembly Class Formation Markings inside Dome (10 lanes x 4 blocks)
  for (let col = 0; col < 10; col++) {
    const lx = -16.2 + col * 3.6;
    const lane = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.03, domeD - 5.0),
      mats.whitePaint
    );
    lane.position.set(lx, 0.26, 0);
    domeGroup.add(lane);
  }
  for (let row = -2; row <= 2; row++) {
    const crossLine = new THREE.Mesh(
      new THREE.BoxGeometry(domeW - 5.0, 0.03, 0.2),
      mats.whitePaint
    );
    crossLine.position.set(0, 0.26, row * 6.0);
    domeGroup.add(crossLine);
  }

  // Open-air Perimeter Colonnade Pillars supporting the Mega Dome
  for (const side of [-1, 1]) {
    for (let z = -domeD / 2 + 1.2; z <= domeD / 2 - 1.2; z += 5.8) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.38, domeEaveH, 10),
        mats.steelPillar
      );
      col.position.set(side * (domeW / 2 - 0.6), 0.24 + domeEaveH / 2, z);
      domeGroup.add(col);
    }
    const eaveBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.65, domeD + 1.2),
      mats.creamTrim
    );
    eaveBeam.position.set(side * (domeW / 2 - 0.6), 0.24 + domeEaveH, 0);
    domeGroup.add(eaveBeam);
  }

  // Arched Vaulted Mega Dome Canopy Shell (ExtrudeGeometry with Cream/Silver outer shell + Blue Skylight Center)
  const dHalfW = domeW / 2 + 1.2;
  const dLength = domeD + 1.6;
  const dThickness = 0.62;
  const dBaseY = 0.24 + domeEaveH;
  const dSegs = 22;

  const domeShape = new THREE.Shape();
  for (let i = 0; i <= dSegs; i++) {
    const t = i / dSegs;
    const x = -dHalfW + t * (dHalfW * 2);
    const nx = (t - 0.5) * 2;
    const y = dBaseY + dThickness + domeArchRise * (1 - nx * nx);
    if (i === 0) domeShape.moveTo(x, y);
    else domeShape.lineTo(x, y);
  }
  for (let i = dSegs; i >= 0; i--) {
    const t = i / dSegs;
    const x = -dHalfW + t * (dHalfW * 2);
    const nx = (t - 0.5) * 2;
    const y = dBaseY + domeArchRise * (1 - nx * nx);
    domeShape.lineTo(x, y);
  }
  domeShape.closePath();

  const domeGeo = new THREE.ExtrudeGeometry(domeShape, {
    depth: dLength,
    bevelEnabled: false,
    curveSegments: 22,
  });
  domeGeo.translate(0, 0, -dLength / 2);
  const domeRoof = new THREE.Mesh(domeGeo, mats.silverRoof);
  domeGroup.add(domeRoof);

  // Gold & Steel Structural Truss Ribs curving across the Mega Dome
  for (let r = -3; r <= 3; r++) {
    const rz = r * (dLength * 0.155);
    for (let i = 0; i < dSegs; i += 2) {
      const t = (i + 0.5) / dSegs;
      const x = -dHalfW + t * (dHalfW * 2);
      const nx = (t - 0.5) * 2;
      const y = dBaseY + dThickness + domeArchRise * (1 - nx * nx);
      const slope = (-2 * domeArchRise * nx) / dHalfW;

      const rib = new THREE.Mesh(
        new THREE.BoxGeometry((dHalfW * 2) / dSegs + 0.25, 0.24, 0.45),
        r === -3 || r === 3 ? mats.goldRoof : mats.creamTrim
      );
      rib.position.set(x, y + 0.1, rz);
      rib.rotation.z = Math.atan(slope);
      domeGroup.add(rib);
    }
  }

  // Translucent Blue Crown Skylight Spine along Dome Ridge
  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.45, dLength - 1.5),
    mats.domeSkylight
  );
  ridgeCap.position.set(0, dBaseY + dThickness + domeArchRise + 0.08, 0);
  domeGroup.add(ridgeCap);

  // Warm Dome Interior High-Bay Lights (glow brightly at night)
  for (const lx of [-10, 0, 10]) {
    for (const lz of [-9, 0, 9]) {
      const normX = lx / dHalfW;
      const ceilY = dBaseY + domeArchRise * (1 - normX * normX);
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 8, 8),
        mats.canteenLampBulb
      );
      lamp.position.set(lx, ceilY - 0.55, lz);
      domeGroup.add(lamp);
    }
  }

  // Ceiling-Suspended "โดมเน็กโซรา" Hanging Signboard ("ป้ายห้อยเพนดานโดม")
  const signW = 9.6;
  const signH = 1.55;
  const signD = 0.24;
  const signY = dBaseY + 4.2; // Center at y=10.64 inside the 6.44..14.04m arch opening
  const signZ = dLength / 2 - 1.2;

  const hangingSignGroup = new THREE.Group();
  hangingSignGroup.position.set(0, 0, signZ);

  // Double-sided signboard core (both +Z exterior and -Z interior faces read cleanly)
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(signW, signH, signD),
    mats.domeBadge
  );
  signBoard.position.y = signY;
  hangingSignGroup.add(signBoard);

  // Perimeter trim rails (top, bottom, left, right) framing the hanging sign
  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(signW + 0.36, 0.16, signD + 0.08),
    mats.creamTrim
  );
  topRail.position.y = signY + signH / 2 + 0.06;
  hangingSignGroup.add(topRail);

  const bottomRail = new THREE.Mesh(
    new THREE.BoxGeometry(signW + 0.36, 0.14, signD + 0.08),
    mats.creamTrim
  );
  bottomRail.position.y = signY - signH / 2 - 0.05;
  hangingSignGroup.add(bottomRail);

  for (const sx of [-(signW / 2 + 0.11), signW / 2 + 0.11]) {
    const sideRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, signH + 0.24, signD + 0.08),
      mats.creamTrim
    );
    sideRail.position.set(sx, signY, 0);
    hangingSignGroup.add(sideRail);
  }

  // Twin steel suspension rods & ceiling anchor plates attached directly to the dome arch ceiling
  const topFrameY = signY + signH / 2 + 0.12;
  for (const hx of [-3.6, 3.6]) {
    const normX = hx / dHalfW;
    const ceilY = dBaseY + domeArchRise * (1 - normX * normX) + 0.06;
    const rodLen = Math.max(0.6, ceilY - topFrameY);
    const slope = (-2 * domeArchRise * normX) / dHalfW;

    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, rodLen, 8),
      mats.darkIron
    );
    rod.position.set(hx, topFrameY + rodLen / 2, 0);
    hangingSignGroup.add(rod);

    // Ceiling anchor plate seated flush against dome ceiling underside
    const anchor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.24, 0.16, 10),
      mats.steelPillar
    );
    anchor.position.set(hx, ceilY - 0.04, 0);
    anchor.rotation.z = Math.atan(slope);
    hangingSignGroup.add(anchor);

    // Gold collar joint connecting rod to top frame of signboard
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.18, 8),
      mats.goldSparkleRoof
    );
    collar.position.set(hx, topFrameY + 0.04, 0);
    hangingSignGroup.add(collar);
  }

  domeGroup.add(hangingSignGroup);

  enableShadows(domeGroup, true, true);
  tagInteractive(domeGroup, 'nexora_dome');
  group.add(domeGroup);

  return { group, flagMesh };
}

export interface CampusFrontPerimeter {
  group: THREE.Group;
  updateGates: (delta: number, entranceOpen: boolean, exitOpen: boolean) => void;
}

/**
 * Front West Side, Expanded Perimeter Fence, Monument Sign (clean fence seam),
 * Modern Motorized Sliding Iron Gates (Entrance & Exit), Coherent Road Network,
 * and Prominent Unobstructed 3D Campus Directional Wayfinding Signs ("ป้ายบอกทาง").
 */
export function createFrontAndPerimeter(mats: CampusMaterials): CampusFrontPerimeter {
  const group = new THREE.Group();

  // 1. Main Road running along West/Front (z = +53.5), widened for 268-wide mega campus
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(440, 0.14, 14.5),
    mats.roadSurface
  );
  road.position.set(0, 0.05, 53.5);
  road.receiveShadow = true;
  group.add(road);

  // Sidewalk curb along school front
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(440, 0.18, 4.6),
    mats.paver
  );
  sidewalk.position.set(0, 0.09, 44.5);
  sidewalk.receiveShadow = true;
  group.add(sidewalk);

  // Zebra Crosswalk: South/West side BEFORE Entrance Gate (x = -41)
  for (let i = -4; i <= 4; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.04, 11.0),
      mats.whitePaint
    );
    stripe.position.set(-41 + i * 1.75, 0.14, 53.5);
    group.add(stripe);
  }

  // 2. Coherent Interconnected Internal Campus Road Network
  const entranceDrive = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.1, 14),
    mats.asphaltDrive
  );
  entranceDrive.position.set(-28, 0.05, 43.0);
  entranceDrive.receiveShadow = true;
  group.add(entranceDrive);

  const exitDrive = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.1, 14),
    mats.asphaltDrive
  );
  exitDrive.position.set(28, 0.05, 43.0);
  exitDrive.receiveShadow = true;
  group.add(exitDrive);

  const frontLoopRoad = new THREE.Mesh(
    new THREE.BoxGeometry(238.0, 0.08, 5.2),
    mats.asphaltDrive
  );
  frontLoopRoad.position.set(-7.0, 0.04, 36.5);
  frontLoopRoad.receiveShadow = true;
  group.add(frontLoopRoad);

  // West Parking Access Road (x = -124.5) linking Front Loop Road & Stadium Promenade straight to the 2nd-floor Left UP Ramp
  const westParkingRoad = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 0.08, 95.0),
    mats.asphaltDrive
  );
  westParkingRoad.position.set(-124.5, 0.04, -11.0);
  westParkingRoad.receiveShadow = true;
  group.add(westParkingRoad);

  const parkingBoulevard = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.08, 95.0),
    mats.asphaltDrive
  );
  parkingBoulevard.position.set(-50.5, 0.04, -11.0);
  parkingBoulevard.receiveShadow = true;
  group.add(parkingBoulevard);

  const leftCampusRoad = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.08, 95.0),
    mats.asphaltDrive
  );
  leftCampusRoad.position.set(-28.0, 0.04, -11.0);
  leftCampusRoad.receiveShadow = true;
  group.add(leftCampusRoad);

  const rightCampusRoad = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.08, 95.0),
    mats.asphaltDrive
  );
  rightCampusRoad.position.set(28.0, 0.04, -11.0);
  rightCampusRoad.receiveShadow = true;
  group.add(rightCampusRoad);

  const eastSportsRoad = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 0.08, 95.0),
    mats.asphaltDrive
  );
  eastSportsRoad.position.set(88.0, 0.04, -11.0);
  eastSportsRoad.receiveShadow = true;
  group.add(eastSportsRoad);

  const backCampusRoad = new THREE.Mesh(
    new THREE.BoxGeometry(143.5, 0.08, 5.2),
    mats.asphaltDrive
  );
  backCampusRoad.position.set(18.75, 0.04, -28.0);
  backCampusRoad.receiveShadow = true;
  group.add(backCampusRoad);

  const auditoriumForecourt = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 0.06, 6.2),
    mats.paver
  );
  auditoriumForecourt.position.set(0, 0.03, -32.2);
  auditoriumForecourt.receiveShadow = true;
  group.add(auditoriumForecourt);

  const farmDrive = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 0.06, 8.5),
    mats.paver
  );
  farmDrive.position.set(52.0, 0.03, -32.8);
  group.add(farmDrive);

  const stadiumPromenade = new THREE.Mesh(
    new THREE.BoxGeometry(215.5, 0.08, 4.8),
    mats.asphaltDrive
  );
  stadiumPromenade.position.set(-17.25, 0.04, -58.5);
  stadiumPromenade.receiveShadow = true;
  group.add(stadiumPromenade);

  // White dashed centerlines along major campus loop roads
  for (let z = -55; z <= 33; z += 4.8) {
    for (const rx of [-124.5, -50.5, -28.0, 28.0, 88.0]) {
      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.02, 2.2),
        mats.whitePaint
      );
      dash.position.set(rx, 0.09, z);
      group.add(dash);
    }
  }
  for (let x = -47; x <= 84; x += 4.8) {
    for (const rz of [-28.0, 36.5]) {
      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.02, 0.18),
        mats.whitePaint
      );
      dash.position.set(x, 0.09, rz);
      group.add(dash);
    }
  }
  for (let x = -120; x <= 84; x += 4.8) {
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.02, 0.18),
      mats.whitePaint
    );
    dash.position.set(x, 0.09, -58.5);
    group.add(dash);
  }

  // 3. Central Monument School Sign ("โรงเรียนสาธิตเน็กโซรา") at (0, 0, 44.0) with Clean Fence Piers
  const signGroup = new THREE.Group();
  signGroup.position.set(0, 0, 44.0);

  const flowerBed = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 0.45, 2.2),
    mats.stoneBase
  );
  flowerBed.position.set(0, 0.225, 0.85);
  signGroup.add(flowerBed);

  const monumentWall = new THREE.Mesh(
    new THREE.BoxGeometry(12.4, 3.6, 1.0),
    mats.creamWall
  );
  monumentWall.position.set(0, 2.0, 0);
  signGroup.add(monumentWall);

  const monumentCap = new THREE.Mesh(
    new THREE.BoxGeometry(13.0, 0.45, 1.3),
    mats.creamTrim
  );
  monumentCap.position.set(0, 3.95, 0);
  signGroup.add(monumentCap);

  for (const px of [-6.75, 6.75]) {
    const sidePier = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 3.3, 1.2),
      mats.creamTrim
    );
    sidePier.position.set(px, 1.65, 0);
    signGroup.add(sidePier);
  }

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 1.05, 16, 1, false, -Math.PI / 2, Math.PI),
    mats.goldSparkleRoof
  );
  crown.rotation.z = Math.PI / 2;
  crown.rotation.y = Math.PI / 2;
  crown.scale.set(1, 0.35, 1);
  crown.position.set(0, 4.1, 0);
  signGroup.add(crown);

  const signFaceFront = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 2.9, 0.12),
    mats.schoolSignFace
  );
  signFaceFront.position.set(0, 2.15, 0.52);
  signGroup.add(signFaceFront);

  for (const lx of [-3.5, 0, 3.5]) {
    const uplight = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.12, 0.24),
      mats.signSpotGlow
    );
    uplight.position.set(lx, 0.52, 0.72);
    signGroup.add(uplight);
  }

  enableShadows(signGroup, true, true);
  tagInteractive(signGroup, 'school_sign');
  group.add(signGroup);

  // 4. Entrance Gate (-28, 0, 44.0) & Exit Gate (+28, 0, 44.0) with Modern Sliding Iron Gates
  const buildGate = (
    x: number,
    signMat: THREE.Material,
    locId: LocationId
  ) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 44.0);
    const dir = x < 0 ? -1 : 1; // Entrance slides left (-X), Exit slides right (+X)

    for (const px of [-3.6, 3.6]) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 4.2, 1.1),
        mats.creamWall
      );
      pillar.position.set(px, 2.1, 0);
      g.add(pillar);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.35, 1.4),
        mats.creamTrim
      );
      cap.position.set(px, 4.35, 0);
      g.add(cap);
    }

    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 1.35, 0.8),
      mats.creamTrim
    );
    beam.position.set(0, 4.25, 0);
    g.add(beam);

    const signPlate = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.05, 0.86),
      signMat
    );
    signPlate.position.set(0, 4.25, 0);
    g.add(signPlate);

    // Ground Steel Sliding Rail Track spanning across driveway + open pocket behind wall
    const trackLen = 13.6;
    const track = new THREE.Mesh(
      new THREE.BoxGeometry(trackLen, 0.08, 0.24),
      mats.steelPillar
    );
    track.position.set(dir * 3.3, 0.06, -0.56);
    g.add(track);

    // Motorized Automatic Gate Drive Unit + indicator light beside pillar
    const motorBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.72, 0.54),
      mats.darkIron
    );
    motorBox.position.set(dir * 4.5, 0.4, -0.56);
    g.add(motorBox);

    const motorLamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.14, 0.22),
      mats.signSpotGlow
    );
    motorLamp.position.set(dir * 4.5, 0.83, -0.56);
    g.add(motorLamp);

    // Modern Architectural Horizontal-Slatted Iron Sliding Gate Leaf
    const slidingLeaf = new THREE.Group();
    slidingLeaf.position.set(0, 0, -0.56);
    const leafW = 6.2;
    const leafH = 2.15;

    // Outer steel perimeter frame
    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(leafW, 0.14, 0.14),
      mats.darkIron
    );
    topBar.position.y = leafH;
    slidingLeaf.add(topBar);

    const bottomBar = new THREE.Mesh(
      new THREE.BoxGeometry(leafW, 0.16, 0.16),
      mats.darkIron
    );
    bottomBar.position.y = 0.22;
    slidingLeaf.add(bottomBar);

    for (const sx of [-leafW / 2 + 0.07, 0, leafW / 2 - 0.07]) {
      const stile = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, leafH - 0.1, 0.14),
        mats.darkIron
      );
      stile.position.set(sx, leafH / 2 + 0.08, 0);
      slidingLeaf.add(stile);
    }

    // Modern Horizontal Steel Slats + Brushed Gold/Steel Accent Strip
    for (let s = 0; s < 7; s++) {
      const slatY = 0.44 + s * 0.24;
      const isAccent = s === 3;
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(leafW - 0.22, isAccent ? 0.12 : 0.09, 0.08),
        isAccent ? mats.goldSparkleRoof : mats.darkIron
      );
      slat.position.y = slatY;
      slidingLeaf.add(slat);
    }

    // Sliding Wheel Rollers seated on ground rail
    for (const wx of [-leafW * 0.36, leafW * 0.36]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10),
        mats.steelPillar
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.12, 0);
      slidingLeaf.add(wheel);
    }

    g.add(slidingLeaf);

    // Guard Booth
    const booth = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 2.4, 1.8),
      mats.creamWall
    );
    booth.position.set(dir * 5.4, 1.2, -1.9);
    g.add(booth);

    const boothRoof = new THREE.Mesh(
      new THREE.ConeGeometry(1.6, 0.9, 4),
      mats.blueRoof
    );
    boothRoof.rotation.y = Math.PI / 4;
    boothRoof.position.set(dir * 5.4, 2.85, -1.9);
    g.add(boothRoof);

    enableShadows(g, true, true);
    tagInteractive(g, locId);
    return { gateGroup: g, slidingLeaf, openOffsetX: dir * 6.35 };
  };

  const entranceGate = buildGate(-28, mats.entranceSignFace, 'entrance_gate');
  const exitGate = buildGate(28, mats.exitSignFace, 'exit_gate');
  group.add(entranceGate.gateGroup, exitGate.gateGroup);

  // 5. Campus Perimeter Fence (Expanded 268 x 148: x: -134..134, z: -104..44)
  const buildFenceSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    pillars: number,
    skipEnds = false
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const fGroup = new THREE.Group();
    fGroup.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    fGroup.rotation.y = angle;

    const wallBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.75, len),
      mats.creamWall
    );
    wallBase.position.y = 0.375;
    fGroup.add(wallBase);

    const ironFence = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.3, len),
      mats.darkIron
    );
    ironFence.position.y = 1.4;
    fGroup.add(ironFence);

    for (let i = 0; i <= pillars; i++) {
      if (skipEnds && (i === 0 || i === pillars)) continue;
      const t = i / pillars - 0.5;
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 2.25, 0.7),
        mats.creamTrim
      );
      p.position.set(0, 1.125, t * len);
      fGroup.add(p);
    }

    enableShadows(fGroup, true, true);
    group.add(fGroup);
  };

  buildFenceSegment(-134, 44.0, -32.2, 44.0, 14);
  buildFenceSegment(-23.8, 44.0, -7.15, 44.0, 3, true);
  buildFenceSegment(7.15, 44.0, 23.8, 44.0, 3, true);
  buildFenceSegment(32.2, 44.0, 134, 44.0, 14);

  buildFenceSegment(-134, -104, -134, 44.0, 24);
  buildFenceSegment(134, -104, 134, 44.0, 24);
  buildFenceSegment(-134, -104, 134, -104, 40);

  // 6. Prominent Unobstructed 3D Directional Wayfinding Signposts ("ป้ายบอกทาง")
  // Placed at open, elevated intersection corners with zero occlusion from trees, gates, or eaves
  const wayfindingSpots: [number, number, number][] = [
    [-34.0, 32.0, 0.35], // Entrance Front Loop open corner
    [34.0, 32.0, -0.35], // Exit / Christmas Plaza Front Loop open corner
    [-22.5, -32.2, 0.3], // North-West Auditorium / Central Loop open corner
    [22.5, -32.2, -0.3], // North-East Auditorium / Central Loop open corner
    [-46.2, -32.2, 0.4], // Parking Boulevard / Mega Parking & Garage junction
    [84.0, -32.2, -0.4], // East Sports Wing & Agriculture junction
  ];
  wayfindingSpots.forEach(([wx, wz, rotY], idx) => {
    const postGroup = new THREE.Group();
    postGroup.position.set(wx, 0, wz);
    postGroup.rotation.y = rotY;

    // Raised stone plinth pad so signpost stands cleanly above grass
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.24, 0.9),
      mats.stoneBase
    );
    plinth.position.y = 0.12;
    postGroup.add(plinth);

    // Twin vertical steel posts (elevated clear above vehicles/fences/shrubs)
    for (const px of [-1.45, 1.45]) {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.14, 5.2, 8),
        mats.steelPillar
      );
      pole.position.set(px, 2.7, -0.02);
      postGroup.add(pole);
    }

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(4.95, 2.35, 0.18),
      mats.creamTrim
    );
    frame.position.set(0, 4.55, -0.02);
    postGroup.add(frame);

    // Gold/glowing header strip for clear day/night visibility
    const topStrip = new THREE.Mesh(
      new THREE.BoxGeometry(4.95, 0.16, 0.24),
      mats.goldSparkleRoof
    );
    topStrip.position.set(0, 5.76, -0.02);
    postGroup.add(topStrip);

    // Double-sided readable wayfinding face
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(4.65, 2.1, 0.22),
      mats.wayfindingSigns[idx % mats.wayfindingSigns.length]
    );
    board.position.set(0, 4.55, 0.0);
    postGroup.add(board);

    enableShadows(postGroup, true, true);
    group.add(postGroup);
  });

  const updateGates = (delta: number, entranceOpen: boolean, exitOpen: boolean) => {
    const targetEntX = entranceOpen ? entranceGate.openOffsetX : 0;
    const targetExtX = exitOpen ? exitGate.openOffsetX : 0;

    entranceGate.slidingLeaf.position.x = THREE.MathUtils.damp(
      entranceGate.slidingLeaf.position.x,
      targetEntX,
      5.5,
      delta
    );
    exitGate.slidingLeaf.position.x = THREE.MathUtils.damp(
      exitGate.slidingLeaf.position.x,
      targetExtX,
      5.5,
      delta
    );
  };

  return { group, updateGates };
}
