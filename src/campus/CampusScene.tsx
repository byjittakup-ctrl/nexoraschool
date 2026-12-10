import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createAgricultureZone,
  createAuditorium,
  createCanteen,
  createCentralPlaza,
  createClassroomBuilding,
  createFrontAndPerimeter,
  createHospitalBuilding,
  createMegaParkingComplex,
  createNexoraGarage,
  createRoadsideBenchesAndGardens,
} from './buildings';
import { createCampusEnvironment } from './environment';
import { CampusFestive, createCampusFestive } from './festive';
import { createCampusMaterials } from './materials';
import {
  createBasketballCourt,
  createFootballStadium,
  createTakrawCourt,
  createVolleyballCourt,
} from './sports';
import { CAMPUS_LOCATIONS, CampusLocation, LocationId } from './types';

interface CampusSceneProps {
  selectedLocationId: LocationId;
  flightTrigger: number;
  timeOfDay: number; // 0..24 hours
  showLabels: boolean;
  festiveEnabled: boolean;
  fireworkTrigger: number;
  entranceGateOpen: boolean;
  exitGateOpen: boolean;
  onSelectLocation: (id: LocationId) => void;
}

// Module-scope reusable math objects (zero GC inside animation loop)
const _projVec = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _skyColor = new THREE.Color();
const _daySky = new THREE.Color(0x87cefa);
const _dawnDuskSky = new THREE.Color(0xf59e72);
const _nightSky = new THREE.Color(0x0b1630);
const _sunColor = new THREE.Color();
const _noonSun = new THREE.Color(0xfff7e6);
const _goldenSun = new THREE.Color(0xff9e5e);
const _hemiSkyDay = new THREE.Color(0xbbe6ff);
const _hemiSkyNight = new THREE.Color(0x1e3a6e);
const _hemiGroundDay = new THREE.Color(0x528f3d);
const _hemiGroundNight = new THREE.Color(0x0b1420);
const _pointerNdc = new THREE.Vector2();

function computeDayNightState(hour: number) {
  // Normalize 0..24
  const h = ((hour % 24) + 24) % 24;

  // Daylight strength: 0 at night, 1 at midday (6:00 sunrise .. 18:00 sunset)
  let dayFactor = 0;
  if (h >= 5.5 && h <= 18.5) {
    const t = (h - 5.5) / 13.0; // 0..1
    dayFactor = Math.sin(t * Math.PI);
    dayFactor = Math.pow(Math.max(0, dayFactor), 0.65);
  }

  // Golden hour factor peaks around 6:00-7:30 and 17:00-18:45
  const sunrisePeak = Math.exp(-Math.pow((h - 6.6) / 1.1, 2));
  const sunsetPeak = Math.exp(-Math.pow((h - 17.8) / 1.2, 2));
  const twilight = Math.min(1, Math.max(sunrisePeak, sunsetPeak));

  // Night factor turns on building & street lights smoothly after 17:15 and before 06:30
  let nightFactor = 0;
  if (h >= 17.0) {
    nightFactor = THREE.MathUtils.smoothstep(h, 17.0, 19.0);
  } else if (h <= 6.8) {
    nightFactor = 1.0 - THREE.MathUtils.smoothstep(h, 5.2, 6.8);
  }

  // Sun angle across the sky
  const sunAngle = ((h - 6) / 12) * Math.PI; // 0 at 6am, PI/2 at noon, PI at 6pm

  return { dayFactor, twilight, nightFactor, sunAngle };
}

