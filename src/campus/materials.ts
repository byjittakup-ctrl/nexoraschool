import * as THREE from 'three';
import {
  createBannerSignTexture,
  createContactShadowTexture,
  createGrassTexture,
  createPaverTexture,
  createRoadTexture,
  createSchoolSignTexture,
  createThaiFlagTexture,
  createWayfindingTexture,
} from './textures';

export interface CampusMaterials {
  // Ground & Roads
  lawn: THREE.MeshStandardMaterial;
  outerMeadow: THREE.MeshStandardMaterial;
  paver: THREE.MeshStandardMaterial;
  asphaltDrive: THREE.MeshStandardMaterial;
  roadSurface: THREE.MeshStandardMaterial;
  whitePaint: THREE.MeshStandardMaterial;
  soil: THREE.MeshStandardMaterial;
  curbStone: THREE.MeshStandardMaterial;

  // Architecture - Walls & Trim
  creamWall: THREE.MeshStandardMaterial;
  creamTrim: THREE.MeshStandardMaterial;
  stoneBase: THREE.MeshStandardMaterial;
  darkIron: THREE.MeshStandardMaterial;
  whiteWood: THREE.MeshStandardMaterial;
  warmWood: THREE.MeshStandardMaterial;
  steelPillar: THREE.MeshStandardMaterial;

  // Roofs (distinct roughness/metalness contrast)
  goldRoof: THREE.MeshStandardMaterial;
  goldSparkleRoof: THREE.MeshPhysicalMaterial;
  blueRoof: THREE.MeshStandardMaterial;
  silverRoof: THREE.MeshPhysicalMaterial;
  greenhousePlastic: THREE.MeshPhysicalMaterial;

  // Glass & Night-Emissive Lights
  windowGlass: THREE.MeshPhysicalMaterial;
  auditoriumGlass: THREE.MeshPhysicalMaterial;
  skywalkGlass: THREE.MeshPhysicalMaterial;
  canteenLampBulb: THREE.MeshStandardMaterial;
  streetLampBulb: THREE.MeshStandardMaterial;
  signSpotGlow: THREE.MeshStandardMaterial;
  carHeadlight: THREE.MeshStandardMaterial;
  carTaillight: THREE.MeshStandardMaterial;

  // Signs & Flag
  thaiFlag: THREE.MeshStandardMaterial;
  schoolSignFace: THREE.MeshStandardMaterial;
  entranceSignFace: THREE.MeshStandardMaterial;
  exitSignFace: THREE.MeshStandardMaterial;
  farmSignFace: THREE.MeshStandardMaterial;
  nx1Badge: THREE.MeshStandardMaterial;
  nx2Badge: THREE.MeshStandardMaterial;
  nx3Badge: THREE.MeshStandardMaterial;
  auditoriumBadge: THREE.MeshStandardMaterial;
  canteenBadge: THREE.MeshStandardMaterial;
  garageBadge: THREE.MeshStandardMaterial;
  footballBadge: THREE.MeshStandardMaterial;
  basketballBadge: THREE.MeshStandardMaterial;
  volleyballBadge: THREE.MeshStandardMaterial;
  takrawBadge: THREE.MeshStandardMaterial;
  domeBadge: THREE.MeshStandardMaterial;
  megaParkingBadge: THREE.MeshStandardMaterial;
  upRampBadge: THREE.MeshStandardMaterial;
  downRampBadge: THREE.MeshStandardMaterial;
  hospitalBadge: THREE.MeshStandardMaterial;
  storeBadge: THREE.MeshStandardMaterial;
  restaurantBadge: THREE.MeshStandardMaterial;
  cafeBadge: THREE.MeshStandardMaterial;
  binsBadge: THREE.MeshStandardMaterial;
  wayfindingSigns: THREE.MeshStandardMaterial[];

  // Dome, Mega Canteen Interiors & 4-Color Waste Bins
  domeSkylight: THREE.MeshPhysicalMaterial;
  binBlue: THREE.MeshStandardMaterial;
  binGreen: THREE.MeshStandardMaterial;
  binYellow: THREE.MeshStandardMaterial;
  binRed: THREE.MeshStandardMaterial;
  cafeMint: THREE.MeshStandardMaterial;
  storeCoral: THREE.MeshStandardMaterial;

