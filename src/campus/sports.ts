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

/** Creates an upright framed signboard mounted cleanly on posts/bracket */
function createUprightSportSign(opts: {
  width: number;
  height: number;
  badgeMat: THREE.Material;
  mats: CampusMaterials;
  postHeight?: number;
}): THREE.Group {
  const { width, height, badgeMat, mats, postHeight = 1.6 } = opts;
  const group = new THREE.Group();

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.16),
    badgeMat
  );
  board.position.y = postHeight + height / 2;
  group.add(board);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.2, height + 0.18, 0.12),
    mats.creamTrim
  );
  frame.position.set(0, postHeight + height / 2, -0.04);
  group.add(frame);

  for (const px of [-width * 0.34, width * 0.34]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, postHeight + 0.2, 6),
      mats.steelPillar
    );
    post.position.set(px, (postHeight + 0.2) / 2, -0.04);
    group.add(post);
  }

  return group;
}

/**
 * Multi-tier low-poly spectator cheering bleachers facing +Z in local space.
 * Grounded at y = 0.
 */
export function createCheeringBleachers(opts: {
  length: number;
  tiers: number;
  mats: CampusMaterials;
  withCanopy?: boolean;
}): THREE.Group {
  const { length, tiers, mats, withCanopy = false } = opts;
  const group = new THREE.Group();

  const stepDepth = 0.95;
  const stepRise = 0.52;
  const totalDepth = tiers * stepDepth + 0.5;
  const frontZ = totalDepth / 2;

  for (let t = 0; t < tiers; t++) {
    const h = (t + 1) * stepRise;
    const zPos = frontZ - (t + 0.5) * stepDepth;

    const riser = new THREE.Mesh(
      new THREE.BoxGeometry(length, h, stepDepth),
      mats.bleacherConcrete
    );
    riser.position.set(0, h / 2, zPos);
    group.add(riser);

    // Colorful stadium seat bench row (alternating school blue & gold)
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(length - 0.5, 0.14, stepDepth * 0.62),
      t % 2 === 0 ? mats.bleacherSeatBlue : mats.bleacherSeatGold
    );
    seat.position.set(0, h + 0.08, zPos);
    group.add(seat);
  }

  // Side & rear safety railings
  const topH = tiers * stepRise;
  const backZ = frontZ - tiers * stepDepth + 0.15;
  const backRail = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.08, 0.08),
    mats.steelPillar
  );
  backRail.position.set(0, topH + 0.78, backZ);
  group.add(backRail);

  const railPosts = Math.max(3, Math.round(length / 5) + 1);
  for (let i = 0; i < railPosts; i++) {
    const rx = -length / 2 + 0.2 + (i / (railPosts - 1)) * (length - 0.4);
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.85, 6),
      mats.steelPillar
    );
    post.position.set(rx, topH + 0.42, backZ);
    group.add(post);
  }

  // Optional shaded stadium canopy over grandstands
  if (withCanopy) {
    const roofY = topH + 2.75;
    for (const px of [-length * 0.44, -length * 0.15, length * 0.15, length * 0.44]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, roofY, 8),
        mats.steelPillar
      );
      col.position.set(px, roofY / 2, backZ - 0.12);
      group.add(col);
    }

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(length + 0.8, 0.22, totalDepth + 1.2),
      mats.blueRoof
    );
    canopy.position.set(0, roofY + 0.12, 0.2);
    canopy.rotation.x = 0.08;
    group.add(canopy);
  }

  return group;
}

/**
 * สนามฟุตบอลเน็กโซรา (Football Field + Running Track + Goal Nets + Cheering Stands + Floodlights)
 */
