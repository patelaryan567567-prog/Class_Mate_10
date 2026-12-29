import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  MapPin,
  Printer,
  RotateCcw,
  Search,
  Target,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { INDIA_RIVERS, INDIA_STATE_REGIONS, SST_MAP_LOCATIONS } from '../data/sstMapsData';
import type { MapLocationPin, MistakeCategory } from '../types/boardmate';

interface SstMasterLabViewProps {
  onAddMistake: (m: {
    subject: string;
    chapter: string;
    question: string;
    attemptedAnswer: string;
    correctAnswer: string;
    category: MistakeCategory;
    explanation: string;
  }) => void;
  onToast: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const BEST_ACC_KEY = 'boardmate10_sst_best_acc_v1';

export function SstMasterLabView({ onAddMistake, onToast }: SstMasterLabViewProps) {
  const [subView, setSubView] = useState<'map-lab' | 'History' | 'Geography' | 'Political Science' | 'Economics'>('map-lab');
  const [mapLayer, setMapLayer] = useState<'political' | 'physical' | 'blank'>('political');
  const [pinFilter, setPinFilter] = useState<'All' | 'History' | 'Geography'>('All');
  const [pinQuery, setPinQuery] = useState('');
  const [selectedPin, setSelectedPin] = useState<MapLocationPin>(SST_MAP_LOCATIONS[3]); // Champaran default
  const [hoveredRegionName, setHoveredRegionName] = useState<string | null>(null);
  const [showStateLabels, setShowStateLabels] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [mobileChecklistOpen, setMobileChecklistOpen] = useState(false);

  // Quiz Mode State
  const [quizMode, setQuizMode] = useState(false);
  const [quizQueue, setQuizQueue] = useState<MapLocationPin[]>(() => SST_MAP_LOCATIONS.slice(0, 5));
  const [quizStep, setQuizStep] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizTotalTried, setQuizTotalTried] = useState(0);
  const [quizStatus, setQuizStatus] = useState<'idle' | 'hit' | 'miss' | 'done'>('idle');
  const [bestAccuracy, setBestAccuracy] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(BEST_ACC_KEY) || '0');
      return Number.isFinite(saved) ? saved : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (quizStatus === 'done' && quizTotalTried > 0) {
      const pct = Math.round((quizCorrect / quizTotalTried) * 100);
      if (pct > bestAccuracy) {
        setBestAccuracy(pct);
        try {
          localStorage.setItem(BEST_ACC_KEY, String(pct));
        } catch {
          // ignore storage quota errors
        }
        onToast(`New SST Map Best Accuracy: ${pct}%!`, 'success');
      }
    }
  }, [quizStatus, quizCorrect, quizTotalTried, bestAccuracy, onToast]);

  const visiblePins = useMemo(() => {
    const q = pinQuery.trim().toLowerCase();
    return SST_MAP_LOCATIONS.filter((p) => {
      if (pinFilter !== 'All' && p.category !== pinFilter) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.state.toLowerCase().includes(q) && !p.subType.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [pinFilter, pinQuery]);

  const currentPromptPin = quizQueue[quizStep];

  const startQuizMode = (category: 'All' | 'History' | 'Geography') => {
    const pool = category === 'All' ? SST_MAP_LOCATIONS : SST_MAP_LOCATIONS.filter((p) => p.category === category);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 5);
    setPinFilter(category);
    setPinQuery('');
    setQuizQueue(shuffled);
    setQuizStep(0);
    setQuizCorrect(0);
    setQuizStreak(0);
    setQuizTotalTried(0);
    setQuizStatus('idle');
    setQuizMode(true);
    onToast('SST Map Quiz started! Click the matching pin on India map.', 'info');
  };

  const handlePinClick = (pin: MapLocationPin) => {
    setSelectedPin(pin);
    if (!quizMode || quizStatus === 'done' || !currentPromptPin) return;

    const isMatch = pin.id === currentPromptPin.id;
    setQuizTotalTried((t) => t + 1);
    if (isMatch) {
      setQuizCorrect((c) => c + 1);
      setQuizStreak((s) => s + 1);
      setQuizStatus('hit');
      window.setTimeout(() => {
        if (quizStep + 1 >= quizQueue.length) {
          setQuizStatus('done');
        } else {
          setQuizStep((s) => s + 1);
          setQuizStatus('idle');
        }
      }, 900);
    } else {
      setQuizStreak(0);
      setQuizStatus('miss');
      onAddMistake({
        subject: 'Social Science',
        chapter: 'SST Map Work (Section F)',
        question: `Locate ${currentPromptPin.name} on the Map of India`,
        attemptedAnswer: `${pin.name} (${pin.state})`,
        correctAnswer: `${currentPromptPin.name} (${currentPromptPin.state})`,
        category: 'Incorrect map location',
        explanation: currentPromptPin.examNote,
      });
    }
  };

  const accuracyPct = quizTotalTried > 0 ? ((quizCorrect / quizTotalTried) * 100).toFixed(0) : '0';

  const disciplineChapters = useMemo(() => {
    if (subView === 'map-lab') return [];
    return NCERT_CHAPTERS.filter((c) => c.subjectId === 'sst' && c.subDiscipline === subView);
  }, [subView]);

  const stepZoom = (delta: number) => {
    setZoom((z) => {
      const next = Math.min(2, Math.max(1, +(z + delta).toFixed(2)));
      return next;
    });
  };

  return (
    <div className="space-y-5 animate-panel-in">
      {/* Amber SST Gradient Header */}
      <div className="no-print rounded-2xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-100">
              Social Science (087) · 5-Mark Map Work &amp; Notes
            </div>
            <h1 className="text-xl md:text-2xl font-bold">
              SST Master Centre &amp; India Map Lab
            </h1>
            <p className="text-xs md:text-sm text-amber-50/90 max-w-2xl">
              Calibrated Survey of India map with 27 board syllabus pins, rivers, layers, best-accuracy quiz tracking, and 4-subject notes.
            </p>
          </div>
          {bestAccuracy > 0 && (
            <div className="rounded-xl bg-white/15 backdrop-blur-sm px-3.5 py-2 text-xs">
              <div className="text-amber-100 text-[10px] uppercase tracking-wider font-semibold">Best Quiz Score</div>
              <div className="text-lg font-bold font-mono-num">{bestAccuracy}%</div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 bg-white/15 backdrop-blur-sm rounded-xl overflow-x-auto no-scrollbar max-w-fit">
          {[
            { id: 'map-lab', label: 'India Map Lab (5M)' },
            { id: 'History', label: 'History' },
            { id: 'Geography', label: 'Geography' },
            { id: 'Political Science', label: 'Pol. Science' },
            { id: 'Economics', label: 'Economics' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubView(t.id as typeof subView)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                subView === t.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subView === 'map-lab' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Interactive Dark-Grid Survey of India Map Canvas */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0B1220] text-white overflow-hidden print-surface map-print-surface shadow-sm">
            {/* Top Map HUD */}
            <div className="px-3 sm:px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5 bg-[#101829]">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs truncate max-w-full">
                  <span className="text-slate-400">Location: </span>
                  <span className="font-semibold text-white">
                    {quizMode && currentPromptPin && quizStatus !== 'done'
                      ? `Find ${currentPromptPin.name}`
                      : `${selectedPin.name} · ${selectedPin.state}`}
                  </span>
                </div>
                {hoveredRegionName && !quizMode && (
                  <div className="no-print hidden sm:block px-2.5 py-1.5 rounded-lg bg-blue-950/70 border border-blue-800/70 text-xs text-blue-200 font-medium">
                    {hoveredRegionName}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 font-mono-num">
                  Streak <strong className="text-blue-400">{quizStreak}x</strong> ·{' '}
                  <strong className="text-emerald-400">{accuracyPct}%</strong>
                </div>

                {!quizMode ? (
                  <button
                    type="button"
                    onClick={() => startQuizMode(pinFilter)}
                    className="no-print min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Target className="w-3.5 h-3.5" /> Start Quiz
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setQuizMode(false)}
                    className="no-print min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Exit Quiz
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </div>
            </div>

            {/* Layer, Labels & Zoom Controls */}
            <div className="no-print px-3 sm:px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between gap-2 text-xs bg-[#0E1626] overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-1.5 shrink-0">
                {(['All', 'History', 'Geography'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPinFilter(cat)}
                    className={`px-2.5 py-1.5 rounded-lg border whitespace-nowrap shrink-0 ${
                      pinFilter === cat
                        ? 'bg-slate-800 border-amber-400 text-white font-semibold'
                        : 'border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat === 'History' ? 'History (8)' : cat === 'Geography' ? 'Geo (19)' : 'All (27)'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {(['political', 'physical', 'blank'] as const).map((layer) => (
                  <button
                    key={layer}
                    type="button"
                    onClick={() => setMapLayer(layer)}
                    className={`px-2.5 py-1.5 rounded-lg capitalize border whitespace-nowrap shrink-0 ${
                      mapLayer === layer
                        ? 'bg-blue-950 border-blue-500 text-blue-200 font-semibold'
                        : 'border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {layer}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setShowStateLabels((s) => !s)}
                  className={`px-2.5 py-1.5 rounded-lg border inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    showStateLabels && mapLayer !== 'blank'
                      ? 'bg-slate-800 border-slate-600 text-slate-100'
                      : 'border-slate-700 text-slate-400'
                  }`}
                  title="Toggle State/UT names"
                >
                  {showStateLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  States
                </button>

                <div className="flex items-center gap-1 pl-1.5 border-l border-slate-800">
                  <button
                    type="button"
                    onClick={() => stepZoom(-0.35)}
                    disabled={zoom <= 1}
                    aria-label="Zoom out map"
                    className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-num text-[11px] text-slate-300 w-10 text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => stepZoom(0.35)}
                    disabled={zoom >= 2}
                    aria-label="Zoom in map"
                    className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quiz Banner */}
            {quizMode && (
              <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                {quizStatus === 'done' ? (
                  <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                    <Award className="w-4 h-4" />
                    Quiz Complete! Score: {quizCorrect}/{quizQueue.length} ({accuracyPct}% accuracy)
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-amber-300 font-semibold">
                      Q{quizStep + 1}/{quizQueue.length}: Tap the pin for {currentPromptPin?.name}
                    </span>
                    {quizStatus === 'hit' && <span className="text-emerald-400 font-bold">Correct!</span>}
                    {quizStatus === 'miss' && <span className="text-rose-400 font-bold">Try again — logged to Mistake Book</span>}
                  </div>
                )}
              </div>
            )}

            {/* SVG Survey of India Map Canvas */}
            <div className="relative p-2 sm:p-3 overflow-auto max-h-[680px]">
              <div
                style={{ width: `${zoom * 100}%`, minWidth: '100%' }}
                className="mx-auto transition-[width] duration-200"
              >
                <svg viewBox="0 0 800 880" className="w-full h-auto max-h-[650px] mx-auto select-none">
                  <defs>
                    <pattern id="indiaLatLonGrid" width="47" height="50.8" patternUnits="userSpaceOnUse">
                      <path d="M 47 0 L 0 0 0 50.8" fill="none" stroke="#182236" strokeWidth="0.9" />
                    </pattern>
                    <filter id="indiaCoastGlow" x="-5%" y="-5%" width="110%" height="110%">
                      <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#1e40af" floodOpacity="0.28" />
                    </filter>
                  </defs>

                  <rect width="800" height="880" fill="#0B1220" rx="10" />
                  <rect width="800" height="880" fill="url(#indiaLatLonGrid)" rx="10" />

                  {/* Subtle Tropic of Cancer 23.5°N guide */}
                  <line
                    x1="40"
                    y1="391.9"
                    x2="765"
                    y2="391.9"
                    stroke="#334155"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    opacity="0.65"
                  />
                  <text x="58" y="387" fontSize="9" fill="#64748b" className="pointer-events-none">
                    23°30′N Tropic of Cancer
                  </text>

                  {/* Water Body / Atlas Labels */}
                  <g className="pointer-events-none" fill="#38bdf8" fillOpacity="0.42" fontWeight="600" letterSpacing="2">
                    <text x="115" y="575" fontSize="12" transform="rotate(-18 115 575)">ARABIAN SEA</text>
                    <text x="520" y="585" fontSize="12" transform="rotate(14 520 585)">BAY OF BENGAL</text>
                    <text x="395" y="838" fontSize="12.5" textAnchor="middle">INDIAN OCEAN</text>
                  </g>

                  {/* Survey of India States & UTs */}
                  <g filter="url(#indiaCoastGlow)">
                    {INDIA_STATE_REGIONS.map((region) => {
                      const isBlank = mapLayer === 'blank';
                      const isPhysical = mapLayer === 'physical';
                      const isHovered = hoveredRegionName === region.name;

                      let fillColor = '#172540';
                      if (isBlank) {
                        fillColor = '#151e30';
                      } else if (isPhysical) {
                        if (
                          region.id === 'ladakh' ||
                          region.id === 'jammu-kashmir' ||
                          region.id === 'himachal-pradesh' ||
                          region.id === 'uttarakhand' ||
                          region.id === 'sikkim' ||
                          region.id === 'arunachal-pradesh'
                        ) {
                          fillColor = '#273a59';
                        } else if (region.id === 'rajasthan' || region.id === 'gujarat') {
                          fillColor = '#5b4328';
                        } else if (
                          region.zone === 'central' ||
                          region.id === 'maharashtra' ||
                          region.id === 'telangana' ||
                          region.id === 'karnataka'
                        ) {
                          fillColor = '#4c3a2c';
                        } else {
                          fillColor = '#1a473a';
                        }
                      } else {
                        fillColor =
                          region.zone === 'north' || region.zone === 'east' || region.zone === 'northeast'
                            ? '#1d2d50'
                            : region.zone === 'central'
                              ? '#3f1d38'
                              : '#61162c';
                      }

                      const showThisLabel =
                        showStateLabels &&
                        !isBlank &&
                        !quizMode &&
                        region.id !== 'delhi' &&
                        region.id !== 'andaman-south' &&
                        region.id !== 'nicobar-little' &&
                        region.id !== 'nicobar-great' &&
                        region.id !== 'lakshadweep-north' &&
                        region.id !== 'lakshadweep-minicoy';

                      return (
                        <g
                          key={region.id}
                          onMouseEnter={() => setHoveredRegionName(region.name)}
                          onMouseLeave={() => setHoveredRegionName(null)}
                        >
                          <path
                            d={region.d}
                            fill={isHovered ? '#2563EB' : fillColor}
                            fillOpacity={isHovered ? 0.55 : 0.96}
                            stroke={isHovered ? '#93c5fd' : '#475569'}
                            strokeWidth={isHovered ? 1.8 : 1.05}
                            strokeLinejoin="round"
                            className="transition-colors duration-150 cursor-pointer"
                          />
                          {showThisLabel && (
                            <text
                              x={region.labelX}
                              y={region.labelY}
                              fontSize={region.isIsland ? '8.5' : '9'}
                              fill="#cbd5e1"
                              opacity="0.82"
                              textAnchor="middle"
                              stroke="#0b1220"
                              strokeWidth="2.4"
                              paintOrder="stroke"
                              className="pointer-events-none"
                            >
                              {region.shortLabel ?? region.name}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>

                  {/* Island Brackets (Survey of India style) */}
                  <g fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="3 3">
                    <rect x="615" y="618" width="66" height="212" rx="6" />
                    <rect x="135" y="665" width="44" height="125" rx="6" />
                  </g>

                  {/* Major Rivers Overlay in Physical Mode */}
                  {mapLayer === 'physical' && (
                    <g className="pointer-events-none">
                      {INDIA_RIVERS.map((riv) => (
                        <g key={riv.id}>
                          <path
                            d={riv.d}
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeOpacity="0.88"
                          />
                          <text
                            x={riv.labelX}
                            y={riv.labelY - 5}
                            fontSize="8.5"
                            fontWeight="600"
                            fill="#7dd3fc"
                            stroke="#0b1220"
                            strokeWidth="2.5"
                            paintOrder="stroke"
                            textAnchor="middle"
                          >
                            {riv.name}
                          </text>
                        </g>
                      ))}
                    </g>
                  )}

                  {/* Compass Rose */}
                  <g transform="translate(730, 82)" className="pointer-events-none">
                    <circle cx="0" cy="0" r="16" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                    <path d="M0,-12 L4,3 L0,0 L-4,3 Z" fill="#60a5fa" />
                    <text x="0" y="-19" fontSize="9.5" fontWeight="700" fill="#94a3b8" textAnchor="middle">
                      N
                    </text>
                  </g>

                  {/* Map Location Pins */}
                  {visiblePins.map((pin) => {
                    const isSelected = selectedPin.id === pin.id;
                    const isHistory = pin.category === 'History';
                    const pinFill = isHistory ? '#f43f5e' : '#10b981';
                    const dx = pin.labelDx ?? 9;
                    const dy = pin.labelDy ?? 4;
                    const anchor = pin.labelAnchor ?? 'start';
                    return (
                      <g
                        key={pin.id}
                        onClick={() => handlePinClick(pin)}
                        className="cursor-pointer"
                      >
                        {isSelected && (
                          <circle
                            cx={pin.x}
                            cy={pin.y}
                            r="13"
                            fill={pinFill}
                            fillOpacity="0.24"
                            stroke={pinFill}
                            strokeWidth="1.4"
                          />
                        )}
                        <circle
                          cx={pin.x}
                          cy={pin.y}
                          r={isSelected ? 7.5 : 5.5}
                          fill={pinFill}
                          stroke="#ffffff"
                          strokeWidth={isSelected ? 2.2 : 1.4}
                        />
                        {!quizMode && mapLayer !== 'blank' && (
                          <text
                            x={pin.x + dx}
                            y={pin.y + dy}
                            fontSize={isSelected ? '10.5' : '9.5'}
                            fontWeight={isSelected ? '700' : '600'}
                            fill={isSelected ? '#ffffff' : '#f1f5f9'}
                            textAnchor={anchor}
                            stroke="#0b1220"
                            strokeWidth="3"
                            paintOrder="stroke"
                            className="pointer-events-none"
                          >
                            {pin.name}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Map Key Footer */}
            <div className="px-4 py-2.5 border-t border-slate-800 bg-[#101829] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  History (Nationalism · 2M)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                  Geography (Dams, Plants, Ports · 3M)
                </span>
              </div>
              <span className="text-slate-400">Survey of India Reference · {visiblePins.length} Shown</span>
            </div>
          </div>

          {/* Sidebar Pin Detail & Searchable Syllabus Checklist */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              <div className={`h-1 w-full ${selectedPin.category === 'History' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold ${
                      selectedPin.category === 'History' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {selectedPin.category} · {selectedPin.marksWeightage}
                  </span>
                  <MapPin className="w-4 h-4 text-slate-400" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{selectedPin.name}</h2>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <div><strong>State / UT:</strong> {selectedPin.state}</div>
                  <div><strong>River / Date:</strong> {selectedPin.yearOrRiver}</div>
                  <div><strong>Category:</strong> {selectedPin.subType}</div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                  {selectedPin.examNote}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
              <button
                type="button"
                onClick={() => setMobileChecklistOpen((o) => !o)}
                className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 lg:cursor-default"
              >
                <span>CBSE 2026–27 Map Locations ({visiblePins.length})</span>
                <span className="lg:hidden">
                  {mobileChecklistOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              <div className={`${mobileChecklistOpen ? 'block' : 'hidden'} lg:block space-y-2.5`}>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={pinQuery}
                    onChange={(e) => setPinQuery(e.target.value)}
                    placeholder="Filter pins by name or state..."
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {visiblePins.length === 0 ? (
                    <div className="py-5 text-center text-xs text-slate-500">No pins match &quot;{pinQuery}&quot;.</div>
                  ) : (
                    visiblePins.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handlePinClick(p)}
                        className={`w-full text-left py-2.5 px-2.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors ${
                          selectedPin.id === p.id
                            ? 'bg-amber-50 dark:bg-amber-950/40 font-semibold text-amber-800 dark:text-amber-300'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <MapPin
                            className={`w-3.5 h-3.5 shrink-0 ${
                              p.category === 'History' ? 'text-rose-500' : 'text-emerald-500'
                            }`}
                          />
                          <span className="truncate">
                            {quizMode ? `${p.category} Pin (${p.subType})` : p.name}
                          </span>
                        </span>
                        <span className="text-[11px] text-slate-400 shrink-0">{p.state}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* History, Geography, Pol Sci, Economics Structured Notes */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {disciplineChapters.map((ch) => (
            <div
              key={ch.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
            >
              <div className="h-1 w-full bg-amber-500" />
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{ch.number} · {ch.unit}</span>
                  <span className="font-mono-num font-semibold text-amber-700 dark:text-amber-400">{ch.weightage}</span>
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{ch.title}</h2>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{ch.detailedNotes}</p>
                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {ch.quickRevisionBullets.map((b, idx) => (
                    <div key={idx} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