export const CampusScene: React.FC<CampusSceneProps> = ({
  selectedLocationId,
  flightTrigger,
  timeOfDay,
  showLabels,
  festiveEnabled,
  fireworkTrigger,
  entranceGateOpen,
  exitGateOpen,
  onSelectLocation,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [contextLost, setContextLost] = useState(false);

  // Refs synced from React props so the WebGL loop never tears down
  const timeOfDayRef = useRef(timeOfDay);
  timeOfDayRef.current = timeOfDay;

  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;

  const festiveEnabledRef = useRef(festiveEnabled);
  festiveEnabledRef.current = festiveEnabled;

  const entranceGateOpenRef = useRef(entranceGateOpen);
  entranceGateOpenRef.current = entranceGateOpen;

  const exitGateOpenRef = useRef(exitGateOpen);
  exitGateOpenRef.current = exitGateOpen;

  const festiveApiRef = useRef<CampusFestive | null>(null);

  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;

  const flightStateRef = useRef<{
    active: boolean;
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>({
    active: false,
    camPos: new THREE.Vector3(0, 128, 175),
    lookAt: new THREE.Vector3(0, 2, -24),
  });

  // Trigger smooth camera flight whenever selectedLocationId or flightTrigger updates
  useEffect(() => {
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === selectedLocationId);
    if (!loc) return;
    flightStateRef.current.camPos.set(...loc.cameraPosition);
    flightStateRef.current.lookAt.set(...loc.targetPosition);
    flightStateRef.current.active = true;
  }, [selectedLocationId, flightTrigger]);

  // Sync digital festive theme visibility without recreating WebGL context
  useEffect(() => {
    festiveApiRef.current?.setEnabled(festiveEnabled);
  }, [festiveEnabled]);

  // Launch New Year 2570 fireworks salvo on button click
  useEffect(() => {
    if (fireworkTrigger > 0) {
      festiveApiRef.current?.triggerFireworkSalvo();
    }
  }, [fireworkTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software-WebGL probe
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // 2. Scene & Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87cefa);
    const fog = new THREE.FogExp2(0x87cefa, 0.0038);
    scene.fog = fog;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 720);
    camera.position.set(0, 128, 175);

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // 4. Procedural Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 5. Three-Point + Day/Night Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xbbe6ff, 0x528f3d, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7e6, 2.2);
    sunLight.position.set(68, 105, 75);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 380;
    const d = 165;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    // Cool moonlight rim light for night mode
    const moonLight = new THREE.DirectionalLight(0x88b4ff, 0.0);
    moonLight.position.set(-40, 55, -35);
    scene.add(moonLight);

    // 6. Build Campus Models
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const mats = createCampusMaterials(maxAnisotropy, isSoftwareGl);

    const campusGroup = new THREE.Group();
    scene.add(campusGroup);

    const env = createCampusEnvironment(mats, isSoftwareGl);
    campusGroup.add(env.group);

    const frontAndPerimeter = createFrontAndPerimeter(mats);
    campusGroup.add(frontAndPerimeter.group);

    const centralPlaza = createCentralPlaza(mats);
    centralPlaza.group.position.set(0, 0, 0);
    campusGroup.add(centralPlaza.group);

    // Left Zone Classroom Buildings (NX1 Gold, NX2 Blue, NX3 Silver) facing +X toward Left Internal Road & Dome
    const nx1 = createClassroomBuilding({
      id: 'nx1',
      roofMat: mats.goldRoof,
      badgeMat: mats.nx1Badge,
      mats,
    });
    nx1.position.set(-41.0, 0, 22.0);
    nx1.rotation.y = Math.PI / 2;
    campusGroup.add(nx1);

    const nx2 = createClassroomBuilding({
      id: 'nx2',
      roofMat: mats.blueRoof,
      badgeMat: mats.nx2Badge,
      mats,
    });
    nx2.position.set(-41.0, 0, 0.0);
    nx2.rotation.y = Math.PI / 2;
    campusGroup.add(nx2);

    const nx3 = createClassroomBuilding({
      id: 'nx3',
      roofMat: mats.silverRoof,
      badgeMat: mats.nx3Badge,
      mats,
    });
    nx3.position.set(-41.0, 0, -22.0);
    nx3.rotation.y = Math.PI / 2;
    campusGroup.add(nx3);

    // Far-Left: ที่จอดรถเน็กโซราขนาดใหญ่ จอดรถได้ 1,000 คัน
    const megaParking = createMegaParkingComplex(mats);
    megaParking.position.set(-89.0, 0, -6.0);
    campusGroup.add(megaParking);

    // Back-Center: หอประชุมเน็กโซราประกายทอง (clear behind Back Internal Road!)
    const auditorium = createAuditorium(mats);
    auditorium.position.set(0, 0, -45.0);
    campusGroup.add(auditorium);

    // Left-Back beside Mega Parking: โรงจอดรถเน็กโซรา
    const garage = createNexoraGarage(mats);
    garage.position.set(-89.0, 0, -69.5);
    campusGroup.add(garage);

    // Left-Back beside Nexora Garage: อาคารพยาบาล 4 ชั้น ขนาดใหญ่
    const hospital = createHospitalBuilding(mats);
    hospital.position.set(-61.0, 0, -74.0);
    campusGroup.add(hospital);

    // Scenic Roadside Benches & Flower Gardens along campus roads
    const roadsideGardens = createRoadsideBenchesAndGardens(mats);
    campusGroup.add(roadsideGardens);

    // Moved beside Nexora Garage: แปลงเกษตร
    const agriculture = createAgricultureZone(mats);
    agriculture.position.set(52.0, 0, -44.5);
    campusGroup.add(agriculture);

    // Right Zone: โรงอาหารเน็กโซราขนาดใหญ่ รองรับ 10,000 คน (Christmas Plaza sits south at (58, 0, 21.5))
    const canteen = createCanteen(mats);
    canteen.position.set(58.0, 0, -6.5);
    campusGroup.add(canteen);

    // Expanded Sports Complex: Football Stadium (North/Back) + Basketball, Volleyball & Takraw Courts (East Wing)
    const footballField = createFootballStadium(mats);
    footballField.position.set(0, 0, -78.5);
    campusGroup.add(footballField);

    const basketballCourt = createBasketballCourt(mats);
    basketballCourt.position.set(111.0, 0, -24.0);
    campusGroup.add(basketballCourt);

    const volleyballCourt = createVolleyballCourt(mats);
    volleyballCourt.position.set(111.0, 0, 2.0);
    campusGroup.add(volleyballCourt);

    const takrawCourt = createTakrawCourt(mats);
    takrawCourt.position.set(111.0, 0, 25.0);
    campusGroup.add(takrawCourt);

    // Digital Christmas 2569 & New Year 2570 Decorations
    const festive = createCampusFestive(mats, maxAnisotropy, isSoftwareGl);
    campusGroup.add(festive.group);
    festiveApiRef.current = festive;
    festive.setEnabled(festiveEnabledRef.current);

    // 7. OrbitControls (360-degree orbit, smooth zoom & pan)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2, -24);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.minDistance = 14;
    controls.maxDistance = 320;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    // Cancel scripted flight immediately on user interaction
    const cancelFlight = () => {
      flightStateRef.current.active = false;
    };
    controls.addEventListener('start', cancelFlight);

    // 8. Raycasting click on 3D buildings (distinguish clean click vs orbit drag)
    const raycaster = new THREE.Raycaster();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6) return; // Dragging orbit, not clicking

      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(campusGroup.children, true);
      for (const hit of hits) {
        const locId = hit.object.userData?.locationId as LocationId | undefined;
        if (locId) {
          onSelectRef.current(locId);
          break;
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Pre-compile shaders on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 9. Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 10. Continuous Animation Loop with Software-WebGL Pacing
    const clock = new THREE.Clock();
    const flagGeo = centralPlaza.flagMesh.geometry;
    const flagPosAttr = flagGeo.attributes.position;
    const flagBaseZ = new Float32Array(flagPosAttr.count);
    for (let i = 0; i < flagPosAttr.count; i++) {
      flagBaseZ[i] = flagPosAttr.getZ(i);
    }

    let smoothNightFactor = computeDayNightState(timeOfDayRef.current).nightFactor;
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateFloatingLabels(viewW: number, viewH: number) {
      const visible = showLabelsRef.current;
      for (const loc of CAMPUS_LOCATIONS) {
        if (!loc.showFloatingLabel) continue;
        const btn = labelRefs.current[loc.id];
        if (!btn) continue;

        if (!visible || (loc.id === 'festive_plaza' && !festiveEnabledRef.current)) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        _projVec.set(loc.labelPosition[0], loc.labelPosition[1], loc.labelPosition[2]);
        _projVec.project(camera);

        // Hide if behind camera
        if (_projVec.z > 1 || _projVec.z < -1) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        const sx = ((_projVec.x + 1) / 2) * viewW;
        const sy = ((-_projVec.y + 1) / 2) * viewH;

        // Clamp slightly inside viewport edges so labels never awkwardly half-clip
        if (sx < -60 || sx > viewW + 60 || sy < -40 || sy > viewH + 40) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      // A. Smooth camera flight (exponential damping)
      if (flightStateRef.current.active) {
        _targetCamPos.copy(flightStateRef.current.camPos);
        _targetLookAt.copy(flightStateRef.current.lookAt);

        const lambda = 5.4;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, lambda, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, lambda, delta);

        if (
          camera.position.distanceToSquared(_targetCamPos) < 0.08 &&
          controls.target.distanceToSquared(_targetLookAt) < 0.04
        ) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetLookAt);
          flightStateRef.current.active = false;
        }
      }

      controls.update();

      // B. Day/Night Atmosphere & Lighting Interpolation
      const { dayFactor, twilight, nightFactor, sunAngle } = computeDayNightState(
        timeOfDayRef.current
      );
      smoothNightFactor = THREE.MathUtils.damp(smoothNightFactor, nightFactor, 6.0, delta);

      // Sky & Fog color blend: Night -> Day -> Golden Dawn/Dusk
      _skyColor.copy(_nightSky).lerp(_daySky, dayFactor);
      _skyColor.lerp(_dawnDuskSky, twilight * 0.65);
      (scene.background as THREE.Color).copy(_skyColor);
      fog.color.copy(_skyColor);
      fog.density = 0.0032 + smoothNightFactor * 0.0012;

      // Sun arc & color
      const sunDist = 85;
      if (dayFactor > 0.01) {
        sunLight.position.set(
          Math.cos(sunAngle) * sunDist * -0.75,
          Math.max(10, Math.sin(sunAngle) * sunDist),
          45
        );
      }
      _sunColor.copy(_noonSun).lerp(_goldenSun, twilight * 0.85);
      sunLight.color.copy(_sunColor);
      sunLight.intensity = dayFactor * 2.35;

      // Hemisphere & Moonlight fill
      hemiLight.color.copy(_hemiSkyNight).lerp(_hemiSkyDay, dayFactor);
      hemiLight.groundColor.copy(_hemiGroundNight).lerp(_hemiGroundDay, dayFactor);
      hemiLight.intensity = 0.36 + dayFactor * 0.6;

      moonLight.intensity = smoothNightFactor * 0.52;
      renderer.toneMappingExposure = 0.92 + dayFactor * 0.22;

      // C. Update building interior window lights, street lamps, sign backlights, sliding gates & festive effects
      mats.setNightFactor(smoothNightFactor);
      env.update(elapsed, delta, smoothNightFactor);
      festive.update(elapsed, delta, smoothNightFactor);
      frontAndPerimeter.updateGates(
        delta,
        entranceGateOpenRef.current,
        exitGateOpenRef.current
      );

      // D. Waving Thai Flag vertex animation
      for (let i = 0; i < flagPosAttr.count; i++) {
        const vx = flagPosAttr.getX(i);
        const vy = flagPosAttr.getY(i);
        const pinFactor = Math.min(1, vx / 4.2);
        const wave =
          Math.sin(vx * 2.2 - elapsed * 4.5) * 0.22 * pinFactor +
          Math.cos(vy * 1.8 - elapsed * 3.1) * 0.06 * pinFactor;
        flagPosAttr.setZ(i, flagBaseZ[i] + wave);
      }
      flagPosAttr.needsUpdate = true;
      flagGeo.computeVertexNormals();

      // E. Render & sync floating Thai labels
      renderer.render(scene, camera);
      const cw = container?.clientWidth || window.innerWidth;
      const ch = container?.clientHeight || window.innerHeight;
      updateFloatingLabels(cw, ch);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', cancelFlight);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      envTarget.dispose();
      festive.dispose();
      festiveApiRef.current = null;
      mats.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const floatingLocations = CAMPUS_LOCATIONS.filter((l) => l.showFloatingLabel);
  const isNightUi = timeOfDay < 6.2 || timeOfDay >= 18.0;

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Isolated WebGL Mount Container */}
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="แผนที่โรงเรียนสาธิตเน็กโซรา 3 มิติ"
      />

      {/* Floating Clickable Thai Building Labels projected from 3D coordinates */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {floatingLocations.map((loc) => {
          const isSelected = loc.id === selectedLocationId;
          return (
            <button
              key={loc.id}
              ref={(el) => {
                labelRefs.current[loc.id] = el;
              }}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectLocation(loc.id);
              }}
              style={{
                opacity: 0,
                left: 0,
                top: 0,
              }}
              className={`group absolute flex items-center gap-2 rounded-lg border px-2.5 py-1 text-left shadow-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                isSelected
                  ? 'z-20 border-amber-400 bg-slate-900 text-amber-300 shadow-lg'
                  : isNightUi
                    ? 'z-10 border-slate-600/80 bg-slate-900/90 text-slate-100 hover:border-amber-400 hover:bg-slate-800'
                    : 'z-10 border-slate-200 bg-white/95 text-slate-900 hover:border-blue-500 hover:bg-blue-50'
              }`}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: loc.accentColor }}
                aria-hidden="true"
              />
              <span className="font-display whitespace-nowrap text-xs font-semibold tracking-tight sm:text-[13px]">
                {loc.nameTh}
              </span>
            </button>
          );
        })}
      </div>

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/90 p-6 text-center text-white">
          <div className="max-w-sm rounded-xl border border-slate-700 bg-slate-800 p-6">
            <p className="font-display text-base font-semibold">
              การแสดงผล 3 มิติถูกระงับชั่วคราว
            </p>
            <p className="mt-1.5 text-sm text-slate-300">
              กรุณารีเฟรชหน้าเว็บเพื่อโหลดแผนที่โรงเรียนใหม่อีกครั้ง
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