export function createFootballStadium(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const trackW = 58;
  const trackD = 28;
  const pitchW = 48;
  const pitchD = 22;

  // 1. Terracotta Athletic Track Apron
  const trackBase = new THREE.Mesh(
    new THREE.BoxGeometry(trackW, 0.1, trackD),
    mats.runningTrack
  );
  trackBase.position.y = 0.05;
  group.add(trackBase);

  // Track lane lines
  for (const offset of [0.55, 1.35]) {
    const outerTop = new THREE.Mesh(
      new THREE.BoxGeometry(trackW - offset * 2, 0.02, 0.1),
      mats.whitePaint
    );
    outerTop.position.set(0, 0.11, -trackD / 2 + offset);
    group.add(outerTop);

    const outerBot = outerTop.clone();
    outerBot.position.z = trackD / 2 - offset;
    group.add(outerBot);
  }

  // 2. Two-tone Mowed Turf Pitch (10 stripes)
  const stripeCount = 10;
  const stripeW = pitchW / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(stripeW + 0.02, 0.06, pitchD),
      i % 2 === 0 ? mats.pitchStripeLight : mats.pitchStripeDark
    );
    stripe.position.set(-pitchW / 2 + stripeW * (i + 0.5), 0.11, 0);
    group.add(stripe);
  }

  // 3. Crisp White Pitch Lines
  const lineY = 0.15;
  const lineT = 0.18;
  // Touchlines & Goal lines
  for (const sz of [-pitchD / 2 + 0.25, pitchD / 2 - 0.25]) {
    const touch = new THREE.Mesh(
      new THREE.BoxGeometry(pitchW - 0.5, 0.02, lineT),
      mats.whitePaint
    );
    touch.position.set(0, lineY, sz);
    group.add(touch);
  }
  for (const sx of [-pitchW / 2 + 0.25, pitchW / 2 - 0.25]) {
    const end = new THREE.Mesh(
      new THREE.BoxGeometry(lineT, 0.02, pitchD - 0.5),
      mats.whitePaint
    );
    end.position.set(sx, lineY, 0);
    group.add(end);
  }
  // Halfway line & Center circle
  const midLine = new THREE.Mesh(
    new THREE.BoxGeometry(lineT, 0.02, pitchD - 0.5),
    mats.whitePaint
  );
  midLine.position.set(0, lineY, 0);
  group.add(midLine);

  const centerRing = new THREE.Mesh(
    new THREE.RingGeometry(3.4, 3.6, 28),
    mats.whitePaint
  );
  centerRing.rotation.x = -Math.PI / 2;
  centerRing.position.set(0, lineY + 0.01, 0);
  group.add(centerRing);

  // Penalty Boxes (Left & Right)
  for (const dir of [-1, 1]) {
    const boxEdgeX = dir * (pitchW / 2 - 6.8);
    const frontEdge = new THREE.Mesh(
      new THREE.BoxGeometry(lineT, 0.02, 12.4),
      mats.whitePaint
    );
    frontEdge.position.set(boxEdgeX, lineY, 0);
    group.add(frontEdge);

    for (const bz of [-6.2, 6.2]) {
      const sideEdge = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.02, lineT),
        mats.whitePaint
      );
      sideEdge.position.set(dir * (pitchW / 2 - 3.65), lineY, bz);
      group.add(sideEdge);
    }

    // 4. 3D Football Goals with Nets
    const goalX = dir * (pitchW / 2 - 0.25);
    const goalW = 5.4;
    const goalH = 2.15;
    const goalD = 1.45;
    const goalGroup = new THREE.Group();
    goalGroup.position.set(goalX, 0.14, 0);
    if (dir === -1) goalGroup.rotation.y = Math.PI;

    for (const gz of [-goalW / 2, goalW / 2]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, goalH, 8),
        mats.whitePaint
      );
      post.position.set(0, goalH / 2, gz);
      goalGroup.add(post);

      const backSupport = new THREE.Mesh(
        new THREE.BoxGeometry(goalD, 0.08, 0.08),
        mats.whitePaint
      );
      backSupport.position.set(goalD / 2, goalH, gz);
      goalGroup.add(backSupport);

      const backPost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, goalH, 6),
        mats.whitePaint
      );
      backPost.position.set(goalD, goalH / 2, gz);
      goalGroup.add(backPost);
    }
    const crossbar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, goalW + 0.16, 8),
      mats.whitePaint
    );
    crossbar.rotation.x = Math.PI / 2;
    crossbar.position.set(0, goalH, 0);
    goalGroup.add(crossbar);

    // Translucent goal net
    const backNet = new THREE.Mesh(
      new THREE.PlaneGeometry(goalW, goalH),
      mats.sportNetWhite
    );
    backNet.rotation.y = Math.PI / 2;
    backNet.position.set(goalD, goalH / 2, 0);
    goalGroup.add(backNet);

    const topNet = new THREE.Mesh(
      new THREE.PlaneGeometry(goalD, goalW),
      mats.sportNetWhite
    );
    topNet.rotation.x = Math.PI / 2;
    topNet.position.set(goalD / 2, goalH, 0);
    goalGroup.add(topNet);

    group.add(goalGroup);
  }

  // 5. Cheering Bleachers Around the Football Stadium
  // North Grandstand with blue roof canopy (z = -16.2, facing +Z)
  const northStand = createCheeringBleachers({
    length: 38,
    tiers: 3,
    mats,
    withCanopy: true,
  });
  northStand.position.set(0, 0, -16.0);
  group.add(northStand);

  // Upright Football Stadium Sign centered atop the North Grandstand
  const sign = createUprightSportSign({
    width: 9.2,
    height: 1.4,
    badgeMat: mats.footballBadge,
    mats,
    postHeight: 0.45,
  });
  sign.position.set(0, 4.45, -14.8);
  group.add(sign);

  // West & East End Cheering Stands
  const westStand = createCheeringBleachers({ length: 18, tiers: 3, mats });
  westStand.rotation.y = Math.PI / 2;
  westStand.position.set(-31.2, 0, 0);
  group.add(westStand);

  const eastStand = createCheeringBleachers({ length: 18, tiers: 3, mats });
  eastStand.rotation.y = -Math.PI / 2;
  eastStand.position.set(31.2, 0, 0);
  group.add(eastStand);

  // South Corner Cheering Stands (flanking cleanly behind the Auditorium)
  for (const sx of [-21, 21]) {
    const cornerStand = createCheeringBleachers({ length: 13, tiers: 2, mats });
    cornerStand.rotation.y = Math.PI;
    cornerStand.position.set(sx, 0, 15.6);
    group.add(cornerStand);
  }

  // 6. 4 Corner Stadium Floodlight Towers
  for (const fx of [-29.5, 29.5]) {
    for (const fz of [-14.2, 14.2]) {
      const tower = new THREE.Group();
      tower.position.set(fx, 0, fz);

      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.28, 12.5, 8),
        mats.steelPillar
      );
      mast.position.y = 6.25;
      tower.add(mast);

      const headRack = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.9, 0.4),
        mats.darkIron
      );
      headRack.position.y = 12.5;
      headRack.lookAt(0, 2, 0);
      tower.add(headRack);

      const glowPanel = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.65, 0.14),
        mats.stadiumFloodBulb
      );
      glowPanel.position.set(0, 0, 0.2);
      headRack.add(glowPanel);

      group.add(tower);
    }
  }

  enableShadows(group, true, true);
  tagInteractive(group, 'football_field');
  return group;
}

