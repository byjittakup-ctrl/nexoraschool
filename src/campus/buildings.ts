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
 * โรงอาหารเน็กโซรา (Nexora Canteen)
 * Open-air pavilion with silver vaulted roof, wooden dining tables, and warm pendant lamps.
 */
export function createCanteen(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const W = 18;
  const D = 14;
  const eaveH = 4.6;

  // 1. Raised Tiled Floor Platform
  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(W + 1.2, 0.45, D + 1.2),
    mats.stoneBase
  );
  platform.position.y = 0.225;
  group.add(platform);

  const floorTop = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.6, 0.12, D + 0.6),
    mats.paver
  );
  floorTop.position.y = 0.51;
  group.add(floorTop);

  // 2. White Steel Support Columns around perimeter
  const colXs = [-W / 2 + 0.4, -W / 4, 0, W / 4, W / 2 - 0.4];
  const colZs = [-D / 2 + 0.4, 0, D / 2 - 0.4];
  for (const cx of colXs) {
    for (const cz of colZs) {
      if (cx === 0 && cz === 0) continue; // Keep center dining floor open
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, eaveH, 8),
        mats.steelPillar
      );
      col.position.set(cx, 0.55 + eaveH / 2, cz);
      group.add(col);
    }
  }

  // 3. Back Food Counter Stalls (-Z side)
  const counterBase = new THREE.Mesh(
    new THREE.BoxGeometry(W - 2.4, 1.1, 1.5),
    mats.creamWall
  );
  counterBase.position.set(0, 0.55 + 0.55, -D / 2 + 1.4);
  group.add(counterBase);

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(W - 2.2, 0.14, 1.7),
    mats.silverRoof
  );
  counterTop.position.set(0, 0.55 + 1.15, -D / 2 + 1.4);
  group.add(counterTop);

  // 4. Rows of Cute Low-Poly Wooden Dining Tables & Benches
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const tx = -5.0 + col * 5.0;
      const tz = -1.8 + row * 3.4;

      const table = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.14, 1.25),
        mats.warmWood
      );
      table.position.set(tx, 0.55 + 0.78, tz);
      group.add(table);

      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.72, 0.7),
        mats.darkIron
      );
      leg.position.set(tx, 0.55 + 0.36, tz);
      group.add(leg);

      for (const bSide of [-0.95, 0.95]) {
        const bench = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 0.12, 0.42),
          mats.warmWood
        );
        bench.position.set(tx, 0.55 + 0.46, tz + bSide);
        group.add(bench);
      }
    }
  }

  // 5. Vaulted Curved Metallic Silver Roof (solid thick extruded arch)
  const roofHalfW = W / 2 + 0.9;
  const roofLength = D + 2.0;
  const archRise = 2.85;
  const roofThickness = 0.42;
  const baseEaveY = 0.55 + eaveH;

  const archShape = new THREE.Shape();
  const segments = 16;
  // Top curve from left eave to right eave
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = -roofHalfW + t * (roofHalfW * 2);
    const normX = (t - 0.5) * 2; // -1..1
    const y = baseEaveY + roofThickness + archRise * (1 - normX * normX);
    if (i === 0) archShape.moveTo(x, y);
    else archShape.lineTo(x, y);
  }
  // Bottom curve back from right eave to left eave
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
    curveSegments: 16,
  });
  vaultedRoofGeo.translate(0, 0, -roofLength / 2);

  const roofArch = new THREE.Mesh(vaultedRoofGeo, mats.silverRoof);
  group.add(roofArch);

  // Decorative corrugated silver ribs & white steel front/back arch fascia
  for (let r = -2; r <= 2; r++) {
    const rz = r * (roofLength * 0.22);
    for (let i = 0; i < segments; i += 2) {
      const t = (i + 0.5) / segments;
      const x = -roofHalfW + t * (roofHalfW * 2);
      const normX = (t - 0.5) * 2;
      const y = baseEaveY + roofThickness + archRise * (1 - normX * normX);
      const slope = (-2 * archRise * normX) / roofHalfW;

      const rib = new THREE.Mesh(
        new THREE.BoxGeometry((roofHalfW * 2) / segments + 0.15, 0.14, 0.26),
        r === -2 || r === 2 ? mats.creamTrim : mats.steelPillar
      );
      rib.position.set(x, y + 0.05, rz);
      rib.rotation.z = Math.atan(slope);
      group.add(rib);
    }
  }

  // Outer fascia eave beams & front/back truss chords
  for (const side of [-1, 1]) {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.38, roofLength),
      mats.steelPillar
    );
    beam.position.set(side * (W / 2 + 0.3), baseEaveY + 0.1, 0);
    group.add(beam);
  }
  for (const endZ of [-D / 2 + 0.4, D / 2 - 0.4]) {
    const tieBeam = new THREE.Mesh(
      new THREE.BoxGeometry(W, 0.26, 0.26),
      mats.steelPillar
    );
    tieBeam.position.set(0, baseEaveY + 0.12, endZ);
    group.add(tieBeam);
  }

  // 6. Hanging Warm Pendant Lamps inside canteen (glow at night!)
  for (const lx of [-4.5, 0, 4.5]) {
    for (const lz of [-2.2, 2.2]) {
      const normX = lx / roofHalfW;
      const ceilingY = baseEaveY + archRise * (1 - normX * normX);
      const cordLen = Math.max(0.6, ceilingY - (baseEaveY - 0.45));

      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, cordLen, 6),
        mats.darkIron
      );
      cord.position.set(lx, ceilingY - cordLen / 2, lz);
      group.add(cord);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 8, 8),
        mats.canteenLampBulb
      );
      bulb.position.set(lx, ceilingY - cordLen - 0.12, lz);
      group.add(bulb);
    }
  }

  // 7. Upright Canteen Sign mounted cleanly under the front silver roof arch
  const badgeMount = createUprightSignMount({
    width: 7.4,
    height: 1.25,
    depth: 0.22,
    badgeMat: mats.canteenBadge,
    frameMat: mats.creamTrim,
    strutHeight: 0.35,
  });
  badgeMount.position.set(0, baseEaveY + 1.45, roofLength / 2 + 0.14);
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
    new THREE.BoxGeometry(12.5, 0.1, 12.6),
    mats.asphaltDrive
  );
  apron.position.set(0, 0.05, D / 2 + 6.3);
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

  // 6. Parked Low-Poly Cars inside the Garage
  const carColors = [0xf8fafc, 0x3b82f6, 0xfbbf24, 0xef4444];
  const baySpacing = (W - 1.4) / 5;
  [0, 1, 3, 4].forEach((bayIdx, idx) => {
    const cx = -W / 2 + 0.7 + (bayIdx + 0.5) * baySpacing;
    const car = new THREE.Group();
    car.position.set(cx, 0.12, -1.0);

    const bMat = new THREE.MeshStandardMaterial({
      color: carColors[idx % carColors.length],
      roughness: 0.35,
      metalness: 0.25,
      flatShading: true,
    });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.7, 3.3), bMat);
    chassis.position.y = 0.55;
    car.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 1.85), bMat);
    cabin.position.set(0, 1.15, -0.2);
    car.add(cabin);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(1.46, 0.42, 1.92),
      mats.windowGlass
    );
    glass.position.set(0, 1.13, -0.2);
    car.add(glass);

    const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.22, 8);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const wx of [-0.8, 0.8]) {
      for (const wz of [-1.0, 1.0]) {
        const w = new THREE.Mesh(wheelGeo, mats.darkIron);
        w.position.set(wx, 0.3, wz);
        car.add(w);
      }
    }
    group.add(car);
  });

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
 * เสาธงชาติ & สนามหญ้า (Central Flagpole & Main Lawn)
 * Returns group + flagMesh (whose vertices animate smoothly like wind waving)
 */