  // Sports Complex & Bleachers
  runningTrack: THREE.MeshStandardMaterial;
  pitchStripeLight: THREE.MeshStandardMaterial;
  pitchStripeDark: THREE.MeshStandardMaterial;
  courtBlue: THREE.MeshStandardMaterial;
  courtOrange: THREE.MeshStandardMaterial;
  courtGreen: THREE.MeshStandardMaterial;
  bleacherConcrete: THREE.MeshStandardMaterial;
  bleacherSeatBlue: THREE.MeshStandardMaterial;
  bleacherSeatGold: THREE.MeshStandardMaterial;
  sportNetWhite: THREE.MeshStandardMaterial;
  stadiumFloodBulb: THREE.MeshStandardMaterial;

  // Foliage & Props
  treeTrunk: THREE.MeshStandardMaterial;
  foliageBase: THREE.MeshStandardMaterial;
  cropGreen: THREE.MeshStandardMaterial;
  cropLightGreen: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;

  // Helper to update emissive glow based on night factor (0 = day, 1 = night)
  setNightFactor: (nightFactor: number) => void;
  dispose: () => void;
}

export function createCampusMaterials(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): CampusMaterials {
  const textures: THREE.Texture[] = [];
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const grassTex = trackTex(createGrassTexture(maxAnisotropy));
  const paverTex = trackTex(createPaverTexture(maxAnisotropy));
  const roadTex = trackTex(createRoadTexture(maxAnisotropy));
  const flagTex = trackTex(createThaiFlagTexture(maxAnisotropy));
  const schoolSignTex = trackTex(createSchoolSignTexture(maxAnisotropy));
  const entranceSignTex = trackTex(
    createBannerSignTexture('ประตูทางเข้า', '#1D3570', '#FFE074', '#F5C443', maxAnisotropy, 6.48)
  );
  const exitSignTex = trackTex(
    createBannerSignTexture('ประตูทางออก', '#1D3570', '#FFE074', '#F5C443', maxAnisotropy, 6.48)
  );
  const farmSignTex = trackTex(
    createBannerSignTexture('แปลงเกษตร', '#6B3E1D', '#FFF7D6', '#F4C95D', maxAnisotropy, 3.7)
  );
  const nx1BadgeTex = trackTex(
    createBannerSignTexture('อาคารเรียน NX1', '#182C61', '#FFE58F', '#F5C443', maxAnisotropy, 5.04)
  );
  const nx2BadgeTex = trackTex(
    createBannerSignTexture('อาคารเรียน NX2', '#182C61', '#FFFFFF', '#60A5FA', maxAnisotropy, 5.04)
  );
  const nx3BadgeTex = trackTex(
    createBannerSignTexture('อาคารเรียน NX3', '#1E293B', '#F8FAFC', '#CBD5E1', maxAnisotropy, 5.04)
  );
  const auditoriumBadgeTex = trackTex(
    createBannerSignTexture(
      'หอประชุมเน็กโซราประกายทอง',
      '#162654',
      '#FFE074',
      '#F5C443',
      maxAnisotropy,
      6.62
    )
  );
  const canteenBadgeTex = trackTex(
    createBannerSignTexture('โรงอาหารเน็กโซรา', '#1E293B', '#FFFFFF', '#CBD5E1', maxAnisotropy, 5.92)
  );
  const garageBadgeTex = trackTex(
    createBannerSignTexture('โรงจอดรถเน็กโซรา', '#182C61', '#FFE074', '#60A5FA', maxAnisotropy, 6.09)
  );
  const footballBadgeTex = trackTex(
    createBannerSignTexture('สนามฟุตบอลเน็กโซรา', '#064E3B', '#FFE074', '#F5C443', maxAnisotropy, 6.57)
  );
  const basketballBadgeTex = trackTex(
    createBannerSignTexture('สนามบาสเกตบอล', '#1E3A8A', '#FFFFFF', '#F97316', maxAnisotropy, 5.33)
  );
  const volleyballBadgeTex = trackTex(
    createBannerSignTexture('สนามวอลเลย์บอล', '#0F766E', '#FFFFFF', '#FACC15', maxAnisotropy, 5.33)
  );
  const takrawBadgeTex = trackTex(
    createBannerSignTexture('สนามตะกร้อ', '#14532D', '#FFE074', '#4ADE80', maxAnisotropy, 4.95)
  );
  const domeBadgeTex = trackTex(
    createBannerSignTexture('โดมเน็กโซรา', '#162654', '#FFE074', '#F5C443', maxAnisotropy, 6.2)
  );
  const megaParkingBadgeTex = trackTex(
    createBannerSignTexture(
      'ที่จอดรถเน็กโซรา (1,000 คัน)',
      '#1E3A8A',
      '#FFE074',
      '#60A5FA',
      maxAnisotropy,
      6.4
    )
  );
  const upRampBadgeTex = trackTex(
    createBannerSignTexture('ทางขึ้น ชั้น 2 ↑', '#065F46', '#ECFDF5', '#34D399', maxAnisotropy, 4.4)
  );
  const downRampBadgeTex = trackTex(
    createBannerSignTexture('ทางลง ↓', '#9A3412', '#FEF3C7', '#FB923C', maxAnisotropy, 4.4)
  );
  const hospitalBadgeTex = trackTex(
    createBannerSignTexture('อาคารพยาบาลเน็กโซรา', '#991B1B', '#FFFFFF', '#FCA5A5', maxAnisotropy, 5.8)
  );
  const storeBadgeTex = trackTex(
    createBannerSignTexture('ร้านค้าเน็กโซรา', '#7C2D12', '#FEF3C7', '#FB923C', maxAnisotropy, 4.8)
  );
  const restaurantBadgeTex = trackTex(
    createBannerSignTexture('ร้านอาหารเน็กโซรา', '#1E3A8A', '#FFFFFF', '#FBBF24', maxAnisotropy, 5.2)
  );
  const cafeBadgeTex = trackTex(
    createBannerSignTexture('คาเฟ่เน็กโซรา', '#115E59', '#CCFBF1', '#2DD4BF', maxAnisotropy, 4.8)
  );
  const binsBadgeTex = trackTex(
    createBannerSignTexture('จุดทิ้งขยะ 4 สี', '#0F172A', '#FFFFFF', '#38BDF8', maxAnisotropy, 4.2)
  );
  const wayfindingTextures = [
    ['← ที่จอดรถ 1,000 คัน · โรงจอดรถ', '↑ อาคาร NX1–NX3 · โดมเน็กโซรา'],
    ['→ ลานคริสต์มาส 2569 · สนามกีฬา', '↑ โรงอาหาร 10,000 คน · แปลงเกษตร'],
    ['← อาคาร NX1–NX3 · ที่จอดรถ', '↑ หอประชุม · สนามฟุตบอล'],
    ['← หอประชุม · โดมเน็กโซรา', '→ แปลงเกษตร · โรงอาหาร'],
    ['← ที่จอดรถ 1,000 คัน', '↑ โรงจอดรถ · อาคารพยาบาลเน็กโซรา'],
    ['→ สนามบาส · วอลเลย์บอล · ตะกร้อ', '← แปลงเกษตร · หอประชุม'],
  ].map((lines) => trackTex(createWayfindingTexture(lines, maxAnisotropy)));
  const contactShadowTex = trackTex(createContactShadowTexture());

  const materials: THREE.Material[] = [];
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const lawn = trackMat(
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.9,
      metalness: 0.0,
    })
  );

  const outerMeadow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x77c454,
      roughness: 0.95,
      metalness: 0.0,
      flatShading: true,
    })
  );

  const paver = trackMat(
    new THREE.MeshStandardMaterial({
      map: paverTex,
      roughness: 0.82,
      metalness: 0.02,
    })
  );

  const asphaltDrive = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x626b78,
      roughness: 0.88,
      metalness: 0.04,
    })
  );

  const roadSurface = trackMat(
    new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.85,
      metalness: 0.05,
    })
  );

  const whitePaint = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.72,
      metalness: 0.0,
    })
  );

  const soil = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6b442a,
      roughness: 0.96,
      metalness: 0.0,
      flatShading: true,
    })
  );

  const curbStone = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.78,
      metalness: 0.05,
    })
  );

  const creamWall = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf9edd2,
      roughness: 0.78,
      metalness: 0.02,
    })
  );

  const creamTrim = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef7e6,
      roughness: 0.62,
      metalness: 0.04,
    })
  );

  const stoneBase = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9cdb8,
      roughness: 0.84,
      metalness: 0.02,
    })
  );

  const darkIron = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x222936,
      roughness: 0.42,
      metalness: 0.78,
    })
  );

  const whiteWood = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfafaf9,
      roughness: 0.7,
      metalness: 0.02,
    })
  );

  const warmWood = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc88a4b,
      roughness: 0.76,
      metalness: 0.04,
    })
  );

  const steelPillar = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.35,
      metalness: 0.65,
    })
  );

  // Distinct Roof Materials
  const goldRoof = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf2b724,
      roughness: 0.36,
      metalness: 0.45,
      flatShading: true,
    })
  );

  const goldSparkleRoof = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf7c331,
      roughness: 0.24,
      metalness: 0.72,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
      flatShading: true,
    })
  );

  const blueRoof = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d68d8,
      roughness: 0.42,
      metalness: 0.22,
      flatShading: true,
    })
  );

  const silverRoof = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe8eff7,
      roughness: 0.26,
      metalness: 0.48,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
      flatShading: true,
    })
  );

  const greenhousePlastic = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.2,
      metalness: 0.05,
      transparent: true,
      opacity: isSoftwareGl ? 0.48 : 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  // Windows & Night Emissives
  const windowGlass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b82b8,
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 0.9,
      emissive: new THREE.Color(0xffb84d),
      emissiveIntensity: 0.0,
    })
  );

  const auditoriumGlass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x2e75a8,
      roughness: 0.12,
      metalness: 0.3,
      clearcoat: 1.0,
      emissive: new THREE.Color(0xffcc66),
      emissiveIntensity: 0.0,
    })
  );

  const skywalkGlass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      roughness: 0.15,
      metalness: 0.15,
      transparent: true,
      opacity: 0.58,
      emissive: new THREE.Color(0xfde68a),
      emissiveIntensity: 0.0,
    })
  );

  const canteenLampBulb = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.3,
      metalness: 0.1,
      emissive: new THREE.Color(0xffbe55),
      emissiveIntensity: 0.0,
    })
  );

  const streetLampBulb = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      roughness: 0.25,
      metalness: 0.1,
      emissive: new THREE.Color(0xffd275),
      emissiveIntensity: 0.0,
    })
  );

  const signSpotGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      roughness: 0.35,
      metalness: 0.1,
      emissive: new THREE.Color(0xffd780),
      emissiveIntensity: 0.0,
    })
  );

  const carHeadlight = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      roughness: 0.2,
      emissive: new THREE.Color(0xfff3b0),
      emissiveIntensity: 0.15,
    })
  );

  const carTaillight = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.25,
      emissive: new THREE.Color(0xff2a2a),
      emissiveIntensity: 0.25,
    })
  );

  // Signs & Flag
  const thaiFlag = trackMat(
    new THREE.MeshStandardMaterial({
      map: flagTex,
      roughness: 0.65,
      metalness: 0.0,
      side: THREE.DoubleSide,
    })
  );

  const schoolSignFace = trackMat(
    new THREE.MeshStandardMaterial({
      map: schoolSignTex,
      roughness: 0.45,
      metalness: 0.12,
      emissive: new THREE.Color(0xffd984),
      emissiveMap: schoolSignTex,
      emissiveIntensity: 0.04,
    })
  );

  const entranceSignFace = trackMat(
    new THREE.MeshStandardMaterial({
      map: entranceSignTex,
      roughness: 0.45,
      metalness: 0.1,
      emissive: new THREE.Color(0xffe194),
      emissiveMap: entranceSignTex,
      emissiveIntensity: 0.04,
    })
  );

  const exitSignFace = trackMat(
    new THREE.MeshStandardMaterial({
      map: exitSignTex,
      roughness: 0.45,
      metalness: 0.1,
      emissive: new THREE.Color(0xffe194),
      emissiveMap: exitSignTex,
      emissiveIntensity: 0.04,
    })
  );

  const farmSignFace = trackMat(
    new THREE.MeshStandardMaterial({
      map: farmSignTex,
      roughness: 0.68,
      metalness: 0.0,
      emissive: new THREE.Color(0xffe194),
      emissiveMap: farmSignTex,
      emissiveIntensity: 0.02,
    })
  );

  const makeBadgeMat = (tex: THREE.CanvasTexture) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.4,
        metalness: 0.1,
        emissive: new THREE.Color(0xfff0b3),
        emissiveMap: tex,
        emissiveIntensity: 0.05,
      })
    );

  const nx1Badge = makeBadgeMat(nx1BadgeTex);
  const nx2Badge = makeBadgeMat(nx2BadgeTex);
  const nx3Badge = makeBadgeMat(nx3BadgeTex);
  const auditoriumBadge = makeBadgeMat(auditoriumBadgeTex);
  const canteenBadge = makeBadgeMat(canteenBadgeTex);
  const garageBadge = makeBadgeMat(garageBadgeTex);
  const footballBadge = makeBadgeMat(footballBadgeTex);
  const basketballBadge = makeBadgeMat(basketballBadgeTex);
  const volleyballBadge = makeBadgeMat(volleyballBadgeTex);
  const takrawBadge = makeBadgeMat(takrawBadgeTex);
  const domeBadge = makeBadgeMat(domeBadgeTex);
  const megaParkingBadge = makeBadgeMat(megaParkingBadgeTex);
  const upRampBadge = makeBadgeMat(upRampBadgeTex);
  const downRampBadge = makeBadgeMat(downRampBadgeTex);
  const hospitalBadge = makeBadgeMat(hospitalBadgeTex);
  const storeBadge = makeBadgeMat(storeBadgeTex);
  const restaurantBadge = makeBadgeMat(restaurantBadgeTex);
  const cafeBadge = makeBadgeMat(cafeBadgeTex);
  const binsBadge = makeBadgeMat(binsBadgeTex);
  const wayfindingSigns = wayfindingTextures.map((t) => makeBadgeMat(t));

  const domeSkylight = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.18,
      metalness: 0.08,
      transparent: true,
      opacity: isSoftwareGl ? 0.56 : 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  const binBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45, metalness: 0.08 })
  );
  const binGreen = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45, metalness: 0.08 })
  );
  const binYellow = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.08 })
  );
  const binRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.08 })
  );
  const cafeMint = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.52, metalness: 0.06 })
  );
  const storeCoral = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.52, metalness: 0.06 })
  );

  const runningTrack = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc2543e,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  const pitchStripeLight = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4ca941,
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const pitchStripeDark = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3f9637,
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const courtBlue = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      roughness: 0.72,
      metalness: 0.04,
    })
  );

  const courtOrange = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.74,
      metalness: 0.04,
    })
  );

  const courtGreen = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.76,
      metalness: 0.04,
    })
  );

  const bleacherConcrete = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.82,
      metalness: 0.05,
    })
  );

  const bleacherSeatBlue = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.55,
      metalness: 0.08,
    })
  );

  const bleacherSeatGold = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.5,
      metalness: 0.12,
    })
  );

  const sportNetWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.65,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    })
  );

  const stadiumFloodBulb = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      roughness: 0.2,
      metalness: 0.1,
      emissive: new THREE.Color(0xfff1a8),
      emissiveIntensity: 0.0,
    })
  );

  const treeTrunk = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7c4d2b,
      roughness: 0.92,
      metalness: 0.0,
      flatShading: true,
    })
  );

  const foliageBase = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff, // Tinted per instance via setColorAt
      roughness: 0.85,
      metalness: 0.0,
      flatShading: true,
    })
  );

  const cropGreen = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4cb944,
      roughness: 0.84,
      metalness: 0.0,
      flatShading: true,
    })
  );

  const cropLightGreen = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8ad653,
      roughness: 0.82,
      metalness: 0.0,
      flatShading: true,
    })
  );

  const contactShadow = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.42,
    })
  );

  const setNightFactor = (nightFactor: number) => {
    const n = THREE.MathUtils.clamp(nightFactor, 0, 1);
    windowGlass.emissiveIntensity = n * 1.45;
    auditoriumGlass.emissiveIntensity = n * 1.75;
    skywalkGlass.emissiveIntensity = n * 1.1;
    canteenLampBulb.emissiveIntensity = n * 2.4;
    streetLampBulb.emissiveIntensity = n * 2.8;
    signSpotGlow.emissiveIntensity = n * 2.2;
    carHeadlight.emissiveIntensity = 0.15 + n * 2.6;
    carTaillight.emissiveIntensity = 0.25 + n * 2.0;

    // Gentle backlighting on school signs at night
    schoolSignFace.emissiveIntensity = 0.04 + n * 0.48;
    entranceSignFace.emissiveIntensity = 0.04 + n * 0.42;
    exitSignFace.emissiveIntensity = 0.04 + n * 0.42;
    nx1Badge.emissiveIntensity = 0.05 + n * 0.45;
    nx2Badge.emissiveIntensity = 0.05 + n * 0.45;
    nx3Badge.emissiveIntensity = 0.05 + n * 0.45;
    auditoriumBadge.emissiveIntensity = 0.05 + n * 0.55;
    canteenBadge.emissiveIntensity = 0.05 + n * 0.48;
    garageBadge.emissiveIntensity = 0.05 + n * 0.48;
    footballBadge.emissiveIntensity = 0.05 + n * 0.48;
    basketballBadge.emissiveIntensity = 0.05 + n * 0.45;
    volleyballBadge.emissiveIntensity = 0.05 + n * 0.45;
    takrawBadge.emissiveIntensity = 0.05 + n * 0.45;
    domeBadge.emissiveIntensity = 0.05 + n * 0.55;
    megaParkingBadge.emissiveIntensity = 0.05 + n * 0.48;
    upRampBadge.emissiveIntensity = 0.08 + n * 0.65;
    downRampBadge.emissiveIntensity = 0.08 + n * 0.65;
    hospitalBadge.emissiveIntensity = 0.06 + n * 0.55;
    storeBadge.emissiveIntensity = 0.08 + n * 0.65;
    restaurantBadge.emissiveIntensity = 0.08 + n * 0.65;
    cafeBadge.emissiveIntensity = 0.08 + n * 0.65;
    binsBadge.emissiveIntensity = 0.05 + n * 0.45;
    for (const ws of wayfindingSigns) {
      ws.emissiveIntensity = 0.05 + n * 0.48;
    }
    farmSignFace.emissiveIntensity = 0.02 + n * 0.28;
    stadiumFloodBulb.emissiveIntensity = n * 3.0;
  };

  const dispose = () => {
    textures.forEach((t) => t.dispose());
    materials.forEach((m) => m.dispose());
  };

  return {
    lawn,
    outerMeadow,
    paver,
    asphaltDrive,
    roadSurface,
    whitePaint,
    soil,
    curbStone,
    creamWall,
    creamTrim,
    stoneBase,
    darkIron,
    whiteWood,
    warmWood,
    steelPillar,
    goldRoof,
    goldSparkleRoof,
    blueRoof,
    silverRoof,
    greenhousePlastic,
    windowGlass,
    auditoriumGlass,
    skywalkGlass,
    canteenLampBulb,
    streetLampBulb,
    signSpotGlow,
    carHeadlight,
    carTaillight,
    thaiFlag,
    schoolSignFace,
    entranceSignFace,
    exitSignFace,
    farmSignFace,
    nx1Badge,
    nx2Badge,
    nx3Badge,
    auditoriumBadge,
    canteenBadge,
    garageBadge,
    footballBadge,
    basketballBadge,
    volleyballBadge,
    takrawBadge,
    domeBadge,
    megaParkingBadge,
    upRampBadge,
    downRampBadge,
    hospitalBadge,
    storeBadge,
    restaurantBadge,
    cafeBadge,
    binsBadge,
    wayfindingSigns,
    domeSkylight,
    binBlue,
    binGreen,
    binYellow,
    binRed,
    cafeMint,
    storeCoral,
    runningTrack,
    pitchStripeLight,
    pitchStripeDark,
    courtBlue,
    courtOrange,
    courtGreen,
    bleacherConcrete,
    bleacherSeatBlue,
    bleacherSeatGold,
    sportNetWhite,
    stadiumFloodBulb,
    treeTrunk,
    foliageBase,
    cropGreen,
    cropLightGreen,
    contactShadow,
    setNightFactor,
    dispose,
  };
}