/**
 * สนามบาสเกตบอล (Basketball Court + Hoops + Surrounding Cheering Bleachers)
 */
export function createBasketballCourt(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const apronW = 24;
  const apronD = 14;
  const courtW = 21;
  const courtD = 11.5;

  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(apronW, 0.1, apronD),
    mats.courtBlue
  );
  apron.position.y = 0.05;
  group.add(apron);

  const playSurface = new THREE.Mesh(
    new THREE.BoxGeometry(courtW, 0.04, courtD),
    mats.courtOrange
  );
  playSurface.position.y = 0.11;
  group.add(playSurface);

  // Court Markings
  const lY = 0.14;
  for (const sz of [-courtD / 2 + 0.2, courtD / 2 - 0.2]) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(courtW - 0.4, 0.02, 0.14),
      mats.whitePaint
    );
    line.position.set(0, lY, sz);
    group.add(line);
  }
  for (const sx of [-courtW / 2 + 0.2, courtW / 2 - 0.2]) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.02, courtD - 0.4),
      mats.whitePaint
    );
    line.position.set(sx, lY, 0);
    group.add(line);
  }
  const midLine = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.02, courtD - 0.4),
    mats.whitePaint
  );
  midLine.position.set(0, lY, 0);
  group.add(midLine);

  const centerRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 1.64, 24),
    mats.whitePaint
  );
  centerRing.rotation.x = -Math.PI / 2;
  centerRing.position.set(0, lY + 0.01, 0);
  group.add(centerRing);

  // Key Areas & Basketball Hoop Stanchions on West & East ends
  for (const dir of [-1, 1]) {
    const keyPad = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.02, 3.6),
      mats.courtBlue
    );
    keyPad.position.set(dir * (courtW / 2 - 2.1), lY - 0.005, 0);
    group.add(keyPad);

    const hoop = new THREE.Group();
    hoop.position.set(dir * (courtW / 2 + 0.55), 0.1, 0);
    if (dir === 1) hoop.rotation.y = Math.PI;

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.15, 3.55, 8),
      mats.darkIron
    );
    pole.position.set(0, 1.78, 0);
    hoop.add(pole);

    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.14, 0.14),
      mats.darkIron
    );
    arm.position.set(0.55, 3.4, 0);
    hoop.add(arm);

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 1.15, 1.85),
      mats.whitePaint
    );
    board.position.set(1.12, 3.45, 0);
    hoop.add(board);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.04, 6, 14),
      mats.courtOrange
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(1.45, 3.05, 0);
    hoop.add(rim);

    const net = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.16, 0.42, 10, 1, true),
      mats.sportNetWhite
    );
    net.position.set(1.45, 2.82, 0);
    hoop.add(net);

    group.add(hoop);
  }

  // Cheering Bleachers along North & South sides
  const northStand = createCheeringBleachers({ length: 18, tiers: 2, mats });
  northStand.position.set(0, 0, -8.3);
  group.add(northStand);

  const southStand = createCheeringBleachers({ length: 18, tiers: 2, mats });
  southStand.rotation.y = Math.PI;
  southStand.position.set(0, 0, 8.3);
  group.add(southStand);

  // Upright Signboard at North stand crest facing +Z
  const sign = createUprightSportSign({
    width: 5.6,
    height: 1.05,
    badgeMat: mats.basketballBadge,
    mats,
    postHeight: 1.15,
  });
  sign.position.set(0, 1.15, -9.2);
  group.add(sign);

  enableShadows(group, true, true);
  tagInteractive(group, 'basketball_court');
  return group;
}