export function createCentralPlaza(mats: CampusMaterials): {
  group: THREE.Group;
  flagMesh: THREE.Mesh;
} {
  const group = new THREE.Group();

  // 1. Main Lawn (32 x 36) framed cleanly by paved walkways & wide internal campus road
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(32, 0.12, 36), mats.lawn);
  lawn.position.y = 0.06;
  lawn.receiveShadow = true;
  group.add(lawn);

  // Paved walkway frame around lawn
  const walkThickness = 2.6;
  const walkY = 0.04;
  const northWalk = new THREE.Mesh(
    new THREE.BoxGeometry(37.2, 0.08, walkThickness),
    mats.paver
  );
  northWalk.position.set(0, walkY, -19.3);
  group.add(northWalk);

  const southWalk = new THREE.Mesh(
    new THREE.BoxGeometry(37.2, 0.08, walkThickness),
    mats.paver
  );
  southWalk.position.set(0, walkY, 19.3);
  group.add(southWalk);

  for (const side of [-1, 1]) {
    const sideWalk = new THREE.Mesh(
      new THREE.BoxGeometry(walkThickness, 0.08, 36),
      mats.paver
    );
    sideWalk.position.set(side * 17.3, walkY, 0);
    group.add(sideWalk);
  }

  // 2. Raised Student Assembly Stage & Flagpole Pedestal ("แท่นเสาธงชาติ & ที่เข้าแถวนักเรียน")
  const plinthGroup = new THREE.Group();
  plinthGroup.position.set(0, 0.12, -1.5);

  const stagePad = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.36, 5.2),
    mats.paver
  );
  stagePad.position.y = 0.18;
  plinthGroup.add(stagePad);

  const stageDeck = new THREE.Mesh(
    new THREE.BoxGeometry(9.0, 0.45, 4.0),
    mats.stoneBase
  );
  stageDeck.position.set(0, 0.58, -0.2);
  plinthGroup.add(stageDeck);

  // Front assembly stage steps facing +Z toward the student lawn
  const stageSteps = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.22, 0.8),
    mats.creamTrim
  );
  stageSteps.position.set(0, 0.46, 2.0);
  plinthGroup.add(stageSteps);

  // Circular flagpole base in the center-back of the raised stage
  const step1 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 2.0, 0.38, 16),
    mats.creamTrim
  );
  step1.position.set(0, 0.98, -0.5);
  plinthGroup.add(step1);

  // Teacher announcement lectern podium at front of stage
  const lectern = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 1.05, 0.6),
    mats.warmWood
  );
  lectern.position.set(0, 1.32, 1.25);
  plinthGroup.add(lectern);

  // Colorful low-poly flower borders flanking the assembly stage
  const flowerColors = [0xf43f5e, 0xfbbf24, 0xec4899, 0xf97316];
  const flowerGeo = new THREE.DodecahedronGeometry(0.28, 0);
  for (let i = 0; i < 10; i++) {
    const fMat = new THREE.MeshStandardMaterial({
      color: flowerColors[i % flowerColors.length],
      roughness: 0.7,
      flatShading: true,
    });
    const fx = (i < 5 ? -4.85 : 4.85);
    const fz = -1.8 + (i % 5) * 0.95;
    const bush = new THREE.Mesh(flowerGeo, fMat);
    bush.position.set(fx, 0.5, fz);
    plinthGroup.add(bush);
  }

  // 3. Tall White Flagpole
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.24, 15.5, 12),
    mats.whitePaint
  );
  pole.position.set(0, 1.15 + 7.75, -0.5);
  plinthGroup.add(pole);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 10),
    mats.goldSparkleRoof
  );
  finial.position.set(0, 16.8, -0.5);
  plinthGroup.add(finial);

  // 4. Waving Thai Flag (subdivided plane pivoted at left edge)
  const flagGeo = new THREE.PlaneGeometry(4.2, 2.8, 16, 8);
  flagGeo.translate(2.1, 0, 0); // Pivot at x = 0 (attached to pole)
  const flagMesh = new THREE.Mesh(flagGeo, mats.thaiFlag);
  flagMesh.position.set(0.12, 15.05, -0.5);
  flagMesh.castShadow = true;
  plinthGroup.add(flagMesh);

  // 5. Paved Morning Assembly Apron + Student Alignment Line Markers on Lawn (in front of stage)
  const assemblyApron = new THREE.Mesh(
    new THREE.BoxGeometry(20.0, 0.05, 8.8),
    mats.paver
  );
  assemblyApron.position.set(0, 0.03, 6.2);
  plinthGroup.add(assemblyApron);

  // Crisp student assembly column lines (6 classroom lines)
  for (let col = 0; col < 6; col++) {
    const lx = -7.5 + col * 3.0;
    const lineStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.02, 7.2),
      mats.whitePaint
    );
    lineStrip.position.set(lx, 0.06, 6.2);
    plinthGroup.add(lineStrip);
  }

  enableShadows(plinthGroup, true, true);
  tagInteractive(plinthGroup, 'flagpole');
  group.add(plinthGroup);

  return { group, flagMesh };
}

