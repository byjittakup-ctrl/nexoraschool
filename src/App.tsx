import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Compass,
  Eye,
  EyeOff,
  MapPin,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Snowflake,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { CampusScene } from './campus/CampusScene';
import { CAMPUS_LOCATIONS, CampusLocation, LocationId } from './campus/types';

function formatThaiTime(hourFloat: number): string {
  const normalized = ((hourFloat % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.floor((normalized - h) * 60);
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return `${hh}:${mm} น.`;
}

function getTimePhaseLabel(hourFloat: number): {
  label: string;
  isNight: boolean;
  phase: 'morning' | 'day' | 'evening' | 'night';
} {
  const h = ((hourFloat % 24) + 24) % 24;
  if (h >= 5.5 && h < 8.5) {
    return { label: 'ยามเช้า', isNight: false, phase: 'morning' };
  }
  if (h >= 8.5 && h < 16.75) {
    return { label: 'กลางวัน', isNight: false, phase: 'day' };
  }
  if (h >= 16.75 && h < 19.0) {
    return { label: 'ยามเย็น', isNight: h >= 18.0, phase: 'evening' };
  }
  return { label: 'กลางคืน', isNight: true, phase: 'night' };
}

export default function App() {
  const [selectedLocationId, setSelectedLocationId] = useState<LocationId>('overview');
  const [flightTrigger, setFlightTrigger] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState<number>(18.35); // Evening twilight showcasing festive digital lighting
  const [autoCycle, setAutoCycle] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [festiveEnabled, setFestiveEnabled] = useState(true);
  const [fireworkTrigger, setFireworkTrigger] = useState(0);
  const [entranceGateOpen, setEntranceGateOpen] = useState(false);
  const [exitGateOpen, setExitGateOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(true);

  const handleSelectLocation = (id: LocationId) => {
    setSelectedLocationId(id);
    setFlightTrigger((n) => n + 1);
  };

  const handleToggleFestive = () => {
    setFestiveEnabled((prev) => {
      const next = !prev;
      if (!next && selectedLocationId === 'festive_plaza') {
        handleSelectLocation('overview');
      }
      return next;
    });
  };

  // Optional smooth day/night auto-cycle
  useEffect(() => {
    if (!autoCycle) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setTimeOfDay((prev) => (prev + dt * 0.85) % 24);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [autoCycle]);

  const activeLocation: CampusLocation =
    CAMPUS_LOCATIONS.find((l) => l.id === selectedLocationId) ?? CAMPUS_LOCATIONS[0];

  const { label: phaseLabel, isNight, phase } = getTimePhaseLabel(timeOfDay);

  const surfaceClass = isNight
    ? 'bg-slate-900/95 text-slate-100 border-slate-700/90 shadow-xl'
    : 'bg-white/95 text-slate-900 border-slate-200/90 shadow-lg';

  const mutedTextClass = isNight ? 'text-slate-400' : 'text-slate-500';

  const PhaseIcon =
    phase === 'morning'
      ? Sunrise
      : phase === 'day'
        ? Sun
        : phase === 'evening'
          ? Sunset
          : Moon;

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      {/* Full-Viewport Interactive 3D School Map */}
      <CampusScene
        selectedLocationId={selectedLocationId}
        flightTrigger={flightTrigger}
        timeOfDay={timeOfDay}
        showLabels={showLabels}
        festiveEnabled={festiveEnabled}
        fireworkTrigger={fireworkTrigger}
        entranceGateOpen={entranceGateOpen}
        exitGateOpen={exitGateOpen}
        onSelectLocation={handleSelectLocation}
      />

      {/* Top-Left Brand Header */}
      <header className="pointer-events-none fixed top-4 left-4 z-30 flex items-center gap-2.5">
        <div
          className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-colors duration-200 ${surfaceClass}`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-slate-950 shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display truncate text-sm font-bold tracking-tight sm:text-base">
              โรงเรียนสาธิตเน็กโซรา
            </h1>
            <p className={`truncate text-xs ${mutedTextClass}`}>
              แผนที่โรงเรียน 3 มิติ · ทิศตะวันตก (ด้านหน้า)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          title={menuOpen ? 'ซ่อนเมนูสถานที่' : 'แสดงเมนูสถานที่'}
          className={`pointer-events-auto flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-amber-400 ${surfaceClass}`}
          aria-label={menuOpen ? 'ซ่อนเมนูสถานที่' : 'แสดงเมนูสถานที่'}
        >
          {menuOpen ? (
            <PanelLeftClose className="h-4 w-4" />
          ) : (
            <PanelLeftOpen className="h-4 w-4" />
          )}
        </button>
      </header>

      {/* Left Menu: Select and Fly to Each Building */}
      <aside
        aria-label="เมนูเลือกอาคารและสถานที่"
        className={`fixed top-20 left-4 z-30 flex max-h-[calc(100vh-112px)] w-60 flex-col rounded-xl border transition-all duration-200 sm:w-64 ${surfaceClass} ${
          menuOpen
            ? 'translate-x-0 opacity-100'
            : 'pointer-events-none -translate-x-6 opacity-0'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b px-3.5 py-2.5 ${
            isNight ? 'border-slate-800' : 'border-slate-100'
          }`}
        >
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-amber-500" />
            <span className="font-display text-xs font-semibold tracking-tight sm:text-sm">
              สถานที่ในโรงเรียน
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              isNight
                ? 'text-slate-300 hover:bg-slate-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
            title={showLabels ? 'ซ่อนป้ายลอยบนอาคาร' : 'แสดงป้ายลอยบนอาคาร'}
          >
            {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span className="whitespace-nowrap">{showLabels ? 'ป้ายชื่อ' : 'ซ่อนป้าย'}</span>
          </button>
        </div>

        <nav className="campus-scroll flex-1 overflow-y-auto p-1.5">
          <ul className="space-y-0.5">
            {CAMPUS_LOCATIONS.filter((loc) => festiveEnabled || loc.id !== 'festive_plaza').map(
              (loc) => {
                const active = loc.id === selectedLocationId;
              return (
                <li key={loc.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectLocation(loc.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      active
                        ? isNight
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-blue-50 text-blue-800'
                        : isNight
                          ? 'text-slate-200 hover:bg-slate-800/80'
                          : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className="h-3 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: loc.accentColor }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-display truncate text-xs font-semibold sm:text-[13px]">
                        {loc.nameTh}
                      </div>
                      <div
                        className={`truncate text-[11px] ${
                          active
                            ? isNight
                              ? 'text-amber-200/80'
                              : 'text-blue-600'
                            : mutedTextClass
                        }`}
                      >
                        {loc.subtitle}
                      </div>
                    </div>
                  </button>
                </li>
              );
              }
            )}
          </ul>
        </nav>
      </aside>

      {/* Right Panel: Day / Night Time Control */}
      <aside
        aria-label="แถบปรับเวลากลางวันและกลางคืน"
        className={`fixed top-4 right-4 z-30 w-56 rounded-xl border p-3.5 transition-colors duration-200 sm:w-64 ${surfaceClass}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PhaseIcon
              className={`h-4 w-4 shrink-0 ${
                isNight ? 'text-amber-300' : 'text-amber-500'
              }`}
            />
            <span className="font-display text-xs font-semibold sm:text-sm">
              ช่วงเวลา · {phaseLabel}
            </span>
          </div>
          <span className="tabular-nums text-xs font-semibold">
            {formatThaiTime(timeOfDay)}
          </span>
        </div>

        {/* Gradient Time Slider */}
        <div className="mt-3">
          <input
            type="range"
            min={0}
            max={24}
            step={0.1}
            value={timeOfDay}
            onChange={(e) => {
              setAutoCycle(false);
              setTimeOfDay(parseFloat(e.target.value));
            }}
            aria-label="ปรับเวลากลางวันและกลางคืน"
            className="time-slider w-full"
            style={{
              background:
                'linear-gradient(90deg, #0f172a 0%, #1e3a8a 20%, #f59e0b 28%, #38bdf8 50%, #f97316 74%, #1e293b 84%, #0f172a 100%)',
              borderRadius: '9999px',
              height: '8px',
            }}
          />
          <div className={`mt-1.5 flex justify-between text-[11px] ${mutedTextClass}`}>
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>24:00</span>
          </div>
        </div>

        {/* Preset Day / Sunset / Night Buttons */}
        <div
          className={`mt-3 grid grid-cols-3 gap-1 rounded-lg p-1 ${
            isNight ? 'bg-slate-800' : 'bg-slate-100'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setAutoCycle(false);
              setTimeOfDay(11.0);
            }}
            className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              !isNight && phase === 'day'
                ? 'bg-white text-slate-900 shadow-sm'
                : isNight
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sun className="h-3.5 w-3.5 text-amber-500" />
            <span>กลางวัน</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoCycle(false);
              setTimeOfDay(17.75);
            }}
            className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              phase === 'evening'
                ? isNight
                  ? 'bg-slate-700 text-amber-300 shadow-sm'
                  : 'bg-white text-orange-700 shadow-sm'
                : isNight
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sunset className="h-3.5 w-3.5 text-orange-500" />
            <span>เย็น</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoCycle(false);
              setTimeOfDay(21.0);
            }}
            className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              phase === 'night'
                ? 'bg-slate-700 text-amber-300 shadow-sm'
                : isNight
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Moon className="h-3.5 w-3.5 text-indigo-400" />
            <span>กลางคืน</span>
          </button>
        </div>

        {/* Auto-Cycle Time Toggle */}
        <button
          type="button"
          onClick={() => setAutoCycle((v) => !v)}
          className={`mt-2.5 w-full rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            autoCycle
              ? isNight
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                : 'border-amber-400 bg-amber-50 text-amber-800'
              : isNight
                ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          {autoCycle ? 'หยุดหมุนเวลาอัตโนมัติ' : 'จำลองเวลาหมุนเวียนอัตโนมัติ'}
        </button>

        {/* Digital Christmas 2569 & New Year 2570 Controls */}
        <div
          className={`mt-3 space-y-2 border-t pt-3 ${
            isNight ? 'border-slate-800' : 'border-slate-100'
          }`}
        >
          <button
            type="button"
            onClick={handleToggleFestive}
            className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
              festiveEnabled
                ? isNight
                  ? 'border-sky-500/60 bg-sky-500/20 text-sky-300'
                  : 'border-sky-500 bg-sky-50 text-sky-800'
                : isNight
                  ? 'border-slate-700 text-slate-400 hover:bg-slate-800'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-1.5 truncate">
              <Snowflake className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">คริสต์มาส 2569 · ปีใหม่ 2570</span>
            </span>
            <span className="shrink-0 text-[11px]">{festiveEnabled ? 'เปิด' : 'ปิด'}</span>
          </button>

          {festiveEnabled && (
            <button
              type="button"
              onClick={() => setFireworkTrigger((n) => n + 1)}
              className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isNight
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>จุดพลุฉลองปีใหม่ 2570</span>
            </button>
          )}
        </div>

        {/* Modern Sliding Iron Gates (Entrance / Exit) */}
        <div
          className={`mt-3 space-y-2 border-t pt-3 ${
            isNight ? 'border-slate-800' : 'border-slate-100'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span>ประตูเหล็กโมเดิร์น (เข้า-ออก)</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setEntranceGateOpen((v) => !v)}
              className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                entranceGateOpen
                  ? isNight
                    ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                    : 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : isNight
                    ? 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {entranceGateOpen ? 'ทางเข้า: เปิด' : 'ทางเข้า: ปิด'}
            </button>
            <button
              type="button"
              onClick={() => setExitGateOpen((v) => !v)}
              className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                exitGateOpen
                  ? isNight
                    ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                    : 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : isNight
                    ? 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {exitGateOpen ? 'ทางออก: เปิด' : 'ทางออก: ปิด'}
            </button>
          </div>
        </div>
      </aside>

      {/* Bottom Compact Info Card & Navigation Hint */}
      <footer className="pointer-events-none fixed right-4 bottom-4 left-4 z-20 flex justify-center">
        <div
          className={`pointer-events-auto flex max-w-xl items-center justify-between gap-4 rounded-xl border px-4 py-2.5 transition-colors duration-200 ${surfaceClass}`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: activeLocation.accentColor }}
                aria-hidden="true"
              />
              <span className="font-display truncate text-sm font-bold">
                {activeLocation.nameTh}
              </span>
              <span className={mutedTextClass} aria-hidden="true">
                ·
              </span>
              <span className={`truncate text-xs ${mutedTextClass}`}>
                {activeLocation.zone}
              </span>
            </div>
            <p className={`mt-0.5 line-clamp-1 text-xs ${mutedTextClass}`}>
              {activeLocation.description}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {selectedLocationId === 'entrance_gate' && (
              <button
                type="button"
                onClick={() => setEntranceGateOpen((v) => !v)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  entranceGateOpen
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : isNight
                      ? 'bg-slate-700 text-slate-100 hover:bg-slate-600'
                      : 'bg-slate-800 text-white hover:bg-slate-900'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>{entranceGateOpen ? 'เลื่อนปิดประตู' : 'เลื่อนเปิดประตู'}</span>
              </button>
            )}
            {selectedLocationId === 'exit_gate' && (
              <button
                type="button"
                onClick={() => setExitGateOpen((v) => !v)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  exitGateOpen
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : isNight
                      ? 'bg-slate-700 text-slate-100 hover:bg-slate-600'
                      : 'bg-slate-800 text-white hover:bg-slate-900'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>{exitGateOpen ? 'เลื่อนปิดประตู' : 'เลื่อนเปิดประตู'}</span>
              </button>
            )}
            {selectedLocationId !== 'overview' && (
              <button
                type="button"
                onClick={() => handleSelectLocation('overview')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isNight
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>ภาพรวม</span>
              </button>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}
