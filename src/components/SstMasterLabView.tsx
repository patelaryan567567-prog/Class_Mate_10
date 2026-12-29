import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Eye,
  EyeOff,
  HelpCircle,
  MapPin,
  PlusCircle,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { SST_CHAPTER_PRACTICE } from '../data/sstChapterPractice';
import { INDIA_RIVERS, INDIA_STATE_REGIONS, SST_MAP_LOCATIONS } from '../data/sstMapsData';
import { SstChapterPracticePanel } from './SstChapterPracticePanel';
import type { ChapterItem, MapLocationPin, MistakeCategory } from '../types/boardmate';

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

interface PlacedPoint {
  x: number;
  y: number;
}

interface PointEvaluation {
  pin: MapLocationPin;
  placed: PlacedPoint | null;
  distanceKm: number;
  accuracyPct: number;
  isCorrect: boolean;
  rating: string;
  tone: 'emerald' | 'amber' | 'rose';
}

const BEST_ACC_KEY = 'boardmate10_sst_best_acc_v1';
const KM_PER_SVG_X = 4.38; // 1° lon (~103.2 km at 22°N) / 23.55 SVG px
const KM_PER_SVG_Y = 4.35; // 1° lat (~110.57 km) / 25.4 SVG px

function evaluatePlacement(pin: MapLocationPin, placed: PlacedPoint | null): PointEvaluation {
  if (!placed) {
    return {
      pin,
      placed: null,
      distanceKm: 0,
      accuracyPct: 0,
      isCorrect: false,
      rating: 'Not Marked',
      tone: 'rose',
    };
  }
  const dx = (placed.x - pin.x) * KM_PER_SVG_X;
  const dy = (placed.y - pin.y) * KM_PER_SVG_Y;
  const km = Math.round(Math.hypot(dx, dy));

  let accuracyPct = 0;
  let rating = 'Far';
  let tone: 'emerald' | 'amber' | 'rose' = 'rose';

  if (km <= 50) {
    accuracyPct = 100;
    rating = 'Exact!';
    tone = 'emerald';
  } else if (km <= 110) {
    accuracyPct = Math.round(99 - ((km - 50) / 60) * 9);
    rating = 'Spot On!';
    tone = 'emerald';
  } else if (km <= 220) {
    accuracyPct = Math.round(89 - ((km - 110) / 110) * 14);
    rating = 'Very Close';
    tone = 'emerald';
  } else if (km <= 380) {
    accuracyPct = Math.round(74 - ((km - 220) / 160) * 24);
    rating = 'Close';
    tone = 'amber';
  } else if (km <= 700) {
    accuracyPct = Math.round(49 - ((km - 380) / 320) * 24);
    rating = 'Off';
    tone = 'rose';
  } else {
    accuracyPct = Math.max(0, Math.round(25 * (1 - (km - 700) / 1000)));
    rating = 'Far';
    tone = 'rose';
  }

  return {
    pin,
    placed,
    distanceKm: km,
    accuracyPct,
    isCorrect: km <= 220,
    rating,
    tone,
  };
}