/**
 * สนามวอลเลย์บอล (Volleyball Court + Net + Referee Stand + Cheering Bleachers)
 */
export function createVolleyballCourt(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const apronW = 21;
  const apronD = 12;
  const courtW = 17.5;
  const courtD = 9.0;

  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(apronW, 0.1, apronD),
    mats.courtBlue
  );
  apron.position.y = 0.05;
  group.add(apron);

  const surface = new THREE.Mesh(
    new THREE.BoxGeometry(courtW, 0.04, courtD),
    mats.courtOrange
  );
  surface.position.y = 0.11;
  group.add(surface);

  const lY = 0.14;
  for (const sz of [-courtD / 2 + 0.15, courtD / 2 - 0.15]) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(courtW - 0.3, 0.02, 0.12),
      mats.whitePaint
    );
    line.position.set(0, lY, sz);
    group.add(line);
  }
  for (const sx of [-courtW / 2 + 0.15, -2.8, 0, 2.8, courtW / 2 - 0.15]) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.02, courtD - 0.3),
      mats.whitePaint
    );
    line.position.set(sx, lY, 0);
    group.add(line);
  }

  // Volleyball Net Posts & Center Net
  for (const nz of [-courtD / 2 - 0.5, courtD / 2 + 0.5]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 2.65, 8),
      mats.steelPillar
    );
    post.position.set(0, 1.35, nz);
    group.add(post);
  }
  const netMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(courtD + 0.6, 1.0),
    mats.sportNetWhite
  );
  netMesh.rotation.y = Math.PI / 2;
  netMesh.position.set(0, 2.05, 0);
  group.add(netMesh);

  const topTape = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.1, courtD + 0.6),
    mats.whitePaint
  );
  topTape.position.set(0, 2.55, 0);
  group.add(topTape);

  // Cheering Bleachers along North & South sides
  const northStand = createCheeringBleachers({ length: 16, tiers: 2, mats });
  northStand.position.set(0, 0, -7.2);
  group.add(northStand);

  const southStand = createCheeringBleachers({ length: 16, tiers: 2, mats });
  southStand.rotation.y = Math.PI;
  southStand.position.set(0, 0, 7.2);
  group.add(southStand);

  const sign = createUprightSportSign({
    width: 5.6,
    height: 1.05,
    badgeMat: mats.volleyballBadge,
    mats,
    postHeight: 1.15,
  });
  sign.position.set(0, 1.15, -8.1);
  group.add(sign);

  enableShadows(group, true, true);
  tagInteractive(group, 'volleyball_court');
  return group;
}