/**
 * Front West Side: Main Road, Perimeter Fence, School Monument Sign, Entrance & Exit Gates, Driveways & Parking
 */
export function createFrontAndPerimeter(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  // 1. Main Road running along West/Front (z = +53.5), widened for expanded campus
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(360, 0.14, 14.5),
    mats.roadSurface
  );
  road.position.set(12, 0.05, 53.5);
  road.receiveShadow = true;
  group.add(road);

  // Sidewalk curb along school front
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(360, 0.18, 4.6),
    mats.paver
  );
  sidewalk.position.set(12, 0.09, 44.5);
  sidewalk.receiveShadow = true;
  group.add(sidewalk);

  // Zebra Crosswalk: South/West side BEFORE Entrance Gate (x = -33)
  for (let i = -4; i <= 4; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.04, 11.0),
      mats.whitePaint
    );
    stripe.position.set(-33 + i * 1.75, 0.14, 53.5);
    group.add(stripe);
  }

  // 2. Spacious Internal Campus Entrance & Exit Loop Road covering front of EVERY building & Sports Complex
  // Entrance Gate (-20) & Exit Gate (+20) driveways
  const entranceDrive = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.1, 16),
    mats.asphaltDrive
  );
  entranceDrive.position.set(-20, 0.05, 42.0);
  entranceDrive.receiveShadow = true;
  group.add(entranceDrive);

  const exitDrive = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.1, 16),
    mats.asphaltDrive
  );
  exitDrive.position.set(20, 0.05, 42.0);
  exitDrive.receiveShadow = true;
  group.add(exitDrive);

  // Front Internal Connector Road (z = 34.5) connecting Parking, Entrance/Exit Gates, Left/Right Roads, and Sports Wing
  const frontLoopRoad = new THREE.Mesh(
    new THREE.BoxGeometry(116.5, 0.08, 5.2),
    mats.asphaltDrive
  );
  frontLoopRoad.position.set(-0.25, 0.04, 34.5);
  frontLoopRoad.receiveShadow = true;
  group.add(frontLoopRoad);

  // Left Internal Road (x = -25.0) running cleanly in front of NX1, NX2, NX3
  const leftCampusRoad = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.08, 61.7),
    mats.asphaltDrive
  );
  leftCampusRoad.position.set(-25.0, 0.04, 6.25);
  leftCampusRoad.receiveShadow = true;
  group.add(leftCampusRoad);

  // Back Internal Road (z = -22.0) running cleanly in front of Auditorium & Garage and extending to East Sports Road
  const backCampusRoad = new THREE.Mesh(
    new THREE.BoxGeometry(85.6, 0.08, 5.2),
    mats.asphaltDrive
  );
  backCampusRoad.position.set(15.2, 0.04, -22.0);
  backCampusRoad.receiveShadow = true;
  group.add(backCampusRoad);

  // Paved forecourt plaza connecting Auditorium steps (z = -29) cleanly to Back Internal Road (z = -24.6)
  const auditoriumForecourt = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 0.06, 5.2),
    mats.paver
  );
  auditoriumForecourt.position.set(0, 0.03, -27.0);
  auditoriumForecourt.receiveShadow = true;
  group.add(auditoriumForecourt);

  // Right Internal Road (x = +25.0) running cleanly in front of Canteen & Agriculture plots down to Exit Gate
  const rightCampusRoad = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.08, 61.7),
    mats.asphaltDrive
  );
  rightCampusRoad.position.set(25.0, 0.04, 6.25);
  rightCampusRoad.receiveShadow = true;
  group.add(rightCampusRoad);

  // East Sports Wing Access Road (x = +55.5) running alongside Canteen/Agriculture to Sports Courts & Football Stadium
  const eastSportsRoad = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.08, 92.0),
    mats.asphaltDrive
  );
  eastSportsRoad.position.set(55.5, 0.04, -9.0);
  eastSportsRoad.receiveShadow = true;
  group.add(eastSportsRoad);

  // Paved Stadium Promenade connecting Football Stadium (z = -52.5) between Left Road (-25) & East Sports Road (+55.5)
  const stadiumWalkway = new THREE.Mesh(
    new THREE.BoxGeometry(85.0, 0.06, 3.6),
    mats.paver
  );
  stadiumWalkway.position.set(15.2, 0.03, -52.2);
  stadiumWalkway.receiveShadow = true;
  group.add(stadiumWalkway);

  // Rear connector behind NX3 to Left Parking Lot
  const rearParkingConnector = new THREE.Mesh(
    new THREE.BoxGeometry(31.0, 0.08, 4.6),
    mats.asphaltDrive
  );
  rearParkingConnector.position.set(-40.5, 0.04, -31.0);
  rearParkingConnector.receiveShadow = true;
  group.add(rearParkingConnector);

  // Internal campus parking lot behind NX1-NX3 (x = -54.0)
  const leftParking = new THREE.Mesh(
    new THREE.BoxGeometry(11.0, 0.08, 68.0),
    mats.asphaltDrive
  );
  leftParking.position.set(-54.0, 0.04, 1.5);
  leftParking.receiveShadow = true;
  group.add(leftParking);

  // White dashed centerlines along internal campus loop roads
  for (let z = -19; z <= 31; z += 4.4) {
    for (const rx of [-25.0, 25.0, 55.5]) {
      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.02, 2.1),
        mats.whitePaint
      );
      dash.position.set(rx, 0.09, z);
      group.add(dash);
    }
  }
  for (let x = -22; x <= 52; x += 4.4) {
    for (const rz of [-22.0, 34.5]) {
      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.02, 0.18),
        mats.whitePaint
      );
      dash.position.set(x, 0.09, rz);
      group.add(dash);
    }
  }

  // White parking stall lines on left parking lot
  for (let z = -26; z <= 26; z += 4.4) {
    const stallLine = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.02, 0.18),
      mats.whitePaint
    );
    stallLine.position.set(-56.2, 0.09, z);
    group.add(stallLine);
  }

  // 3. Central Monument School Sign ("โรงเรียนสาธิตเน็กโซรา") at (0, 0, 44.0)
  const signGroup = new THREE.Group();
  signGroup.position.set(0, 0, 44.0);

  const flowerBed = new THREE.Mesh(
    new THREE.BoxGeometry(15.5, 0.45, 2.5),
    mats.stoneBase
  );
  flowerBed.position.set(0, 0.225, 0.85);
  signGroup.add(flowerBed);

  const monumentWall = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 3.6, 1.0),
    mats.creamWall
  );
  monumentWall.position.set(0, 2.0, 0);
  signGroup.add(monumentWall);

  const monumentCap = new THREE.Mesh(
    new THREE.BoxGeometry(13.2, 0.45, 1.3),
    mats.creamTrim
  );
  monumentCap.position.set(0, 3.95, 0);
  signGroup.add(monumentCap);

  // Decorative curved crown on top of monument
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

  // Night uplight bars at base of sign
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

  // 4. Entrance Gate (-20, 0, 44.0) & Exit Gate (+20, 0, 44.0)
  const buildGate = (
    x: number,
    signMat: THREE.Material,
    locId: LocationId
  ) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 44.0);

    // Two cream pillars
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

    // Overhead Archway Sign Beam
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

    // Sliding iron gate leaves (partially open)
    for (const side of [-1, 1]) {
      const gateLeaf = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 1.9, 0.14),
        mats.darkIron
      );
      gateLeaf.position.set(side * 2.2, 1.05, 0);
      g.add(gateLeaf);
    }

    // Cute small security booth next to gate
    const booth = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 2.4, 1.8),
      mats.creamWall
    );
    booth.position.set(x < 0 ? -5.2 : 5.2, 1.2, -1.8);
    g.add(booth);

    const boothRoof = new THREE.Mesh(
      new THREE.ConeGeometry(1.6, 0.9, 4),
      mats.blueRoof
    );
    boothRoof.rotation.y = Math.PI / 4;
    boothRoof.position.set(x < 0 ? -5.2 : 5.2, 2.85, -1.8);
    g.add(boothRoof);

    enableShadows(g, true, true);
    tagInteractive(g, locId);
    return g;
  };

  group.add(buildGate(-20, mats.entranceSignFace, 'entrance_gate'));
  group.add(buildGate(20, mats.exitSignFace, 'exit_gate'));

  // 5. Perimeter Fence (Cream pillars + Dark iron bars) wrapping expanded 132x100 campus
  const buildFenceSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    pillars: number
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

  // Front-left & Front-right fence segments spanning expanded 180 x 138 campus (-78..102, -94..44)
  buildFenceSegment(-78, 44.0, -24.2, 44.0, 9);
  buildFenceSegment(-15.8, 44.0, -7.8, 44.0, 2);
  buildFenceSegment(7.8, 44.0, 15.8, 44.0, 2);
  buildFenceSegment(24.2, 44.0, 102, 44.0, 12);

  // Left, Right, and Back campus perimeter fences
  buildFenceSegment(-78, -94, -78, 44.0, 24);
  buildFenceSegment(102, -94, 102, 44.0, 24);
  buildFenceSegment(-78, -94, 102, -94, 30);

  return group;
}
