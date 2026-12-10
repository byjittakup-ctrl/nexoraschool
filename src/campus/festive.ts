import * as THREE from 'three';
import { CampusMaterials } from './materials';
import { LocationId } from './types';

export interface CampusFestive {
  group: THREE.Group;
  setEnabled: (enabled: boolean) => void;
  triggerFireworkSalvo: () => void;
  update: (elapsed: number, delta: number, nightFactor: number) => void;
  dispose: () => void;
}

function createFestiveBannerTexture(
  topText: string,
  bottomText: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Deep cyber midnight gradient
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#09142F');
  grad.addColorStop(0.5, '#132454');
  grad.addColorStop(1, '#09142F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle digital pixel grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Glowing digital double frame
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

  // Top text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFE074';
  ctx.font = '700 54px "Prompt", "Sarabun", sans-serif';
  ctx.fillText(topText, canvas.width / 2, 92);

  // Bottom text
  ctx.fillStyle = '#7DD3FC';
  ctx.font = '700 44px "Prompt", "Sarabun", sans-serif';
  ctx.fillText(bottomText, canvas.width / 2, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function tagInteractive(obj: THREE.Object3D, locationId: LocationId) {
  obj.userData.locationId = locationId;
  obj.traverse((child) => {
    child.userData.locationId = locationId;
  });
}

interface FireworkRocket {
  points: THREE.Points;
  material: THREE.PointsMaterial;
  velocities: Float32Array;
  origin: THREE.Vector3;
  age: number;
  maxAge: number;
  active: boolean;
  cooldown: number;
}

export function createCampusFestive(
  mats: CampusMaterials,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): CampusFestive {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Shared Digital Festive Materials
  const cyberGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      roughness: 0.22,
      metalness: 0.78,
      emissive: new THREE.Color(0xffb300),
      emissiveIntensity: 0.35,
      flatShading: true,
    })
  );

  const cyberCyanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.2,
      metalness: 0.55,
      emissive: new THREE.Color(0x0ea5e9),
      emissiveIntensity: 0.55,
      flatShading: true,
    })
  );

  const festiveRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.28,
      metalness: 0.35,
      emissive: new THREE.Color(0xdc2626),
      emissiveIntensity: 0.35,
      flatShading: true,
    })
  );

  const festiveGreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      roughness: 0.72,
      metalness: 0.05,
      flatShading: true,
    })
  );

  const festiveEmeraldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.25,
      metalness: 0.4,
      emissive: new THREE.Color(0x059669),
      emissiveIntensity: 0.45,
      flatShading: true,
    })
  );

  const archFrameMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.28,
      metalness: 0.72,
    })
  );

  const starTopperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff176,
      roughness: 0.15,
      metalness: 0.7,
      emissive: new THREE.Color(0xffca28),
      emissiveIntensity: 0.9,
      flatShading: true,
    })
  );

  // =========================================================================
  // 1. DIGITAL CHRISTMAS 2569 & NEW YEAR 2570 PLAZA ("ลานคริสต์มาสแทนแปลงเกษตร")
  //    Located in the spacious Right-Front Plaza centered at (58.0, 0, 21.5)
  // =========================================================================
  const festivePlazaPad = new THREE.Group();
  festivePlazaPad.position.set(58.0, 0, 21.5);

  const plazaBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(44.0, 0.14, 19.5)),
    mats.paver
  );
  plazaBase.position.y = 0.07;
  plazaBase.receiveShadow = true;
  festivePlazaPad.add(plazaBase);

  // Luminous Cyber Border Trim framing the Christmas Plaza
  for (const bz of [-9.55, 9.55]) {
    const trim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(43.6, 0.12, 0.28)),
      cyberCyanMat
    );
    trim.position.set(0, 0.14, bz);
    festivePlazaPad.add(trim);
  }
  for (const bx of [-21.8, 21.8]) {
    const trim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.28, 0.12, 19.2)),
      cyberGoldMat
    );
    trim.position.set(bx, 0.14, 0);
    festivePlazaPad.add(trim);
  }

  // Twin Digital Cyber Pillars flanking the plaza forecourt
  for (const [px, pz] of [
    [-19.5, 7.6],
    [19.5, 7.6],
    [-19.5, -7.6],
    [19.5, -7.6],
  ]) {
    const pShaft = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.3, 3.8, 8)),
      archFrameMat
    );
    pShaft.position.set(px, 1.9, pz);
    festivePlazaPad.add(pShaft);

    const pCrystal = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.55, 0)),
      px < 0 ? cyberCyanMat : cyberGoldMat
    );
    pCrystal.position.set(px, 4.2, pz);
    festivePlazaPad.add(pCrystal);
  }

  tagInteractive(festivePlazaPad, 'festive_plaza');
  group.add(festivePlazaPad);

  // =========================================================================
  // 2. GRAND DIGITAL CHRISTMAS TREE ("ต้นคริสต์มาสดิจิทัล 2569") at (47.5, 0.12, 21.5)
  // =========================================================================
  const treePlaza = new THREE.Group();
  treePlaza.position.set(47.5, 0.12, 21.5);

  // Tiered luminous cyber-podium
  const podiumBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(4.8, 5.2, 0.38, 12)),
    mats.stoneBase
  );
  podiumBase.position.y = 0.19;
  podiumBase.receiveShadow = true;
  treePlaza.add(podiumBase);

  const podiumRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(4.65, 0.14, 8, 24)),
    cyberCyanMat
  );
  podiumRing.rotation.x = Math.PI / 2;
  podiumRing.position.y = 0.42;
  treePlaza.add(podiumRing);

  // Trunk
  const treeTrunk = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.65, 0.9, 2.2, 8)),
    mats.treeTrunk
  );
  treeTrunk.position.y = 1.4;
  treeTrunk.castShadow = true;
  treePlaza.add(treeTrunk);

  // 5 Low-Poly Conical Evergreen Tiers + Glowing Digital Holo-Rings
  const holoRings: THREE.Mesh[] = [];
  const tiers = [
    { r: 4.1, h: 3.4, y: 3.4 },
    { r: 3.35, h: 3.0, y: 5.2 },
    { r: 2.6, h: 2.7, y: 6.9 },
    { r: 1.85, h: 2.3, y: 8.5 },
    { r: 1.15, h: 1.9, y: 9.9 },
  ];

  const baubleGeo = trackGeo(new THREE.IcosahedronGeometry(0.24, 0));
  const baubleMats = [cyberGoldMat, festiveRedMat, cyberCyanMat, festiveEmeraldMat];

  tiers.forEach((tier, tIdx) => {
    const cone = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(tier.r, tier.h, 9)),
      festiveGreenMat
    );
    cone.position.y = tier.y;
    cone.rotation.y = tIdx * 0.35;
    cone.castShadow = true;
    cone.receiveShadow = true;
    treePlaza.add(cone);

    // Digital glowing ring around the base of each tier
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(tier.r * 0.94, 0.08, 6, 20)),
      tIdx % 2 === 0 ? cyberGoldMat : cyberCyanMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = tier.y - tier.h * 0.42;
    treePlaza.add(ring);
    holoRings.push(ring);

    // Sparkling low-poly ornaments around the tier
    const orbCount = Math.max(5, 11 - tIdx * 2);
    for (let o = 0; o < orbCount; o++) {
      const ang = (o / orbCount) * Math.PI * 2 + tIdx * 0.4;
      const orb = new THREE.Mesh(
        baubleGeo,
        baubleMats[(o + tIdx) % baubleMats.length]
      );
      orb.position.set(
        Math.cos(ang) * (tier.r * 0.84),
        tier.y - tier.h * 0.25,
        Math.sin(ang) * (tier.r * 0.84)
      );
      treePlaza.add(orb);
    }
  });

  // Rotating Holographic Orbit Rings & Star Topper at Apex
  const starGroup = new THREE.Group();
  starGroup.position.set(0, 11.4, 0);

  const starCore = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.85, 0)),
    starTopperMat
  );
  starGroup.add(starCore);

  const starCross = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.75, 0)),
    starTopperMat
  );
  starCross.rotation.y = Math.PI / 4;
  starCross.scale.set(1.25, 0.55, 1.25);
  starGroup.add(starCross);

  const starOrbit = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.25, 0.06, 6, 20)),
    cyberCyanMat
  );
  starGroup.add(starOrbit);
  treePlaza.add(starGroup);

  // Gift Boxes stacked around the base of the Christmas tree
  const giftSpecs: { x: number; z: number; s: [number, number, number]; box: THREE.Material; ribbon: THREE.Material }[] = [
    { x: -2.4, z: 2.3, s: [1.1, 0.9, 1.1], box: festiveRedMat, ribbon: cyberGoldMat },
    { x: 2.3, z: 2.4, s: [1.2, 0.8, 1.0], box: cyberCyanMat, ribbon: cyberGoldMat },
    { x: -1.8, z: -2.5, s: [0.95, 1.1, 0.95], box: cyberGoldMat, ribbon: festiveRedMat },
    { x: 2.5, z: -2.0, s: [1.0, 0.85, 1.2], box: festiveEmeraldMat, ribbon: cyberGoldMat },
    { x: 0.2, z: 3.1, s: [1.3, 0.75, 0.95], box: festiveRedMat, ribbon: cyberCyanMat },
  ];
  for (const g of giftSpecs) {
    const gift = new THREE.Group();
    gift.position.set(g.x, 0.38, g.z);
    const box = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(g.s[0], g.s[1], g.s[2])),
      g.box
    );
    box.position.y = g.s[1] / 2;
    box.castShadow = true;
    gift.add(box);

    const r1 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(g.s[0] + 0.08, g.s[1] + 0.06, 0.16)),
      g.ribbon
    );
    r1.position.y = g.s[1] / 2;
    gift.add(r1);

    const r2 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.16, g.s[1] + 0.06, g.s[2] + 0.08)),
      g.ribbon
    );
    r2.position.y = g.s[1] / 2;
    gift.add(r2);

    treePlaza.add(gift);
  }

  tagInteractive(treePlaza, 'festive_plaza');
  group.add(treePlaza);

  // =========================================================================
  // 3. DIGITAL NEW YEAR 2570 & CHRISTMAS 2569 BILLBOARD STAGE at (68.5, 0.12, 21.5)
  // =========================================================================
  const frontFestiveStage = new THREE.Group();
  frontFestiveStage.position.set(68.5, 0.12, 21.5);

  const stageBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(13.0, 0.42, 3.2)),
    mats.stoneBase
  );
  stageBase.position.y = 0.21;
  stageBase.receiveShadow = true;
  frontFestiveStage.add(stageBase);

  // Glowing side columns
  for (const sx of [-5.8, 5.8]) {
    const col = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 4.2, 8)),
      archFrameMat
    );
    col.position.set(sx, 2.3, 0);
    frontFestiveStage.add(col);

    const crystal = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.58, 0)),
      cyberCyanMat
    );
    crystal.position.set(sx, 4.75, 0);
    frontFestiveStage.add(crystal);
  }

  // Digital LED Screen displaying Christmas 2569 & Happy New Year 2570
  const mainBannerTex = trackTex(
    createFestiveBannerTexture(
      'MERRY CHRISTMAS 2569',
      'สวัสดีปีใหม่ 2570 · โรงเรียนสาธิตเน็กโซรา',
      '#FACC15',
      maxAnisotropy
    )
  );
  const mainBannerMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: mainBannerTex,
      roughness: 0.3,
      metalness: 0.15,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: mainBannerTex,
      emissiveIntensity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  const ledScreen = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(11.0, 2.75, 0.28)),
    mainBannerMat
  );
  ledScreen.position.set(0, 2.75, 0);
  ledScreen.castShadow = true;
  frontFestiveStage.add(ledScreen);

  // Holographic glowing ring flanking the stage
  const stageHalo = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.1, 0.08, 6, 24)),
    cyberGoldMat
  );
  stageHalo.position.set(0, 2.75, -0.35);
  frontFestiveStage.add(stageHalo);

  tagInteractive(frontFestiveStage, 'festive_plaza');
  group.add(frontFestiveStage);

  // =========================================================================
  // 4. FESTIVE DIGITAL LIGHT ARCHES OVER PLAZA ENTRANCE & CENTRAL WALKWAYS
  // =========================================================================
  const gateBannerTex = trackTex(
    createFestiveBannerTexture(
      'CHRISTMAS 2569 ✨ NEW YEAR 2570',
      'HAPPY HOLIDAYS · NEXORA DIGITAL CAMPUS',
      '#38BDF8',
      maxAnisotropy
    )
  );
  const gateBannerMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: gateBannerTex,
      roughness: 0.3,
      metalness: 0.1,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: gateBannerTex,
      emissiveIntensity: 0.45,
      side: THREE.DoubleSide,
    })
  );

  // Grand cyber-festive welcome arch framing the Christmas 2569 Plaza entrance facing Front Loop Road (+Z)
  const lawnArch = new THREE.Group();
  lawnArch.position.set(58.0, 0, 31.2);
  for (const sx of [-6.2, 6.2]) {
    const post = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.45, 5.8, 0.45)),
      archFrameMat
    );
    post.position.set(sx, 2.9, 0);
    lawnArch.add(post);

    const accentStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.16, 5.4, 0.52)),
      cyberCyanMat
    );
    accentStrip.position.set(sx, 2.9, 0);
    lawnArch.add(accentStrip);
  }
  const archSpan = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(12.8, 1.5, 0.36)),
    gateBannerMat
  );
  archSpan.position.set(0, 5.8, 0);
  lawnArch.add(archSpan);
  tagInteractive(lawnArch, 'festive_plaza');
  group.add(lawnArch);

  // Glowing Cyber-Festive Light Rib Arches along the Central Plaza Perimeter Walkways (x = ±24.4)
  const walkwayArchGeo = trackGeo(new THREE.TorusGeometry(2.3, 0.08, 6, 16, Math.PI));
  for (const sideX of [-24.4, 24.4]) {
    for (const wz of [-14, -2, 10, 22]) {
      const wArch = new THREE.Mesh(
        walkwayArchGeo,
        wz % 12 === 0 ? cyberGoldMat : cyberCyanMat
      );
      wArch.rotation.y = Math.PI / 2;
      wArch.position.set(sideX, 2.2, wz);
      group.add(wArch);

      for (const pz of [-2.3, 2.3]) {
        const leg = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6)),
          archFrameMat
        );
        leg.position.set(sideX, 1.1, wz + pz);
        group.add(leg);
      }
    }
  }

  // Festive Wreaths & Digital Stars on Auditorium Portico, NX1-NX3 Entrances & School Sign
  const wreathGeo = trackGeo(new THREE.TorusGeometry(0.85, 0.22, 6, 12));
  const wreathBowGeo = trackGeo(new THREE.BoxGeometry(0.48, 0.35, 0.26));

  const wreathSpots: [number, number, number, number][] = [
    [0, 6.2, -35.8, 0], // Auditorium portico center
    [-35.7, 4.1, 22.0, Math.PI / 2], // NX1 entrance
    [-35.7, 4.1, 0.0, Math.PI / 2], // NX2 entrance
    [-35.7, 4.1, -22.0, Math.PI / 2], // NX3 entrance
    [0, 4.7, 44.6, 0], // School sign top
  ];
  for (const [wx, wy, wz, rotY] of wreathSpots) {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wy, wz);
    wGroup.rotation.y = rotY;
    const ring = new THREE.Mesh(wreathGeo, festiveGreenMat);
    wGroup.add(ring);
    const bow = new THREE.Mesh(wreathBowGeo, festiveRedMat);
    bow.position.set(0, -0.78, 0.12);
    wGroup.add(bow);
    group.add(wGroup);
  }

  // =========================================================================
  // 5. INSTANCED FESTIVE LED FAIRY LIGHTS ON ALL BUILDINGS, DOME & GATES
  // =========================================================================
  const bulbPositions: [number, number, number][] = [];

  // NX1, NX2, NX3 eave fairy lights along their lawn-facing facades (x = -36.6, y = 8.7)
  for (const bz of [22.0, 0.0, -22.0]) {
    for (let dz = -6.4; dz <= 6.4; dz += 1.6) {
      bulbPositions.push([-36.6, 8.7, bz + dz]);
    }
  }
  // Nexora Dome West & East eaves (x = ±20.4, y = 6.9, z: -19..+14)
  for (const dx of [-20.4, 20.4]) {
    for (let dz = -19.0; dz <= 14.0; dz += 3.0) {
      bulbPositions.push([dx, 6.9, dz]);
    }
  }
  // Auditorium front eave fairy lights (z = -36.4, y = 9.4)
  for (let ax = -12.0; ax <= 12.0; ax += 1.6) {
    bulbPositions.push([ax, 9.4, -36.4]);
  }
  // Mega Canteen front (z = 6.55) & West side (x = 34.0) silver roof eave lights
  for (let cx = 36.0; cx <= 80.0; cx += 2.2) {
    bulbPositions.push([cx, 6.95, 6.55]);
  }
  for (let cz = -18.0; cz <= 5.0; cz += 2.3) {
    bulbPositions.push([34.0, 6.95, cz]);
  }
  // Garage front fascia fairy lights (x = -89.0, z = -63.6)
  for (let gx = -8.0; gx <= 8.0; gx += 1.6) {
    bulbPositions.push([-89.0 + gx, 4.05, -63.6]);
  }
  // Entrance Gate (-28, z=44.45), Exit Gate (+28, z=44.45), School Sign (0, z=44.65)
  for (const gx of [-28, 28]) {
    for (let dx = -3.8; dx <= 3.8; dx += 1.25) {
      bulbPositions.push([gx + dx, 5.05, 44.45]);
    }
  }
  for (let sx = -6.0; sx <= 6.0; sx += 1.5) {
    bulbPositions.push([sx, 4.25, 44.65]);
  }

  const bulbGeo = trackGeo(new THREE.SphereGeometry(0.18, 6, 6));
  const bulbMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
    })
  );
  const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbPositions.length);
  const dummy = new THREE.Object3D();
  const cColor = new THREE.Color();
  const paletteHex = [0xffd54f, 0x38bdf8, 0xf43f5e, 0x34d399];

  bulbPositions.forEach(([bx, by, bz], i) => {
    dummy.position.set(bx, by, bz);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(i, dummy.matrix);
    cColor.setHex(paletteHex[i % paletteHex.length]);
    bulbInst.setColorAt(i, cColor);
  });
  bulbInst.instanceMatrix.needsUpdate = true;
  if (bulbInst.instanceColor) bulbInst.instanceColor.needsUpdate = true;
  bulbInst.computeBoundingSphere();
  group.add(bulbInst);

  // =========================================================================
  // 6. DIGITAL SNOWFALL PARTICLES ("หิมะดิจิทัล") across expanded 268x148 campus
  // =========================================================================
  const snowCount = isSoftwareGl ? 280 : 620;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = -140 + Math.random() * 280;
    snowPositions[i * 3 + 1] = Math.random() * 52 + 1;
    snowPositions[i * 3 + 2] = -110 + Math.random() * 165;
    snowSpeeds[i] = 2.4 + Math.random() * 2.6;
  }
  const snowGeo = trackGeo(new THREE.BufferGeometry());
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.72,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    })
  );
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.frustumCulled = false;
  group.add(snowPoints);

  // =========================================================================
  // 7. GRAND NEW YEAR 2570 DIGITAL FIREWORKS ("พลุฉลองปีใหม่ 2570")
  // =========================================================================
  const fwParticleCount = isSoftwareGl ? 60 : 110;
  const fireworkPalettes = [0xffd54f, 0x38bdf8, 0xf43f5e, 0x34d399, 0xc084fc];
  const launchAnchors: [number, number, number][] = [
    [-40, 40, -55],
    [0, 46, -60],
    [45, 42, -55],
    [58, 36, 20],
    [-75, 36, -10],
  ];

  const rockets: FireworkRocket[] = launchAnchors.map(([ax, ay, az], rIdx) => {
    const posArr = new Float32Array(fwParticleCount * 3);
    const velArr = new Float32Array(fwParticleCount * 3);
    const fGeo = trackGeo(new THREE.BufferGeometry());
    fGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));

    const fMat = trackMat(
      new THREE.PointsMaterial({
        color: fireworkPalettes[rIdx % fireworkPalettes.length],
        size: 1.15,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const pts = new THREE.Points(fGeo, fMat);
    pts.frustumCulled = false;
    group.add(pts);

    return {
      points: pts,
      material: fMat,
      velocities: velArr,
      origin: new THREE.Vector3(ax, ay, az),
      age: 0,
      maxAge: 2.2,
      active: false,
      cooldown: rIdx * 0.65,
    };
  });

  const launchRocket = (r: FireworkRocket, paletteIndex: number) => {
    const posAttr = r.points.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    r.material.color.setHex(fireworkPalettes[paletteIndex % fireworkPalettes.length]);
    for (let i = 0; i < fwParticleCount; i++) {
      // Spherical burst velocity with digital ring bias
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 7.5 + Math.random() * 8.5;
      arr[i * 3] = r.origin.x;
      arr[i * 3 + 1] = r.origin.y;
      arr[i * 3 + 2] = r.origin.z;

      r.velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      r.velocities[i * 3 + 1] = Math.cos(phi) * speed + 2.5;
      r.velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }
    posAttr.needsUpdate = true;
    r.age = 0;
    r.maxAge = 1.9 + Math.random() * 0.6;
    r.active = true;
    r.material.opacity = 1;
  };

  let burstCounter = 0;
  let salvoBoostTimer = 0;

  const triggerFireworkSalvo = () => {
    salvoBoostTimer = 5.5;
    rockets.forEach((r, idx) => {
      r.cooldown = idx * 0.22;
      r.active = false;
    });
  };

  const setEnabled = (enabled: boolean) => {
    group.visible = enabled;
  };

  const update = (elapsed: number, delta: number, nightFactor: number) => {
    if (!group.visible) return;

    // 1. Animate Christmas Tree Hologram Rings & Star Topper
    starGroup.rotation.y = elapsed * 1.1;
    starOrbit.rotation.x = Math.sin(elapsed * 1.5) * 0.55;
    stageHalo.rotation.z = elapsed * 0.6;
    podiumRing.rotation.z = -elapsed * 0.4;

    holoRings.forEach((ring, idx) => {
      ring.rotation.z = elapsed * (idx % 2 === 0 ? 0.5 : -0.5);
    });

    // 2. Boost digital emissive intensity at night
    const glowBoost = 0.45 + nightFactor * 1.55;
    cyberGoldMat.emissiveIntensity = 0.25 + nightFactor * 1.1;
    cyberCyanMat.emissiveIntensity = 0.4 + nightFactor * 1.35;
    festiveRedMat.emissiveIntensity = 0.25 + nightFactor * 0.9;
    festiveEmeraldMat.emissiveIntensity = 0.3 + nightFactor * 0.95;
    starTopperMat.emissiveIntensity = 0.7 + nightFactor * 1.6;
    mainBannerMat.emissiveIntensity = glowBoost;
    gateBannerMat.emissiveIntensity = glowBoost;

    // Twinkle fairy light bulbs gently
    const twinkle = 0.65 + Math.sin(elapsed * 3.8) * 0.2;
    bulbMat.color.setRGB(twinkle, twinkle, twinkle);

    // 3. Animate falling Digital Snow
    const snowPosAttr = snowGeo.attributes.position as THREE.BufferAttribute;
    const sArr = snowPosAttr.array as Float32Array;
    for (let i = 0; i < snowCount; i++) {
      sArr[i * 3 + 1] -= snowSpeeds[i] * delta;
      sArr[i * 3] += Math.sin(elapsed * 1.2 + i) * 0.45 * delta;
      if (sArr[i * 3 + 1] < 0.2) {
        sArr[i * 3 + 1] = 48;
      }
    }
    snowPosAttr.needsUpdate = true;

    // 4. Animate New Year 2570 Fireworks (active at twilight/night OR during user salvo boost)
    if (salvoBoostTimer > 0) {
      salvoBoostTimer = Math.max(0, salvoBoostTimer - delta);
    }
    const fireworksAllowed = nightFactor > 0.25 || salvoBoostTimer > 0;

    for (const r of rockets) {
      if (!r.active) {
        if (fireworksAllowed) {
          r.cooldown -= delta;
          if (r.cooldown <= 0) {
            burstCounter += 1;
            launchRocket(r, burstCounter);
            r.cooldown = salvoBoostTimer > 0 ? 0.65 : 1.4 + Math.random() * 1.6;
          }
        } else {
          r.material.opacity = 0;
        }
        continue;
      }

      r.age += delta;
      if (r.age >= r.maxAge) {
        r.active = false;
        r.material.opacity = 0;
        continue;
      }

      const posAttr = r.points.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const drag = Math.exp(-1.15 * delta);
      for (let i = 0; i < fwParticleCount; i++) {
        r.velocities[i * 3] *= drag;
        r.velocities[i * 3 + 1] = r.velocities[i * 3 + 1] * drag - 4.8 * delta;
        r.velocities[i * 3 + 2] *= drag;

        arr[i * 3] += r.velocities[i * 3] * delta;
        arr[i * 3 + 1] += r.velocities[i * 3 + 1] * delta;
        arr[i * 3 + 2] += r.velocities[i * 3 + 2] * delta;
      }
      posAttr.needsUpdate = true;
      const lifeRatio = 1 - r.age / r.maxAge;
      r.material.opacity = Math.pow(lifeRatio, 1.35) * (salvoBoostTimer > 0 ? 1.0 : 0.4 + nightFactor * 0.6);
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    group,
    setEnabled,
    triggerFireworkSalvo,
    update,
    dispose,
  };
}