/**
 * สนามตะกร้อ (Sepak Takraw Court + Service Circles + Net + Cheering Bleachers)
 */
export function createTakrawCourt(mats: CampusMaterials): THREE.Group {
  const group = new THREE.Group();

  const apronW = 18;
  const apronD = 10.2;
  const courtW = 14.2;
  const courtD = 6.8;

  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(apronW, 0.1, apronD),
    mats.courtGreen
  );
  apron.position.y = 0.05;
  group.add(apron);

  const inner = new THREE.Mesh(
    new THREE.BoxGeometry(courtW, 0.04, courtD),
    mats.pitchStripeLight
  );
  inner.position.y = 0.11;
  group.add(inner);

  const lY = 0.14;
  for (const sz of [-courtD / 2 + 0.15, courtD / 2 - 0.15]) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(courtW - 0.3, 0.02, 0.1),
      mats.whitePaint
    );
    line.position.set(0, lY, sz);
    group.add(line);
  }
  for (const sx of [-courtW / 2 + 0.15, 0, courtW / 2 - 0.15]) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.02, courtD - 0.3),
      mats.whitePaint
    );
    line.position.set(sx, lY, 0);
    group.add(line);
  }
  // Service circles
  for (const sx of [-4.1, 4.1]) {
    const circle = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.76, 16),
      mats.whitePaint
    );
    circle.rotation.x = -Math.PI / 2;
    circle.position.set(sx, lY + 0.01, 0);
    group.add(circle);
  }

  // Takraw Net Posts & Net (1.52m)
  for (const nz of [-courtD / 2 - 0.4, courtD / 2 + 0.4]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 1.75, 8),
      mats.steelPillar
    );
    post.position.set(0, 0.9, nz);
    group.add(post);
  }
  const netMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(courtD + 0.4, 0.72),
    mats.sportNetWhite
  );
  netMesh.rotation.y = Math.PI / 2;
  netMesh.position.set(0, 1.38, 0);
  group.add(netMesh);

  // Cheering Bleachers along South & North sides
  const northStand = createCheeringBleachers({ length: 14, tiers: 2, mats });
  northStand.position.set(0, 0, -6.3);
  group.add(northStand);

  const southStand = createCheeringBleachers({ length: 14, tiers: 2, mats });
  southStand.rotation.y = Math.PI;
  southStand.position.set(0, 0, 6.3);
  group.add(southStand);

  const sign = createUprightSportSign({
    width: 5.2,
    height: 1.05,
    badgeMat: mats.takrawBadge,
    mats,
    postHeight: 1.15,
  });
  sign.position.set(0, 1.15, -7.2);
  group.add(sign);

  enableShadows(group, true, true);
  tagInteractive(group, 'takraw_court');
  return group;
}
