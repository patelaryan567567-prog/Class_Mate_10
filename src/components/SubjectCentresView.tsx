import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Atom,
  Calculator,
  CheckCircle2,
  FileText,
  FlaskConical,
  Microscope,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { MathContent } from './MathContent';
import type { StudentProfile } from '../types/boardmate';

interface SubjectCentresViewProps {
  centre: 'maths-centre' | 'science-centre' | 'english-centre';
  profile: StudentProfile;
  onToast: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

interface ChemicalEquation {
  id: string;
  title: string;
  parts: [string, string, string, string];
  answer: [number, number, number, number];
  hint: string;
  // Atom count vectors per part (part0, part1, part2, part3)
  atoms: Record<string, [number, number, number, number]>;
}

const CHEMICAL_EQUATIONS_DRILL: ChemicalEquation[] = [
  {
    id: 'eq1',
    title: 'Steam on heated Iron',
    parts: ['Fe', 'H₂O', 'Fe₃O₄', 'H₂'],
    answer: [3, 4, 1, 4],
    hint: 'Balance O first (4 in Fe₃O₄), then H, then Fe.',
    atoms: { Fe: [1, 0, 3, 0], H: [0, 2, 0, 2], O: [0, 1, 4, 0] },
  },
  {
    id: 'eq2',
    title: 'Thermal Decomposition of Lead Nitrate',
    parts: ['Pb(NO₃)₂', 'PbO', 'NO₂', 'O₂'],
    answer: [2, 2, 4, 1],
    hint: 'Brown fumes of NO₂ are evolved along with yellow PbO.',
    atoms: { Pb: [1, 1, 0, 0], N: [2, 0, 1, 0], O: [6, 1, 2, 2] },
  },
  {
    id: 'eq3',
    title: 'Photosynthesis Reaction',
    parts: ['CO₂', 'H₂O', 'C₆H₁₂O₆', 'O₂'],
    answer: [6, 6, 1, 6],
    hint: 'Net balanced reaction using 6 molecules of CO₂ and H₂O.',
    atoms: { C: [1, 0, 6, 0], H: [0, 2, 12, 0], O: [2, 1, 6, 2] },
  },
  {
    id: 'eq4',
    title: 'Combustion of Methane',
    parts: ['CH₄', 'O₂', 'CO₂', 'H₂O'],
    answer: [1, 2, 1, 2],
    hint: 'Balance H using 2 H₂O, then count total O atoms on the right.',
    atoms: { C: [1, 0, 1, 0], H: [4, 0, 0, 2], O: [0, 2, 2, 1] },
  },
  {
    id: 'eq5',
    title: 'Zinc + Dilute Sulphuric Acid',
    parts: ['Zn', 'H₂SO₄', 'ZnSO₄', 'H₂'],
    answer: [1, 1, 1, 1],
    hint: 'Single displacement reaction — check if already balanced!',
    atoms: { Zn: [1, 0, 1, 0], H: [0, 2, 0, 2], S: [0, 1, 1, 0], O: [0, 4, 4, 0] },
  },
  {
    id: 'eq6',
    title: 'Calcium Hydroxide + Carbon Dioxide',
    parts: ['Ca(OH)₂', 'CO₂', 'CaCO₃', 'H₂O'],
    answer: [1, 1, 1, 1],
    hint: 'Turns limewater milky due to insoluble white CaCO₃ precipitate.',
    atoms: { Ca: [1, 0, 1, 0], C: [0, 1, 1, 0], H: [2, 0, 0, 2], O: [2, 2, 3, 1] },
  },
];

const BIOLOGY_DIAGRAM_PARTS = [
  { id: 'bowman', label: 'Bowman’s Capsule', x: 74, y: 66, role: 'Cup-shaped structure enclosing glomerulus for ultrafiltration.' },
  { id: 'glomerulus', label: 'Glomerulus', x: 96, y: 66, role: 'Tuft of blood capillaries filtering water, glucose, salts, and urea.' },
  { id: 'tubule', label: 'Tubular Part (PCT/Loop/DCT)', x: 200, y: 128, role: 'Selective reabsorption of glucose, amino acids, and useful water.' },
  { id: 'collecting', label: 'Collecting Duct', x: 300, y: 86, role: 'Collects final urine and channels it toward the ureter.' },
];

const ENGLISH_PROMPTS = [
  {
    type: 'Formal Letter to the Editor',
    text: 'Write a letter in 100–120 words to the Editor of a national daily highlighting the urgent need for safe bicycle lanes near schools.',
  },
  {
    type: 'Formal Letter of Complaint / Order / Enquiry',
    text: 'You are Ananya/Arjun of Sector 14, Noida. Write a complaint letter in 100–120 words to the Manager of Bright Electronics regarding a defective tablet delivered last week.',
  },
  {
    type: 'Analytical Paragraph (Data / Chart / SWOT)',
    text: 'A school Eco-Club replaced single-use plastic bottles with steel corridor dispensers. Strengths: cuts plastic waste 80%. Weaknesses: high setup cost & filter checks. Opportunities: CSR sponsorship. Threats: tap misuse during recess. Analyse in 100–120 words.',
  },
];

const GRAMMAR_QUESTIONS = [
  {
    q: 'Neither of the two brothers ____ present at the ceremony yesterday. (was / were)',
    ans: 'was',
    hint: '"Neither" takes a singular verb.',
  },
  {
    q: 'He said to me, "Are you preparing for the boards?" → He asked me ____ preparing for the boards.',
    ans: 'if I was',
    hint: 'Reported yes/no question uses "if/whether" + statement word order.',
  },
  {
    q: 'You ____ wear a seatbelt while driving; it is mandatory by law. (must / might)',
    ans: 'must',
    hint: '"must" expresses legal obligation.',
  },
  {
    q: 'Each of the participants ____ received a digital certificate. (has / have)',
    ans: 'has',
    hint: '"Each" is always singular.',
  },
  {
    q: 'Saira was disappointed because there was ____ food left for the guests. (little / few)',
    ans: 'little',
    hint: '"food" is uncountable, so use "little".',
  },
  {
    q: 'By the time the rescue team arrived, the hikers ____ a shelter. (had built / have built)',
    ans: 'had built',
    hint: 'Earlier past action takes past perfect tense.',
  },
  {
    q: 'Error correction — "The team of scientists were praised by the minister." Write the corrected verb.',
    ans: 'was',
    hint: 'Subject is singular collective noun "The team".',
  },
  {
    q: 'The botanist ____ developed the drought-resistant millet spoke at assembly. (who / which)',
    ans: 'who',
    hint: 'Use relative pronoun "who" for people.',
  },
];

export function SubjectCentresView({ centre, profile, onToast }: SubjectCentresViewProps) {
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  // Maths Centre State
  const [mathTrackView, setMathTrackView] = useState<'standard' | 'basic'>(profile.mathTrack);
  const [quadA, setQuadA] = useState(1);
  const [quadB, setQuadB] = useState(-2);
  const [quadC, setQuadC] = useState(-3);
  const [mathProblem, setMathProblem] = useState('');
  const [mathImgBase64, setMathImgBase64] = useState('');
  const [mathImgMime, setMathImgMime] = useState('');
  const [answerWritingMode, setAnswerWritingMode] = useState(true);
  const [mathSolution, setMathSolution] = useState('');
  const [mathError, setMathError] = useState('');
  const [mathLoading, setMathLoading] = useState(false);

  // Science Centre State
  const [scienceTab, setScienceTab] = useState<'physics' | 'chemistry' | 'biology'>('physics');
  const [eqIdx, setEqIdx] = useState(0);
  const [eqCoeffs, setEqCoeffs] = useState<[string, string, string, string]>(['1', '1', '1', '1']);
  const [eqResult, setEqResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [bioTargetIdx, setBioTargetIdx] = useState(0);
  const [bioFeedback, setBioFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [bioScore, setBioScore] = useState({ right: 0, tries: 0 });
  const [focalCm, setFocalCm] = useState(-20);
  const [objCm, setObjCm] = useState(-35);

  // English Centre State
  const [engTab, setEngTab] = useState<'writing' | 'grammar' | 'literature'>('writing');
  const [writingType, setWritingType] = useState(ENGLISH_PROMPTS[0].type);
  const [writingPrompt, setWritingPrompt] = useState(ENGLISH_PROMPTS[0].text);
  const [studentWriting, setStudentWriting] = useState('');
  const [writingEval, setWritingEval] = useState<{
    indicativeScore: number;
    maxScore: number;
    wordCountAssessment: string;
    formatFeedback: string;
    contentFeedback: string;
    grammarAndExpression: string;
    improvedVersion: string;
  } | null>(null);
  const [writingError, setWritingError] = useState('');
  const [writingLoading, setWritingLoading] = useState(false);
  const [grammarAnswers, setGrammarAnswers] = useState<Record<number, string>>({});
  const [grammarChecked, setGrammarChecked] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d && typeof d.aiConfigured === 'boolean') {
          setAiConfigured(d.aiConfigured);
        }
      })
      .catch(() => {
        if (active) setAiConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  // Quadratic SVG Curve Path + Roots + Vertex
  const quadMath = useMemo(() => {
    const scaleX = 24;
    const scaleY = 12;
    const ox = 160;
    const oy = 115;
    const pts: string[] = [];
    for (let x = -6; x <= 6; x += 0.2) {
      const y = quadA * x * x + quadB * x + quadC;
      const svgX = ox + x * scaleX;
      const svgY = oy - y * scaleY;
      if (svgY >= -40 && svgY <= 270) {
        pts.push(`${svgX.toFixed(1)},${svgY.toFixed(1)}`);
      }
    }
    const disc = quadB * quadB - 4 * quadA * quadC;
    const roots: number[] = [];
    if (quadA !== 0 && disc > 0) {
      roots.push((-quadB - Math.sqrt(disc)) / (2 * quadA), (-quadB + Math.sqrt(disc)) / (2 * quadA));
    } else if (quadA !== 0 && disc === 0) {
      roots.push(-quadB / (2 * quadA));
    }
    const vx = quadA !== 0 ? -quadB / (2 * quadA) : 0;
    const vy = quadA * vx * vx + quadB * vx + quadC;
    return { points: pts.join(' '), disc, roots, vx, vy, ox, oy, scaleX, scaleY };
  }, [quadA, quadB, quadC]);

  const mirrorImageDist = useMemo(() => {
    const denom = 1 / focalCm - 1 / objCm;
    if (Math.abs(denom) < 1e-6) return null;
    return 1 / denom;
  }, [focalCm, objCm]);

  const handleMathImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const comma = res.indexOf(',');
      if (comma !== -1) {
        setMathImgBase64(res.slice(comma + 1));
        setMathImgMime(file.type || 'image/png');
        onToast(`Attached ${file.name}`, 'info');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSolveMath = async () => {
    if (!mathProblem.trim() && !mathImgBase64) {
      onToast('Type a maths question or upload an image first.', 'warning');
      return;
    }
    setMathError('');
    setMathLoading(true);
    try {
      const res = await fetch('/api/ai/math-solver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: mathProblem,
          mathTrack: mathTrackView,
          answerWritingMode,
          fileBase64: mathImgBase64 || undefined,
          fileMimeType: mathImgMime || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.message || 'Could not solve question.';
        setMathError(msg);
        onToast(msg, 'error');
        return;
      }
      setMathSolution(data.solution);
    } catch {
      const netMsg = 'Network error contacting AI Math Solver. Please retry.';
      setMathError(netMsg);
      onToast(netMsg, 'error');
    } finally {
      setMathLoading(false);
    }
  };

  const handleEvaluateWriting = async () => {
    if (studentWriting.trim().length < 20) {
      onToast('Write at least a few sentences before evaluating.', 'warning');
      return;
    }
    setWritingError('');
    setWritingLoading(true);
    try {
      const res = await fetch('/api/ai/evaluate-writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: writingType,
          promptText: writingPrompt,
          studentResponse: studentWriting,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.message || 'Evaluation failed.';
        setWritingError(msg);
        onToast(msg, 'error');
        return;
      }
      setWritingEval(data);
      onToast('Writing feedback ready!', 'success');
    } catch {
      const netMsg = 'Network error evaluating writing. Please retry.';
      setWritingError(netMsg);
      onToast(netMsg, 'error');
    } finally {
      setWritingLoading(false);
    }
  };

  // ==================== MATHS CENTRE ====================
  if (centre === 'maths-centre') {
    const mathChapters = NCERT_CHAPTERS.filter(
      (c) => c.subjectId === (mathTrackView === 'basic' ? 'maths-basic' : 'maths-std')
    );

    return (
      <div className="space-y-6 animate-panel-in">
        <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-transparent dark:from-blue-950/50 dark:via-indigo-950/35 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              Mathematics Preparation Centre
            </h1>
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Interactive parabola &amp; root explorer, step-wise AI Math Solver with photo upload, and complete formula deck.
            </p>
          </div>
          <div className="flex p-1 bg-white/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
            <button
              type="button"
              onClick={() => setMathTrackView('standard')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mathTrackView === 'standard' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Standard (041)
            </button>
            <button
              type="button"
              onClick={() => setMathTrackView('basic')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mathTrackView === 'basic' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Basic (241)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Upgraded Quadratic Explorer */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Quadratic Zeroes Explorer
              </h2>
              <span className="text-xs font-mono-num font-bold text-blue-600 dark:text-blue-400">
                D = {quadMath.disc.toFixed(1)}
              </span>
            </div>

            <svg viewBox="0 0 320 230" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
              {/* Grid lines */}
              {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((gx) => (
                <line
                  key={`gx-${gx}`}
                  x1={quadMath.ox + gx * quadMath.scaleX}
                  y1={0}
                  x2={quadMath.ox + gx * quadMath.scaleX}
                  y2={230}
                  stroke="#94a3b8"
                  strokeOpacity={0.2}
                  strokeWidth={1}
                />
              ))}
              {[-6, -4, -2, 2, 4, 6, 8].map((gy) => (
                <line
                  key={`gy-${gy}`}
                  x1={0}
                  y1={quadMath.oy - gy * quadMath.scaleY}
                  x2={320}
                  y2={quadMath.oy - gy * quadMath.scaleY}
                  stroke="#94a3b8"
                  strokeOpacity={0.2}
                  strokeWidth={1}
                />
              ))}
              {/* Axes */}
              <line x1="0" y1={quadMath.oy} x2="320" y2={quadMath.oy} stroke="#64748b" strokeWidth="1.25" />
              <line x1={quadMath.ox} y1="0" x2={quadMath.ox} y2="230" stroke="#64748b" strokeWidth="1.25" />
              {/* Axis Ticks */}
              {[-4, -2, 2, 4].map((tx) => (
                <text
                  key={`tx-${tx}`}
                  x={quadMath.ox + tx * quadMath.scaleX}
                  y={quadMath.oy + 12}
                  fontSize="8"
                  fill="#64748b"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {tx}
                </text>
              ))}
              {/* Parabola */}
              {quadMath.points && (
                <polyline fill="none" stroke="#2563EB" strokeWidth="2.5" points={quadMath.points} />
              )}
              {/* Vertex dot */}
              {quadMath.oy - quadMath.vy * quadMath.scaleY >= 0 && quadMath.oy - quadMath.vy * quadMath.scaleY <= 230 && (
                <circle
                  cx={quadMath.ox + quadMath.vx * quadMath.scaleX}
                  cy={quadMath.oy - quadMath.vy * quadMath.scaleY}
                  r="4"
                  fill="#D97706"
                  stroke="#fff"
                  strokeWidth="1.2"
                />
              )}
              {/* Real Roots dots */}
              {quadMath.roots.map((r, i) => (
                <g key={`root-${i}`}>
                  <circle
                    cx={quadMath.ox + r * quadMath.scaleX}
                    cy={quadMath.oy}
                    r="4.5"
                    fill="#059669"
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={quadMath.ox + r * quadMath.scaleX}
                    y={quadMath.oy - 8}
                    fontSize="9"
                    fontWeight="bold"
                    fill="#059669"
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    {r.toFixed(1)}
                  </text>
                </g>
              ))}
              <rect x="8" y="8" width="142" height="20" rx="5" fill="#0F2942" fillOpacity="0.9" />
              <text x="14" y="21" fontSize="10.5" fill="#fff" fontFamily="monospace">
                y = {quadA}x² {quadB >= 0 ? `+ ${quadB}` : `- ${Math.abs(quadB)}`}x {quadC >= 0 ? `+ ${quadC}` : `- ${Math.abs(quadC)}`}
              </text>
            </svg>

            <div className="space-y-2.5 text-xs">
              <label className="grid grid-cols-[54px_1fr] items-center gap-3">
                <span className="font-mono-num font-semibold">a = {quadA}</span>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.5}
                  value={quadA}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setQuadA(v === 0 ? (quadA > 0 ? -0.5 : 0.5) : v);
                  }}
                  className="w-full accent-blue-600"
                />
              </label>
              <label className="grid grid-cols-[54px_1fr] items-center gap-3">
                <span className="font-mono-num font-semibold">b = {quadB}</span>
                <input type="range" min={-6} max={6} step={1} value={quadB} onChange={(e) => setQuadB(Number(e.target.value))} className="w-full accent-blue-600" />
              </label>
              <label className="grid grid-cols-[54px_1fr] items-center gap-3">
                <span className="font-mono-num font-semibold">c = {quadC}</span>
                <input type="range" min={-6} max={6} step={1} value={quadC} onChange={(e) => setQuadC(Number(e.target.value))} className="w-full accent-blue-600" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 p-2.5">
                <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">Real Zeroes (Green)</div>
                <div className="font-mono-num font-bold text-slate-900 dark:text-white mt-0.5">
                  {quadMath.roots.length === 0
                    ? 'None'
                    : quadMath.roots.length === 1
                      ? quadMath.roots[0].toFixed(2)
                      : `${quadMath.roots[0].toFixed(2)}, ${quadMath.roots[1].toFixed(2)}`}
                </div>
              </div>
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 p-2.5">
                <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-400">Vertex (Amber)</div>
                <div className="font-mono-num font-bold text-slate-900 dark:text-white mt-0.5">
                  ({quadMath.vx.toFixed(1)}, {quadMath.vy.toFixed(1)})
                </div>
              </div>
            </div>
          </div>

          {/* AI Math Solver */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                AI Math Solver (Board Step-Wise Format)
              </h2>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={answerWritingMode}
                  onChange={(e) => setAnswerWritingMode(e.target.checked)}
                />
                Step-Wise Marks Mode
              </label>
            </div>

            <textarea
              rows={3}
              value={mathProblem}
              onChange={(e) => setMathProblem(e.target.value)}
              placeholder="Type any Class 10 Maths problem (e.g., Prove that (sin A + cosec A)^2 + (cos A + sec A)^2 = 7 + tan^2 A + cot^2 A)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="min-h-[40px] inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                <Upload className="w-3.5 h-3.5" />
                {mathImgBase64 ? 'Image Attached' : 'Upload Problem Photo'}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleMathImageUpload} className="hidden" />
              </label>

              <button
                type="button"
                disabled={mathLoading}
                onClick={handleSolveMath}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                {mathLoading ? 'Solving Step-by-Step...' : 'Solve in Board Format'}
              </button>
            </div>

            {aiConfigured === false && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
                Live AI Math Solver needs <strong>GEMINI_API_KEY</strong> configured in AI Studio{' '}
                <strong>Settings &gt; Secrets</strong>.
              </div>
            )}

            {mathError && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 flex items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <span>{mathError}</span>
                </div>
                <button
                  type="button"
                  disabled={mathLoading}
                  onClick={handleSolveMath}
                  className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" /> Retry
                </button>
              </div>
            )}

            {mathSolution && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 max-h-96 overflow-y-auto">
                <MathContent content={mathSolution} />
              </div>
            )}
          </div>
        </div>

        {/* Formula Library */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mathChapters.map((ch) => (
            <div key={ch.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="h-1 bg-blue-600" />
              <div className="p-4 space-y-2">
                <div className="text-xs text-slate-500 font-mono-num">{ch.number} · {ch.weightage}</div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ch.title}</h3>
                {ch.keyFormulasOrDates.map((f, idx) => (
                  <div key={idx} className="text-xs bg-blue-50/60 dark:bg-slate-800/60 rounded-lg px-2.5 py-1.5">
                    <MathContent content={f} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== SCIENCE CENTRE ====================
  if (centre === 'science-centre') {
    const activeEq = CHEMICAL_EQUATIONS_DRILL[eqIdx];
    const activeBioPart = BIOLOGY_DIAGRAM_PARTS[bioTargetIdx];

    // Ray diagram SVG coordinates (Pole P at x=210, axis y=100, scale: 1cm = 2px)
    const px = 210;
    const py = 100;
    const s = 2.0;
    const fX = px + focalCm * s;
    const cX = px + focalCm * 2 * s;
    const objX = px + objCm * s;
    const objH = 38;
    const mag = mirrorImageDist !== null ? -mirrorImageDist / objCm : null;
    const imgX = mirrorImageDist !== null ? Math.max(20, Math.min(340, px + mirrorImageDist * s)) : null;
    const imgH = mag !== null ? Math.max(-55, Math.min(55, mag * objH)) : null;

    // Live atom balance counts for active chemical equation
    const atomRows = Object.entries(activeEq.atoms).map(([el, mults]) => {
      const n = eqCoeffs.map((c) => Math.max(0, Number(c) || 0));
      const lhs = n[0] * mults[0] + n[1] * mults[1];
      const rhs = n[2] * mults[2] + n[3] * mults[3];
      return { el, lhs, rhs, balanced: lhs > 0 && lhs === rhs };
    });

    return (
      <div className="space-y-6 animate-panel-in">
        <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-gradient-to-r from-emerald-600/10 via-teal-600/10 to-transparent dark:from-emerald-950/50 dark:via-teal-950/35 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Atom className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              Science Preparation Centre (086)
            </h1>
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Live ray diagram optics lab, 6-equation chemical balancer with atom tracker, and Biology nephron quiz.
            </p>
          </div>
          <div className="flex p-1 bg-white/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-x-auto no-scrollbar">
            {[
              { id: 'physics', label: 'Physics', icon: Atom },
              { id: 'chemistry', label: 'Chemistry', icon: FlaskConical },
              { id: 'biology', label: 'Biology', icon: Microscope },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setScienceTab(t.id as typeof scienceTab)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                  scienceTab === t.id ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <t.icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {scienceTab === 'physics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Live Spherical Mirror Ray Diagram Lab
                </h2>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {focalCm < 0 ? 'Concave Mirror' : 'Convex Mirror'}
                </span>
              </div>

              {/* Interactive SVG Ray Diagram */}
              <svg viewBox="0 0 360 200" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
                {/* Principal axis */}
                <line x1="0" y1={py} x2="360" y2={py} stroke="#64748b" strokeWidth="1" strokeDasharray="4 3" />
                {/* Mirror curve */}
                <path
                  d={focalCm < 0 ? `M ${px - 10} 25 Q ${px + 12} ${py} ${px - 10} 175` : `M ${px + 10} 25 Q ${px - 12} ${py} ${px + 10} 175`}
                  fill="none"
                  stroke="#0F2942"
                  strokeWidth="3.5"
                />
                {/* Pole, Focus, Centre */}
                <circle cx={px} cy={py} r="2.5" fill="#0F2942" />
                <text x={px + 4} y={py + 13} fontSize="9" fontWeight="bold" fill="#64748b">P</text>
                {fX > 8 && fX < 352 && (
                  <>
                    <circle cx={fX} cy={py} r="3" fill="#059669" />
                    <text x={fX} y={py + 14} fontSize="9" fontWeight="bold" fill="#059669" textAnchor="middle">F</text>
                  </>
                )}
                {cX > 8 && cX < 352 && (
                  <>
                    <circle cx={cX} cy={py} r="3" fill="#6366f1" />
                    <text x={cX} y={py + 14} fontSize="9" fontWeight="bold" fill="#6366f1" textAnchor="middle">C</text>
                  </>
                )}
                {/* Object Arrow */}
                <line x1={objX} y1={py} x2={objX} y2={py - objH} stroke="#2563EB" strokeWidth="3" />
                <polygon points={`${objX},${py - objH - 6} ${objX - 4},${py - objH + 2} ${objX + 4},${py - objH + 2}`} fill="#2563EB" />
                <text x={objX} y={py - objH - 9} fontSize="9" fontWeight="bold" fill="#2563EB" textAnchor="middle">Obj</text>
                {/* Parallel incident ray */}
                <line x1={objX} y1={py - objH} x2={px} y2={py - objH} stroke="#F59E0B" strokeWidth="1.5" />
                {/* Reflected ray through focus */}
                {imgX !== null && imgH !== null && (
                  <>
                    <line
                      x1={px}
                      y1={py - objH}
                      x2={imgX}
                      y2={py - imgH}
                      stroke="#F59E0B"
                      strokeWidth="1.5"
                      strokeDasharray={mirrorImageDist! > 0 ? '4 2' : undefined}
                    />
                    <line x1={objX} y1={py - objH} x2={px} y2={py} stroke="#10B981" strokeWidth="1.3" />
                    <line
                      x1={px}
                      y1={py}
                      x2={imgX}
                      y2={py - imgH}
                      stroke="#10B981"
                      strokeWidth="1.3"
                      strokeDasharray={mirrorImageDist! > 0 ? '4 2' : undefined}
                    />
                    {/* Image arrow */}
                    <line x1={imgX} y1={py} x2={imgX} y2={py - imgH} stroke="#E11D48" strokeWidth="3" strokeDasharray={mirrorImageDist! > 0 ? '3 2' : undefined} />
                    <text
                      x={imgX}
                      y={imgH >= 0 ? py - imgH - 6 : py - imgH + 12}
                      fontSize="9"
                      fontWeight="bold"
                      fill="#E11D48"
                      textAnchor="middle"
                    >
                      Img
                    </text>
                  </>
                )}
              </svg>

              <div className="space-y-3 text-xs">
                <label className="grid grid-cols-[150px_1fr] items-center gap-3">
                  <span className="font-mono-num">f = {focalCm} cm</span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={5}
                    value={focalCm}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setFocalCm(val === 0 ? (focalCm < 0 ? 5 : -5) : val);
                    }}
                    className="w-full accent-emerald-600"
                  />
                </label>
                <label className="grid grid-cols-[150px_1fr] items-center gap-3">
                  <span className="font-mono-num">u = {objCm} cm</span>
                  <input
                    type="range"
                    min={-60}
                    max={-10}
                    step={5}
                    value={objCm}
                    onChange={(e) => setObjCm(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5">
                  <div className="text-slate-500">Image distance (<em>v</em>)</div>
                  <div className="text-lg font-extrabold font-mono-num text-rose-600 dark:text-rose-400 mt-0.5">
                    {mirrorImageDist === null ? '∞ (At Focus)' : `${mirrorImageDist.toFixed(1)} cm`}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5">
                  <div className="text-slate-500">Magnification (<em>m = −v/u</em>)</div>
                  <div className="text-lg font-extrabold font-mono-num text-slate-900 dark:text-white mt-0.5">
                    {mirrorImageDist === null ? 'Undefined' : (-mirrorImageDist / objCm).toFixed(2)}
                  </div>
                  {mirrorImageDist !== null && (
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                      {mirrorImageDist < 0 ? 'Real & Inverted' : 'Virtual & Erect'}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Physics Board Formula Deck</h2>
              {NCERT_CHAPTERS.filter((c) => c.subDiscipline === 'Physics').map((ch) => (
                <div key={ch.id} className="border-b border-slate-100 dark:border-slate-800 pb-3 last:border-none">
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{ch.number}: {ch.title}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 space-y-1">
                    {ch.keyFormulasOrDates.map((f, i) => (
                      <div key={i} className="bg-slate-50 dark:bg-slate-800/60 rounded px-2.5 py-1.5">
                        <MathContent content={f} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {scienceTab === 'chemistry' && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Chemical Equation Balancer ({eqIdx + 1}/{CHEMICAL_EQUATIONS_DRILL.length})
                </h2>
                <p className="text-xs text-slate-500">{activeEq.title}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEqIdx((i) => (i + 1) % CHEMICAL_EQUATIONS_DRILL.length);
                    setEqCoeffs(['1', '1', '1', '1']);
                    setEqResult('idle');
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Next Equation
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-base font-semibold bg-emerald-50/50 dark:bg-slate-800/70 p-4 rounded-xl border border-emerald-200/70 dark:border-slate-700">
              {[0, 1].map((idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={eqCoeffs[idx]}
                    onChange={(e) => {
                      const next = [...eqCoeffs] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setEqCoeffs(next);
                      setEqResult('idle');
                    }}
                    className="w-12 min-h-[38px] px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-center font-mono-num text-sm"
                  />
                  <span>{activeEq.parts[idx]}</span>
                  {idx === 0 && <span className="mx-1 text-slate-400">+</span>}
                </span>
              ))}
              <span className="mx-2 text-emerald-600 font-bold">→</span>
              {[2, 3].map((idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={eqCoeffs[idx]}
                    onChange={(e) => {
                      const next = [...eqCoeffs] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setEqCoeffs(next);
                      setEqResult('idle');
                    }}
                    className="w-12 min-h-[38px] px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-center font-mono-num text-sm"
                  />
                  <span>{activeEq.parts[idx]}</span>
                  {idx === 2 && <span className="mx-1 text-slate-400">+</span>}
                </span>
              ))}
            </div>

            {/* Live Atom Balance Table */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {atomRows.map((row) => (
                <div
                  key={row.el}
                  className={`rounded-xl border p-2.5 text-center text-xs ${
                    row.balanced
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40'
                      : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30'
                  }`}
                >
                  <div className="font-bold text-slate-900 dark:text-white">{row.el}</div>
                  <div className="font-mono-num text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    LHS {row.lhs} : RHS {row.rhs}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const nums = eqCoeffs.map(Number);
                  const ok = nums.every((n, i) => n === activeEq.answer[i]);
                  setEqResult(ok ? 'correct' : 'wrong');
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Check Balance
              </button>
              {eqResult === 'correct' && (
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Balanced! Conservation of mass satisfied.
                </span>
              )}
              {eqResult === 'wrong' && (
                <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  Not balanced yet. Hint: {activeEq.hint}
                </span>
              )}
            </div>
          </div>
        )}

        {scienceTab === 'biology' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Interactive Nephron Diagram Lab
                  </h2>
                  <p className="text-xs font-mono-num text-slate-500">
                    Score: {bioScore.right}/{bioScore.tries}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBioTargetIdx((i) => (i + 1) % BIOLOGY_DIAGRAM_PARTS.length);
                    setBioFeedback(null);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                >
                  Next Target
                </button>
              </div>
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:text-emerald-200">
                Tap the diagram node for: <strong>{activeBioPart.label}</strong>
              </div>

              <svg viewBox="0 0 360 185" className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                {/* Tubule path */}
                <path d="M90,42 C52,42 52,92 90,92 L155,92 L175,150 L225,150 L240,86 L300,86 L300,162" fill="none" stroke="#2563EB" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                {/* Glomerulus capillary tuft */}
                <circle cx="96" cy="66" r="15" fill="#f43f5e" fillOpacity="0.32" stroke="#e11d48" strokeWidth="2" />
                <text x="198" y="170" fontSize="9" fill="#64748b" textAnchor="middle">Loop of Henle (Tubular Reabsorption)</text>
                {BIOLOGY_DIAGRAM_PARTS.map((p) => (
                  <g
                    key={p.id}
                    className="cursor-pointer"
                    onClick={() => {
                      const ok = p.id === activeBioPart.id;
                      setBioScore((s) => ({ right: s.right + (ok ? 1 : 0), tries: s.tries + 1 }));
                      setBioFeedback({
                        ok,
                        text: ok
                          ? `Correct! ${p.label}: ${p.role}`
                          : `That node is ${p.label}. Try locating ${activeBioPart.label}.`,
                      });
                    }}
                  >
                    <circle cx={p.x} cy={p.y} r="10" fill="#0F2942" stroke="#38BDF8" strokeWidth="2.2" />
                    <circle cx={p.x} cy={p.y} r="3" fill="#38BDF8" />
                  </g>
                ))}
              </svg>
              {bioFeedback && (
                <div
                  className={`rounded-xl px-4 py-2.5 text-xs font-medium flex items-start gap-2 ${
                    bioFeedback.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {bioFeedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{bioFeedback.text}</span>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Biology High-Yield Notes</h3>
              {NCERT_CHAPTERS.filter((c) => c.subDiscipline === 'Biology').map((ch) => (
                <div key={ch.id} className="text-xs border-b border-slate-100 dark:border-slate-800 pb-2.5 last:border-none">
                  <div className="font-bold text-emerald-700 dark:text-emerald-400">{ch.number}: {ch.title}</div>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">{ch.quickRevisionBullets[0]}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== ENGLISH CENTRE ====================
  const wordCount = studentWriting.trim() ? studentWriting.trim().split(/\s+/).length : 0;
  const wordPct = Math.min(100, Math.round((wordCount / 120) * 100));
  const wordStatusClass =
    wordCount >= 100 && wordCount <= 125
      ? 'bg-emerald-500'
      : wordCount > 125
        ? 'bg-rose-500'
        : 'bg-indigo-500';
  const grammarScore = GRAMMAR_QUESTIONS.reduce((sum, g, i) => {
    const val = (grammarAnswers[i] || '').trim().toLowerCase();
    return sum + (val === g.ans.toLowerCase() ? 1 : 0);
  }, 0);

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-gradient-to-r from-indigo-600/10 via-violet-600/10 to-transparent dark:from-indigo-950/50 dark:via-violet-950/35 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            English Preparation Centre (184)
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
            AI Letter &amp; Analytical Paragraph evaluator with word-limit gauge, 8-question Grammar drill, and Literature notes.
          </p>
        </div>

        <div className="flex p-1 bg-white/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-x-auto no-scrollbar">
          {[
            { id: 'writing', label: 'Writing Studio' },
            { id: 'grammar', label: 'Grammar (8)' },
            { id: 'literature', label: 'Literature' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setEngTab(t.id as typeof engTab)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                engTab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {engTab === 'writing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Writing Practice (100–120 Words)
              </h2>
              <span className="text-xs font-mono-num font-bold text-indigo-700 dark:text-indigo-400">
                {wordCount} / 120 words
              </span>
            </div>

            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className={`h-full transition-all ${wordStatusClass}`} style={{ width: `${wordPct}%` }} />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ENGLISH_PROMPTS.map((preset) => (
                <button
                  key={preset.type}
                  type="button"
                  onClick={() => {
                    setWritingType(preset.type);
                    setWritingPrompt(preset.text);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                    writingType === preset.type
                      ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-400 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {preset.type.split(' ')[0]} {preset.type.split(' ')[2] || preset.type.split(' ')[1]}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={writingPrompt}
              onChange={(e) => setWritingPrompt(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />

            <textarea
              rows={8}
              value={studentWriting}
              onChange={(e) => setStudentWriting(e.target.value)}
              placeholder="Write your formal letter or analytical paragraph here..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />

            <button
              type="button"
              disabled={writingLoading}
              onClick={handleEvaluateWriting}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              {writingLoading ? 'Evaluating Rubric...' : 'Evaluate Against CBSE 5M Rubric'}
            </button>

            {aiConfigured === false && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
                AI Writing Evaluator needs <strong>GEMINI_API_KEY</strong> configured in AI Studio{' '}
                <strong>Settings &gt; Secrets</strong>.
              </div>
            )}
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">CBSE Rubric Feedback</h2>
            {writingError && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 flex items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <span>{writingError}</span>
                </div>
                <button
                  type="button"
                  disabled={writingLoading}
                  onClick={handleEvaluateWriting}
                  className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" /> Retry
                </button>
              </div>
            )}
            {!writingEval ? (
              <div className="text-sm text-slate-500 space-y-2">
                <p>Submit your draft on the left to get feedback on Format, Content, Grammar, Word Limit, and an improved model version.</p>
                <div className="rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 p-3.5 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <div className="font-bold text-indigo-800 dark:text-indigo-300">Board Marking Split (5 Marks):</div>
                  <div>Format: 1M · Content: 2M · Organisation: 1M · Accuracy: 1M</div>
                  <div>Sweet spot: 100–120 words (avoid heading on analytical paragraphs).</div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 p-3.5 flex items-center justify-between">
                  <span className="font-semibold text-indigo-900 dark:text-indigo-200">
                    Indicative Practice Score
                  </span>
                  <span className="text-lg font-extrabold font-mono-num text-indigo-700 dark:text-indigo-300">
                    {writingEval.indicativeScore}/{writingEval.maxScore}
                  </span>
                </div>
                <div><strong>Word Limit:</strong> {writingEval.wordCountAssessment}</div>
                <div><strong>Format &amp; Structure:</strong> {writingEval.formatFeedback}</div>
                <div><strong>Content:</strong> {writingEval.contentFeedback}</div>
                <div><strong>Grammar &amp; Expression:</strong> {writingEval.grammarAndExpression}</div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1">
                  <div className="font-bold">Model Polished Draft:</div>
                  <p className="whitespace-pre-line leading-relaxed">{writingEval.improvedVersion}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {engTab === 'grammar' && (
        <div className="max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Grammar Mastery Drill (8 Board Questions)
            </h2>
            {grammarChecked && (
              <span className="text-sm font-extrabold font-mono-num text-indigo-700 dark:text-indigo-400">
                Score: {grammarScore}/{GRAMMAR_QUESTIONS.length}
              </span>
            )}
          </div>
          {GRAMMAR_QUESTIONS.map((g, i) => {
            const val = (grammarAnswers[i] || '').trim().toLowerCase();
            const isCorrect = val === g.ans.toLowerCase();
            return (
              <div key={i} className="space-y-1.5 text-sm border-b border-slate-100 dark:border-slate-800 pb-3.5 last:border-none">
                <p className="font-medium text-slate-800 dark:text-slate-200">{i + 1}. {g.q}</p>
                <input
                  type="text"
                  value={grammarAnswers[i] || ''}
                  onChange={(e) => {
                    setGrammarAnswers((p) => ({ ...p, [i]: e.target.value }));
                    setGrammarChecked(false);
                  }}
                  placeholder="Type your answer..."
                  className="w-full sm:w-80 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                {grammarChecked && (
                  <div className={`text-xs ${isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {isCorrect ? 'Correct! ' : `Expected: "${g.ans}". `}
                    <span className="text-slate-500 dark:text-slate-400">{g.hint}</span>
                  </div>
                )}
              </div>
            );
          })}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setGrammarChecked(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Check All Answers
            </button>
            {grammarChecked && (
              <button
                type="button"
                onClick={() => {
                  setGrammarAnswers({});
                  setGrammarChecked(false);
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Reset Drill
              </button>
            )}
          </div>
        </div>
      )}

      {engTab === 'literature' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {NCERT_CHAPTERS.filter((c) => c.subjectId === 'english').map((ch) => (
            <div key={ch.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="h-1 bg-indigo-600" />
              <div className="p-4 space-y-2">
                <div className="text-xs text-slate-500 font-mono-num">{ch.number} · {ch.weightage}</div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ch.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ch.detailedNotes}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