export function SstMasterLabView({ onAddMistake, onToast }: SstMasterLabViewProps) {
  const [subView, setSubView] = useState<'map-lab' | 'History' | 'Geography' | 'Political Science' | 'Economics'>('map-lab');
  const [practiceChapter, setPracticeChapter] = useState<ChapterItem | null>(null);

  const [mapLayer, setMapLayer] = useState<'political' | 'physical' | 'blank'>('political');
  const [pinFilter, setPinFilter] = useState<'All' | 'History' | 'Geography'>('All');
  const [pinQuery, setPinQuery] = useState('');
  const [selectedPin, setSelectedPin] = useState<MapLocationPin>(SST_MAP_LOCATIONS[3]); // Champaran default
  const [hoveredRegionName, setHoveredRegionName] = useState<string | null>(null);
  const [showStateLabels, setShowStateLabels] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);
  const [mobileChecklistOpen, setMobileChecklistOpen] = useState(false);

  // Standard Pin-Tap Quiz Mode State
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

  // Pure Blank Map Point & Check Mode State
  const [pointerMode, setPointerMode] = useState(false);
  const [pointerSetLabel, setPointerSetLabel] = useState('Random 5');
  const [pointerPins, setPointerPins] = useState<MapLocationPin[]>(() => SST_MAP_LOCATIONS.slice(0, 5));
  const [activePointerIdx, setActivePointerIdx] = useState<number>(0);
  const [placedPoints, setPlacedPoints] = useState<Record<string, PlacedPoint>>({});
  const [pointerChecked, setPointerChecked] = useState(false);
  const [showStateHints, setShowStateHints] = useState(false);
  const [highlightedEvalId, setHighlightedEvalId] = useState<string | null>(null);
  const [loggedMapMistakes, setLoggedMapMistakes] = useState<Record<string, boolean>>({});

  const svgRef = useRef<SVGSVGElement | null>(null);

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

  const startPointerTest = (pins: MapLocationPin[], label: string) => {
    setQuizMode(false);
    setPracticeChapter(null);
    setSubView('map-lab');
    setPointerPins(pins);
    setPointerSetLabel(label);
    setActivePointerIdx(0);
    setPlacedPoints({});
    setPointerChecked(false);
    setHighlightedEvalId(null);
    setLoggedMapMistakes({});
    setPointerMode(true);
    setZoom(1);
    onToast(`Blank Map Test (${label}): select a place & click on the map!`, 'info');
  };

  const startPresetPointerTest = (preset: 'random5' | 'history' | 'dams' | 'all') => {
    if (preset === 'history') {
      startPointerTest(SST_MAP_LOCATIONS.filter((p) => p.category === 'History'), 'History (8)');
    } else if (preset === 'dams') {
      startPointerTest(SST_MAP_LOCATIONS.filter((p) => p.subType === 'Major Dam'), 'Major Dams (8)');
    } else if (preset === 'all') {
      startPointerTest([...SST_MAP_LOCATIONS], `All ${SST_MAP_LOCATIONS.length} Pins`);
    } else {
      const shuffled = [...SST_MAP_LOCATIONS].sort(() => Math.random() - 0.5).slice(0, 5);
      startPointerTest(shuffled, 'Random 5');
    }
  };

  const handleBlankMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!pointerMode || pointerChecked) return;
    const svg = svgRef.current;
    if (!svg) return;
    const currentPin = pointerPins[activePointerIdx];
    if (!currentPin) return;

    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const svgPt = pt.matrixTransform(ctm.inverse());

    const clampedX = Math.max(20, Math.min(780, Math.round(svgPt.x * 10) / 10));
    const clampedY = Math.max(20, Math.min(860, Math.round(svgPt.y * 10) / 10));

    const updated = { ...placedPoints, [currentPin.id]: { x: clampedX, y: clampedY } };
    setPlacedPoints(updated);

    // Auto-advance to next unpointed location
    const nextUnpointed = pointerPins.findIndex((p, idx) => idx > activePointerIdx && !updated[p.id]);
    if (nextUnpointed !== -1) {
      setActivePointerIdx(nextUnpointed);
    } else {
      const anyUnpointed = pointerPins.findIndex((p) => !updated[p.id]);
      if (anyUnpointed !== -1) setActivePointerIdx(anyUnpointed);
    }
  };

  const placedCount = pointerPins.filter((p) => Boolean(placedPoints[p.id])).length;

  const evaluations: PointEvaluation[] = useMemo(() => {
    if (!pointerChecked) return [];
    return pointerPins.map((pin) => evaluatePlacement(pin, placedPoints[pin.id] ?? null));
  }, [pointerChecked, pointerPins, placedPoints]);

  const evalSummary = useMemo(() => {
    if (!pointerChecked || evaluations.length === 0) {
      return { correct: 0, total: 0, avgAccuracy: 0 };
    }
    const correct = evaluations.filter((ev) => ev.isCorrect).length;
    const avgAccuracy = Math.round(
      evaluations.reduce((sum, ev) => sum + ev.accuracyPct, 0) / evaluations.length
    );
    return { correct, total: evaluations.length, avgAccuracy };
  }, [pointerChecked, evaluations]);

  const handleCheckPointerAccuracy = () => {
    if (placedCount === 0) {
      onToast('Click on the blank map to place at least one point first.', 'warning');
      return;
    }
    setPointerChecked(true);
    const results = pointerPins.map((pin) => evaluatePlacement(pin, placedPoints[pin.id] ?? null));
    const avg = Math.round(results.reduce((s, r) => s + r.accuracyPct, 0) / results.length);
    const hits = results.filter((r) => r.isCorrect).length;
    if (avg > bestAccuracy) {
      setBestAccuracy(avg);
      try {
        localStorage.setItem(BEST_ACC_KEY, String(avg));
      } catch {
        // ignore storage quota errors
      }
    }
    onToast(`Checked! ${hits}/${results.length} close/exact · ${avg}% average accuracy`, avg >= 75 ? 'success' : 'info');
  };

  const handleLogPointerMistake = (ev: PointEvaluation) => {
    if (loggedMapMistakes[ev.pin.id]) return;
    setLoggedMapMistakes((prev) => ({ ...prev, [ev.pin.id]: true }));
    onAddMistake({
      subject: 'Social Science',
      chapter: 'SST Map Work (Blank Map Test)',
      question: `Point ${ev.pin.name} on the Blank Map of India`,
      attemptedAnswer: ev.placed ? `~${ev.distanceKm} km off (${ev.accuracyPct}% accurate)` : 'Not marked',
      correctAnswer: `${ev.pin.name} (${ev.pin.state})`,
      category: 'Incorrect map location',
      explanation: ev.pin.examNote,
    });
    onToast(`${ev.pin.name} added to Mistake Book.`, 'success');
  };

  const startQuizMode = (category: 'All' | 'History' | 'Geography') => {
    setPointerMode(false);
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
    if (pointerMode) return;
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
    setZoom((z) => Math.min(2, Math.max(1, +(z + delta).toFixed(2))));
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
              Calibrated Survey of India map with {SST_MAP_LOCATIONS.length} board pins, pure Blank Map accuracy test, and solo practice for every SST chapter.
            </p>
          </div>
          {bestAccuracy > 0 && (
            <div className="rounded-xl bg-white/15 backdrop-blur-sm px-3.5 py-2 text-xs">
              <div className="text-amber-100 text-[10px] uppercase tracking-wider font-semibold">Best Accuracy</div>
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
              onClick={() => {
                setSubView(t.id as typeof subView);
                setPracticeChapter(null);
              }}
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
                {pointerMode ? (
                  <div className="px-3 py-1.5 rounded-lg bg-cyan-950/70 border border-cyan-500/50 text-xs truncate max-w-full">
                    <span className="text-cyan-300 font-semibold">Blank Map Test · </span>
                    <span className="text-white font-semibold">
                      {pointerChecked
                        ? `${evalSummary.correct}/${evalSummary.total} Correct (${evalSummary.avgAccuracy}% Avg)`
                        : pointerPins[activePointerIdx]
                          ? `Click map for #${activePointerIdx + 1}: ${pointerPins[activePointerIdx].name}`
                          : 'All points placed!'}
                    </span>
                  </div>
                ) : (
                  <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs truncate max-w-full">
                    <span className="text-slate-400">Location: </span>
                    <span className="font-semibold text-white">
                      {quizMode && currentPromptPin && quizStatus !== 'done'
                        ? `Find ${currentPromptPin.name}`
                        : `${selectedPin.name} · ${selectedPin.state}`}
                    </span>
                  </div>
                )}
                {hoveredRegionName && !quizMode && !pointerMode && (
                  <div className="no-print hidden sm:block px-2.5 py-1.5 rounded-lg bg-blue-950/70 border border-blue-800/70 text-xs text-blue-200 font-medium">
                    {hoveredRegionName}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {!pointerMode && (
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 font-mono-num">
                    Streak <strong className="text-blue-400">{quizStreak}x</strong> ·{' '}
                    <strong className="text-emerald-400">{accuracyPct}%</strong>
                  </div>
                )}

                {!pointerMode ? (
                  <button
                    type="button"
                    onClick={() => startPresetPointerTest('random5')}
                    className="no-print min-h-[36px] px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Crosshair className="w-3.5 h-3.5" /> Blank Map Test
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPointerMode(false);
                      setPointerChecked(false);
                      setHighlightedEvalId(null);
                    }}
                    className="no-print min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Exit Blank Test
                  </button>
                )}

                {!pointerMode && (
                  !quizMode ? (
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
                  )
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

            {/* Layer, Labels & Zoom Controls (Hidden clutter in Blank Map Test mode — keep zoom only!) */}
            {!pointerMode ? (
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
                      {cat === 'History'
                        ? `History (${SST_MAP_LOCATIONS.filter((p) => p.category === 'History').length})`
                        : cat === 'Geography'
                          ? `Geo (${SST_MAP_LOCATIONS.filter((p) => p.category === 'Geography').length})`
                          : `All (${SST_MAP_LOCATIONS.length})`}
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
            ) : (
              <div className="no-print px-3 sm:px-4 py-2 border-b border-slate-800/80 flex items-center justify-between gap-2 text-[11px] bg-[#0E1626]">
                <span className="text-slate-300">
                  {pointerChecked
                    ? 'Dashed lines show distance from your click to the exact location.'
                    : 'Pure blank map — tap directly on the map to mark each location.'}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => stepZoom(-0.35)}
                    disabled={zoom <= 1}
                    aria-label="Zoom out map"
                    className="p-1 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-num text-[11px] text-slate-300 w-9 text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => stepZoom(0.35)}
                    disabled={zoom >= 2}
                    aria-label="Zoom in map"
                    className="p-1 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Quiz Banner */}
            {quizMode && !pointerMode && (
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
                <svg
                  ref={svgRef}
                  viewBox="0 0 800 880"
                  onClick={handleBlankMapClick}
                  className={`w-full h-auto max-h-[650px] mx-auto select-none ${
                    pointerMode && !pointerChecked ? 'cursor-crosshair' : ''
                  }`}
                >
                  <defs>
                    <pattern id="indiaLatLonGrid" width="47" height="50.8" patternUnits="userSpaceOnUse">
                      <path d="M 47 0 L 0 0 0 50.8" fill="none" stroke="#182236" strokeWidth="0.9" />
                    </pattern>
                    <filter id="indiaCoastGlow" x="-5%" y="-5%" width="110%" height="110%">
                      <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#1e40af" floodOpacity="0.28" />
                    </filter>
                  </defs>

                  <rect width="800" height="880" fill="#0B1220" rx="10" />
                  {!pointerMode && (
                    <rect width="800" height="880" fill="url(#indiaLatLonGrid)" rx="10" />
                  )}

                  {/* Subtle Tropic of Cancer guide (hidden in Blank Map Test mode) */}
                  {!pointerMode && (
                    <>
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
                    </>
                  )}

                  {/* Water Body Labels (hidden in Blank Map Test mode) */}
                  {!pointerMode && (
                    <g className="pointer-events-none" fill="#38bdf8" fillOpacity="0.42" fontWeight="600" letterSpacing="2">
                      <text x="115" y="575" fontSize="12" transform="rotate(-18 115 575)">ARABIAN SEA</text>
                      <text x="520" y="585" fontSize="12" transform="rotate(14 520 585)">BAY OF BENGAL</text>
                      <text x="395" y="838" fontSize="12.5" textAnchor="middle">INDIAN OCEAN</text>
                    </g>
                  )}

                  {/* Survey of India States & UTs */}
                  <g filter="url(#indiaCoastGlow)">
                    {INDIA_STATE_REGIONS.map((region) => {
                      const isBlank = pointerMode || mapLayer === 'blank';
                      const isPhysical = !pointerMode && mapLayer === 'physical';
                      const isHovered = !pointerMode && hoveredRegionName === region.name;

                      let fillColor = '#172540';
                      if (isBlank) {
                        fillColor = pointerMode ? '#142038' : '#151e30';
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
                        !pointerMode &&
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
                          onMouseEnter={() => {
                            if (!pointerMode) setHoveredRegionName(region.name);
                          }}
                          onMouseLeave={() => {
                            if (!pointerMode) setHoveredRegionName(null);
                          }}
                        >
                          <path
                            d={region.d}
                            fill={isHovered ? '#2563EB' : fillColor}
                            fillOpacity={isHovered ? 0.55 : 0.96}
                            stroke={isHovered ? '#93c5fd' : pointerMode ? '#64748b' : '#475569'}
                            strokeWidth={isHovered ? 1.8 : 1.05}
                            strokeLinejoin="round"
                            className={`transition-colors duration-150 ${pointerMode ? '' : 'cursor-pointer'}`}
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

                  {/* Island Brackets (hidden in Blank Map Test mode) */}
                  {!pointerMode && (
                    <g fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="3 3">
                      <rect x="615" y="618" width="66" height="212" rx="6" />
                      <rect x="135" y="665" width="44" height="125" rx="6" />
                    </g>
                  )}

                  {/* Major Rivers Overlay in Physical Mode */}
                  {!pointerMode && mapLayer === 'physical' && (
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

                  {/* Compass Rose (hidden in Blank Map Test mode) */}
                  {!pointerMode && (
                    <g transform="translate(730, 82)" className="pointer-events-none">
                      <circle cx="0" cy="0" r="16" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                      <path d="M0,-12 L4,3 L0,0 L-4,3 Z" fill="#60a5fa" />
                      <text x="0" y="-19" fontSize="9.5" fontWeight="700" fill="#94a3b8" textAnchor="middle">
                        N
                      </text>
                    </g>
                  )}

                  {/* STANDARD MODE PINS */}
                  {!pointerMode &&
                    visiblePins.map((pin) => {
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

                  {/* BLANK MAP TEST: USER-PLACED PINS (Before Checking) */}
                  {pointerMode &&
                    !pointerChecked &&
                    pointerPins.map((pin, idx) => {
                      const pt = placedPoints[pin.id];
                      if (!pt) return null;
                      const isActive = idx === activePointerIdx;
                      return (
                        <g key={pin.id} className="pointer-events-none">
                          {isActive && (
                            <circle cx={pt.x} cy={pt.y} r="15" fill="#38bdf8" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="1.5" />
                          )}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="10"
                            fill={isActive ? '#06b6d4' : '#f59e0b'}
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                          <text
                            x={pt.x}
                            y={pt.y + 3.5}
                            fontSize="10"
                            fontWeight="800"
                            fill="#0f172a"
                            textAnchor="middle"
                          >
                            {idx + 1}
                          </text>
                        </g>
                      );
                    })}

                  {/* BLANK MAP TEST: ACCURACY REVEAL (After Checking) */}
                  {pointerMode &&
                    pointerChecked &&
                    evaluations.map((ev, idx) => {
                      const isHighlighted = highlightedEvalId === ev.pin.id;
                      const dimmed = highlightedEvalId !== null && !isHighlighted;
                      const strokeColor =
                        ev.tone === 'emerald' ? '#10b981' : ev.tone === 'amber' ? '#f59e0b' : '#f43f5e';
                      return (
                        <g key={ev.pin.id} opacity={dimmed ? 0.25 : 1} className="pointer-events-none">
                          {/* Dashed line between user click and actual location */}
                          {ev.placed && (
                            <line
                              x1={ev.placed.x}
                              y1={ev.placed.y}
                              x2={ev.pin.x}
                              y2={ev.pin.y}
                              stroke={strokeColor}
                              strokeWidth={isHighlighted ? '2.5' : '1.7'}
                              strokeDasharray="5 4"
                            />
                          )}
                          {/* True location (emerald dot) */}
                          <circle
                            cx={ev.pin.x}
                            cy={ev.pin.y}
                            r={isHighlighted ? 9 : 6.5}
                            fill="#10b981"
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                          <text
                            x={ev.pin.x + (ev.pin.labelDx ?? 9)}
                            y={ev.pin.y + (ev.pin.labelDy ?? 4)}
                            fontSize={isHighlighted ? '11' : '9.5'}
                            fontWeight="700"
                            fill="#a7f3d0"
                            textAnchor={ev.pin.labelAnchor ?? 'start'}
                            stroke="#0b1220"
                            strokeWidth="3"
                            paintOrder="stroke"
                          >
                            {idx + 1}. {ev.pin.name}
                          </text>

                          {/* User's placed marker */}
                          {ev.placed && (
                            <>
                              <circle
                                cx={ev.placed.x}
                                cy={ev.placed.y}
                                r={isHighlighted ? 10 : 8}
                                fill={strokeColor}
                                stroke="#ffffff"
                                strokeWidth="1.8"
                              />
                              <text
                                x={ev.placed.x}
                                y={ev.placed.y + 3.2}
                                fontSize="9"
                                fontWeight="800"
                                fill="#0f172a"
                                textAnchor="middle"
                              >
                                {idx + 1}
                              </text>
                            </>
                          )}
                        </g>
                      );
                    })}
                </svg>
              </div>
            </div>

            {/* Map Key Footer (minimal in Blank Map Test mode) */}
            {!pointerMode ? (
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
            ) : (
              pointerChecked && (
                <div className="px-4 py-2.5 border-t border-slate-800 bg-[#101829] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Exact Location
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Close (~220–380 km)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Off (&gt;380 km)
                    </span>
                  </div>
                  <span className="text-slate-400">Tap any result row to highlight</span>
                </div>
              )
            )}
          </div>

          {/* RIGHT SIDEBAR: Either Blank Map Pointer Checklist OR Standard Pin Detail */}
          <div className="lg:col-span-4 space-y-4">
            {pointerMode ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                <div className="h-1.5 w-full bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500" />
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Crosshair className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                        Point &amp; Check List
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Set: <strong>{pointerSetLabel}</strong> · Select an item, then click on the blank map.
                      </p>
                    </div>
                  </div>

                  {/* Quick Set Switcher */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'random5', label: 'Random 5' },
                      {
                        id: 'history',
                        label: `History (${SST_MAP_LOCATIONS.filter((p) => p.category === 'History').length})`,
                      },
                      {
                        id: 'dams',
                        label: `Dams (${SST_MAP_LOCATIONS.filter((p) => p.subType === 'Major Dam').length})`,
                      },
                      { id: 'all', label: `All (${SST_MAP_LOCATIONS.length})` },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => startPresetPointerTest(s.id as 'random5' | 'history' | 'dams' | 'all')}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                          pointerSetLabel.toLowerCase().includes(s.label.split(' ')[0].toLowerCase())
                            ? 'bg-cyan-50 dark:bg-cyan-950/50 border-cyan-400 text-cyan-800 dark:text-cyan-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  {/* Overall Accuracy Score Banner (after checking) */}
                  {pointerChecked && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          {evalSummary.correct}/{evalSummary.total} Correct
                        </span>
                        <span
                          className={`text-base font-extrabold font-mono-num ${
                            evalSummary.avgAccuracy >= 75
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : evalSummary.avgAccuracy >= 50
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {evalSummary.avgAccuracy}% Avg
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        Within ~220 km counts as correct since exact pixel clicks on a small map are tough — every pin shows your exact closeness below.
                      </p>
                    </div>
                  )}

                  {/* Hint toggle (before check) */}
                  {!pointerChecked && (
                    <div className="flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => setShowStateHints((h) => !h)}
                        className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300 font-medium"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        {showStateHints ? 'Hide State Hints' : 'Show State Hints'}
                      </button>
                      <span className="font-mono-num text-[11px] text-slate-500">
                        {placedCount}/{pointerPins.length} marked
                      </span>
                    </div>
                  )}

                  {/* Numbered Items to Point */}
                  <div className="max-h-[380px] overflow-y-auto space-y-2 pr-0.5">
                    {pointerPins.map((pin, idx) => {
                      const pt = placedPoints[pin.id];
                      const isActive = !pointerChecked && idx === activePointerIdx;
                      const ev = pointerChecked ? evaluations[idx] : null;
                      const isHl = pointerChecked && highlightedEvalId === pin.id;

                      return (
                        <div
                          key={pin.id}
                          onClick={() => {
                            if (pointerChecked) {
                              setHighlightedEvalId((prev) => (prev === pin.id ? null : pin.id));
                            } else {
                              setActivePointerIdx(idx);
                            }
                          }}
                          className={`rounded-xl border p-2.5 text-xs transition-all cursor-pointer ${
                            isActive
                              ? 'border-cyan-500 bg-cyan-50/70 dark:bg-cyan-950/40 ring-1 ring-cyan-400'
                              : isHl
                                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-1 ring-emerald-400'
                                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2 min-w-0">
                              <span
                                className={`w-5 h-5 rounded-full text-[10px] font-extrabold font-mono-num flex items-center justify-center shrink-0 mt-0.5 ${
                                  ev
                                    ? ev.tone === 'emerald'
                                      ? 'bg-emerald-500 text-white'
                                      : ev.tone === 'amber'
                                        ? 'bg-amber-500 text-slate-950'
                                        : 'bg-rose-500 text-white'
                                    : pt
                                      ? 'bg-amber-500 text-slate-950'
                                      : isActive
                                        ? 'bg-cyan-600 text-white'
                                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 dark:text-white leading-tight">
                                  {pin.name}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                  {pin.category} · {pin.subType}
                                  {(showStateHints || pointerChecked) && ` · ${pin.state}`}
                                </div>
                              </div>
                            </div>

                            {!pointerChecked && pt && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPlacedPoints((prev) => {
                                    const copy = { ...prev };
                                    delete copy[pin.id];
                                    return copy;
                                  });
                                  setActivePointerIdx(idx);
                                }}
                                title="Clear this point"
                                className="p-1 rounded-md text-slate-400 hover:text-rose-600 shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {ev && (
                            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              <span
                                className={`font-bold font-mono-num ${
                                  ev.tone === 'emerald'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : ev.tone === 'amber'
                                      ? 'text-amber-700 dark:text-amber-400'
                                      : 'text-rose-700 dark:text-rose-400'
                                }`}
                              >
                                {ev.placed
                                  ? `${ev.accuracyPct}% · ${ev.rating} (~${ev.distanceKm} km off)`
                                  : 'Not marked (0%)'}
                              </span>
                              {ev.accuracyPct < 75 && (
                                <button
                                  type="button"
                                  disabled={Boolean(loggedMapMistakes[ev.pin.id])}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleLogPointerMistake(ev);
                                  }}
                                  className="px-2 py-0.5 rounded-md border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-semibold inline-flex items-center gap-1 disabled:opacity-60"
                                >
                                  <PlusCircle className="w-3 h-3" />
                                  {loggedMapMistakes[ev.pin.id] ? 'Saved' : 'Mistake Book'}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Primary Action Buttons */}
                  {!pointerChecked ? (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={placedCount === 0}
                        onClick={handleCheckPointerAccuracy}
                        className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Check Accuracy ({placedCount}/{pointerPins.length})
                      </button>
                      {placedCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPlacedPoints({});
                            setActivePointerIdx(0);
                          }}
                          className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setPlacedPoints({});
                          setPointerChecked(false);
                          setActivePointerIdx(0);
                          setHighlightedEvalId(null);
                          setLoggedMapMistakes({});
                        }}
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Retry Same Set
                      </button>
                      <button
                        type="button"
                        onClick={() => startPresetPointerTest('random5')}
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        New Random 5
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      ) : practiceChapter ? (
        /* Solo Chapter Practice View */
        <SstChapterPracticePanel
          chapter={practiceChapter}
          onBack={() => setPracticeChapter(null)}
          onStartChapterMapTest={(pins, label) => startPointerTest(pins, label)}
          onAddMistake={onAddMistake}
          onToast={onToast}
        />
      ) : (
        /* History, Geography, Pol Sci, Economics Structured Chapter Cards with Solo Practice Buttons */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {disciplineChapters.map((ch) => {
            const pData = SST_CHAPTER_PRACTICE[ch.id];
            const mapPinsForCh = pData?.mapPinFilter
              ? SST_MAP_LOCATIONS.filter(pData.mapPinFilter)
              : [];
            const mcqCount = pData?.mcqs.length ?? ch.mcqs.length;
            return (
              <div
                key={ch.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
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
                    {mapPinsForCh.length > 0 && (
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F2942] dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-900/60 px-2 py-0.5 rounded-lg w-fit">
                        <MapPin className="w-3 h-3" />
                        CBSE Map Work: {mapPinsForCh.length} locations included in practice
                      </div>
                    )}
                  </div>
                </div>

                {/* Per-Chapter Practice Action Footer */}
                <div className="px-5 pb-5 pt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPracticeChapter(ch)}
                    className="flex-1 min-h-[38px] px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <Target className="w-3.5 h-3.5" />
                    Practice Chapter ({mcqCount} Qs)
                  </button>
                  {mapPinsForCh.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        startPointerTest(mapPinsForCh, pData?.mapFilterLabel ?? ch.title)
                      }
                      className="min-h-[38px] px-3 py-2 rounded-xl bg-[#0F2942] hover:bg-[#173B5E] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <Crosshair className="w-3.5 h-3.5 text-cyan-300" />
                      Map ({mapPinsForCh.length})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
