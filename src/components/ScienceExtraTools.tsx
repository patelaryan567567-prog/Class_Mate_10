import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  Loader2,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { addStudyHistoryItem } from '../services/studyHistoryService';

interface ScienceExtraToolsProps {
  onToast: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

export interface ChemicalEquationItem {
  id: string;
  title: string;
  chapter?: string;
  parts: [string, string, string, string];
  answer: [number, number, number, number];
  hint: string;
  atoms: Record<string, [number, number, number, number]>;
  isAiFresh?: boolean;
}

const CLEAN_DEFAULT_EQUATIONS: ChemicalEquationItem[] = [
  {
    id: 'eq1',
    title: 'Steam on Heated Iron',
    chapter: 'Ch 3: Metals & Non-Metals',
    parts: ['Fe', 'H₂O', 'Fe₃O₄', 'H₂'],
    answer: [3, 4, 1, 4],
    hint: 'Balance O first (4 in Fe₃O₄), then H, then Fe.',
    atoms: { Fe: [1, 0, 3, 0], H: [0, 2, 0, 2], O: [0, 1, 4, 0] },
  },
  {
    id: 'eq2',
    title: 'Photosynthesis Reaction',
    chapter: 'Ch 5: Life Processes',
    parts: ['CO₂', 'H₂O', 'C₆H₁₂O₆', 'O₂'],
    answer: [6, 6, 1, 6],
    hint: 'Net balanced reaction using 6 molecules of CO₂ and H₂O.',
    atoms: { C: [1, 0, 6, 0], H: [0, 2, 12, 0], O: [2, 1, 6, 2] },
  },
  {
    id: 'eq3',
    title: 'Combustion of Methane',
    chapter: 'Ch 4: Carbon Compounds',
    parts: ['CH₄', 'O₂', 'CO₂', 'H₂O'],
    answer: [1, 2, 1, 2],
    hint: 'Balance H using 2 H₂O, then count total O atoms on the right.',
    atoms: { C: [1, 0, 1, 0], H: [4, 0, 0, 2], O: [0, 2, 2, 1] },
  },
  {
    id: 'eq4',
    title: 'Zinc + Dilute Sulphuric Acid',
    chapter: 'Ch 2: Acids, Bases & Salts',
    parts: ['Zn', 'H₂SO₄', 'ZnSO₄', 'H₂'],
    answer: [1, 1, 1, 1],
    hint: 'Single displacement reaction — already balanced in 1:1:1:1 ratio!',
    atoms: { Zn: [1, 0, 1, 0], H: [0, 2, 0, 2], S: [0, 1, 1, 0], O: [0, 4, 4, 0] },
  },
  {
    id: 'eq5',
    title: 'Limewater + Carbon Dioxide',
    chapter: 'Ch 1: Chemical Reactions',
    parts: ['Ca(OH)₂', 'CO₂', 'CaCO₃', 'H₂O'],
    answer: [1, 1, 1, 1],
    hint: 'Turns limewater milky due to white insoluble CaCO₃ precipitate.',
    atoms: { Ca: [1, 0, 1, 0], C: [0, 1, 1, 0], H: [2, 0, 0, 2], O: [2, 2, 3, 1] },
  },
  {
    id: 'eq6',
    title: 'Aluminium + Iron(III) Oxide (Thermit)',
    chapter: 'Ch 3: Metals & Non-Metals',
    parts: ['Al', 'Fe₂O₃', 'Al₂O₃', 'Fe'],
    answer: [2, 1, 1, 2],
    hint: 'Highly exothermic reaction used to join cracked railway tracks!',
    atoms: { Al: [1, 0, 2, 0], Fe: [0, 2, 0, 1], O: [0, 3, 3, 0] },
  },
  {
    id: 'eq7',
    title: 'Double Displacement (BaCl₂ + Na₂SO₄)',
    chapter: 'Ch 1: Chemical Reactions',
    parts: ['BaCl₂', 'Na₂SO₄', 'BaSO₄', 'NaCl'],
    answer: [1, 1, 1, 2],
    hint: 'Forms white precipitate of BaSO₄. Balance Na and Cl together.',
    atoms: { Ba: [1, 0, 1, 0], Cl: [2, 0, 0, 1], Na: [0, 2, 0, 1], S: [0, 1, 1, 0], O: [0, 4, 4, 0] },
  },
  {
    id: 'eq8',
    title: 'Sulphuric Acid + Sodium Hydroxide',
    chapter: 'Ch 2: Acids, Bases & Salts',
    parts: ['H₂SO₄', 'NaOH', 'Na₂SO₄', 'H₂O'],
    answer: [1, 2, 1, 2],
    hint: 'Neutralisation reaction — balance 2 Na atoms first.',
    atoms: { H: [2, 1, 0, 2], S: [1, 0, 1, 0], O: [4, 1, 4, 1], Na: [0, 1, 2, 0] },
  },
  {
    id: 'eq9',
    title: 'Magnesium + Dilute HCl',
    chapter: 'Ch 2: Acids, Bases & Salts',
    parts: ['Mg', 'HCl', 'MgCl₂', 'H₂'],
    answer: [1, 2, 1, 1],
    hint: 'Balance Cl and H simultaneously by placing 2 before HCl.',
    atoms: { Mg: [1, 0, 1, 0], H: [0, 1, 0, 2], Cl: [0, 1, 2, 0] },
  },
  {
    id: 'eq10',
    title: 'Copper(II) Oxide + Hydrogen (Redox)',
    chapter: 'Ch 1: Chemical Reactions',
    parts: ['CuO', 'H₂', 'Cu', 'H₂O'],
    answer: [1, 1, 1, 1],
    hint: 'Black CuO reduces to shiny brown Cu; H₂ is oxidised to H₂O.',
    atoms: { Cu: [1, 0, 1, 0], O: [1, 0, 0, 1], H: [0, 2, 0, 2] },
  },
];

const PH_PRESETS = [
  { label: 'Gastric Juice', ph: 1.2, note: 'Strong acid (HCl) activates pepsin enzyme.' },
  { label: 'Lemon Juice', ph: 2.2, note: 'Citric acid — sour, turns blue litmus red.' },
  { label: 'Fresh Milk', ph: 6.5, note: 'Slightly acidic; drops below 6 when curd forms.' },
  { label: 'Pure Water', ph: 7.0, note: 'Neutral — [H⁺] equals [OH⁻].' },
  { label: 'Human Blood', ph: 7.4, note: 'Slightly alkaline; tightly regulated (7.35–7.45).' },
  { label: 'Baking Soda', ph: 8.3, note: 'Mild non-corrosive base (antacid / baking).' },
  { label: 'Milk of Magnesia', ph: 10.0, note: 'Mg(OH)₂ used to neutralise stomach acidity.' },
  { label: 'NaOH Solution', ph: 14.0, note: 'Strong alkali — slippery, turns red litmus blue.' },
];

const REACTIVITY_SERIES = [
  { sym: 'K', name: 'Potassium', reaction: 'Violent with cold water (catches fire)' },
  { sym: 'Na', name: 'Sodium', reaction: 'Vigorous with cold water' },
  { sym: 'Ca', name: 'Calcium', reaction: 'Floats in cold water; H₂ bubbles stick' },
  { sym: 'Mg', name: 'Magnesium', reaction: 'Reacts with hot water / dil. acid' },
  { sym: 'Al', name: 'Aluminium', reaction: 'Reacts with steam' },
  { sym: 'Zn', name: 'Zinc', reaction: 'Reacts with steam & dil. acids' },
  { sym: 'Fe', name: 'Iron', reaction: 'Reacts with steam (red-hot)' },
  { sym: 'Pb', name: 'Lead', reaction: 'Slow with dil. acids' },
  { sym: 'H', name: 'Hydrogen', reaction: 'Reference element (non-metal)' },
  { sym: 'Cu', name: 'Copper', reaction: 'No reaction with dil. HCl / H₂SO₄' },
  { sym: 'Ag', name: 'Silver', reaction: 'Unreactive; tarnishes with H₂S' },
  { sym: 'Au', name: 'Gold', reaction: 'Least reactive (noble metal)' },
];

const GAS_TESTS = [
  { gas: 'H₂ (Hydrogen)', test: 'Bring a burning candle near gas mouth.', result: 'Burns with a sharp “POP” sound.' },
  { gas: 'CO₂ (Carbon Dioxide)', test: 'Pass gas through fresh limewater Ca(OH)₂.', result: 'Turns limewater milky (CaCO₃↓); excess turns it clear.' },
  { gas: 'NO₂ (Nitrogen Dioxide)', test: 'Heat lead nitrate Pb(NO₃)₂ in a dry tube.', result: 'Brown pungent fumes evolve.' },
  { gas: 'Cl₂ (Chlorine)', test: 'Expose moist blue litmus paper.', result: 'First turns red, then bleaches completely white.' },
  { gas: 'O₂ (Oxygen)', test: 'Insert a glowing wooden splinter.', result: 'Splinter bursts back into flame.' },
];

function getUniversalColor(ph: number): { hex: string; label: string } {
  if (ph < 2) return { hex: '#dc2626', label: 'Strongly Acidic' };
  if (ph < 4) return { hex: '#f97316', label: 'Acidic' };
  if (ph < 6.5) return { hex: '#eab308', label: 'Weakly Acidic' };
  if (ph <= 7.5) return { hex: '#22c55e', label: 'Neutral' };
  if (ph < 10) return { hex: '#06b6d4', label: 'Weakly Basic' };
  if (ph < 12) return { hex: '#2563eb', label: 'Basic' };
  return { hex: '#7c3aed', label: 'Strongly Basic' };
}

export function PhysicsCircuitLab() {
  const [voltage, setVoltage] = useState(12);
  const [r1, setR1] = useState(4);
  const [r2, setR2] = useState(6);
  const [r3, setR3] = useState(12);
  const [mode, setMode] = useState<'series' | 'parallel'>('parallel');

  const calc = useMemo(() => {
    const req = mode === 'series' ? r1 + r2 + r3 : 1 / (1 / r1 + 1 / r2 + 1 / r3);
    const totalI = voltage / req;
    const power = voltage * totalI;
    const branches = [r1, r2, r3].map((r) => ({
      r,
      v: mode === 'series' ? totalI * r : voltage,
      i: mode === 'series' ? totalI : voltage / r,
    }));
    return { req, totalI, power, branches };
  }, [voltage, r1, r2, r3, mode]);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            Ohm&apos;s Law &amp; Series / Parallel Circuit Simulator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live solver for CBSE Ch 11 Electricity numericals (V = IR, R<sub>eq</sub>, and P = VI).
          </p>
        </div>
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
          <button
            type="button"
            onClick={() => setMode('series')}
            className={`px-3 py-1 rounded-lg font-semibold ${mode === 'series' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            Series
          </button>
          <button
            type="button"
            onClick={() => setMode('parallel')}
            className={`px-3 py-1 rounded-lg font-semibold ${mode === 'parallel' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            Parallel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Live Circuit Schematic */}
        <div className="lg:col-span-6">
          <svg viewBox="0 0 360 190" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
            {/* Battery on bottom */}
            <path d="M50,155 L155,155 M205,155 L310,155" stroke="#1e293b" strokeWidth="2.5" />
            <line x1="168" y1="140" x2="168" y2="170" stroke="#dc2626" strokeWidth="3.5" />
            <line x1="184" y1="147" x2="184" y2="163" stroke="#1e293b" strokeWidth="3" />
            <text x="180" y="182" fontSize="10" fontWeight="bold" fill="#0f172a" textAnchor="middle">
              {voltage} V Battery · I = {calc.totalI.toFixed(2)} A
            </text>

            {mode === 'series' ? (
              <g>
                <path d="M50,155 L50,55 L90,55 M140,55 L155,55 M205,55 L220,55 M270,55 L310,55 L310,155" fill="none" stroke="#1e293b" strokeWidth="2.5" />
                {[
                  { x: 90, label: `R₁=${r1}Ω`, v: calc.branches[0].v },
                  { x: 155, label: `R₂=${r2}Ω`, v: calc.branches[1].v },
                  { x: 220, label: `R₃=${r3}Ω`, v: calc.branches[2].v },
                ].map((box, i) => (
                  <g key={i}>
                    <rect x={box.x} y="41" width="50" height="28" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                    <text x={box.x + 25} y="59" fontSize="9.5" fontWeight="bold" fill="#92400e" textAnchor="middle">{box.label}</text>
                    <text x={box.x + 25} y="82" fontSize="8.5" fill="#0369a1" textAnchor="middle">{box.v.toFixed(1)}V</text>
                  </g>
                ))}
              </g>
            ) : (
              <g>
                <path d="M50,155 L50,35 L145,35 M215,35 L310,35 L310,155" fill="none" stroke="#1e293b" strokeWidth="2.5" />
                <path d="M50,75 L145,75 M215,75 L310,75" fill="none" stroke="#1e293b" strokeWidth="2.2" />
                <path d="M50,115 L145,115 M215,115 L310,115" fill="none" stroke="#1e293b" strokeWidth="2.2" />
                {[
                  { y: 21, label: `R₁=${r1}Ω`, curr: calc.branches[0].i },
                  { y: 61, label: `R₂=${r2}Ω`, curr: calc.branches[1].i },
                  { y: 101, label: `R₃=${r3}Ω`, curr: calc.branches[2].i },
                ].map((box, i) => (
                  <g key={i}>
                    <rect x="145" y={box.y} width="70" height="28" rx="4" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
                    <text x="180" y={box.y + 18} fontSize="9.5" fontWeight="bold" fill="#065f46" textAnchor="middle">{box.label}</text>
                    <text x="262" y={box.y + 17} fontSize="8.5" fontWeight="bold" fill="#0284c7" textAnchor="middle">{box.curr.toFixed(2)}A</text>
                  </g>
                ))}
              </g>
            )}
          </svg>
        </div>

        {/* Sliders + Readouts */}
        <div className="lg:col-span-6 space-y-3 text-xs">
          {[
            { label: `Voltage (V) = ${voltage} V`, val: voltage, min: 3, max: 24, step: 1, set: setVoltage },
            { label: `R₁ = ${r1} Ω`, val: r1, min: 1, max: 20, step: 1, set: setR1 },
            { label: `R₂ = ${r2} Ω`, val: r2, min: 1, max: 20, step: 1, set: setR2 },
            { label: `R₃ = ${r3} Ω`, val: r3, min: 1, max: 20, step: 1, set: setR3 },
          ].map((ctl) => (
            <label key={ctl.label} className="grid grid-cols-[125px_1fr] items-center gap-3">
              <span className="font-mono-num font-semibold">{ctl.label}</span>
              <input
                type="range"
                min={ctl.min}
                max={ctl.max}
                step={ctl.step}
                value={ctl.val}
                onChange={(e) => ctl.set(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </label>
          ))}

          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-2.5 text-center">
              <div className="text-[10px] text-slate-500">Eq. Resistance</div>
              <div className="text-sm font-extrabold font-mono-num text-emerald-700 dark:text-emerald-300">
                {calc.req.toFixed(2)} Ω
              </div>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 p-2.5 text-center">
              <div className="text-[10px] text-slate-500">Total Current</div>
              <div className="text-sm font-extrabold font-mono-num text-blue-700 dark:text-blue-300">
                {calc.totalI.toFixed(2)} A
              </div>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-2.5 text-center">
              <div className="text-[10px] text-slate-500">Total Power</div>
              <div className="text-sm font-extrabold font-mono-num text-amber-700 dark:text-amber-300">
                {calc.power.toFixed(1)} W
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChemistryEquationAndPhLab({ onToast }: ScienceExtraToolsProps) {
  const [equations, setEquations] = useState<ChemicalEquationItem[]>(CLEAN_DEFAULT_EQUATIONS);
  const [eqIdx, setEqIdx] = useState(0);
  const [eqCoeffs, setEqCoeffs] = useState<[string, string, string, string]>(['1', '1', '1', '1']);
  const [eqResult, setEqResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [loadingEq, setLoadingEq] = useState(false);
  const [eqError, setEqError] = useState('');

  // pH lab
  const [ph, setPh] = useState(2.2);
  // Reactivity comparator
  const [metalA, setMetalA] = useState('Fe');
  const [metalB, setMetalB] = useState('Cu');

  const activeEq = equations[eqIdx % equations.length];
  const atomRows = Object.entries(activeEq.atoms).map(([el, mults]) => {
    const n = eqCoeffs.map((c) => Math.max(0, Number(c) || 0));
    const lhs = n[0] * mults[0] + n[1] * mults[1];
    const rhs = n[2] * mults[2] + n[3] * mults[3];
    return { el, lhs, rhs, balanced: lhs > 0 && lhs === rhs };
  });

  const handleGenerateNewEquation = async () => {
    setEqError('');
    setLoadingEq(true);
    try {
      const res = await fetch('/api/ai/science-fresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'equation',
          excludeItems: equations.map((e) => e.title),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.equation) {
        const msg = data.message || 'Could not generate a new equation. Please retry.';
        setEqError(msg);
        onToast(msg, 'error');
        return;
      }
      const nextEq = data.equation as ChemicalEquationItem;
      setEquations((prev) => {
        const updated = [...prev, nextEq];
        setEqIdx(updated.length - 1);
        return updated;
      });
      setEqCoeffs(['1', '1', '1', '1']);
      setEqResult('idle');
      onToast(`New equation loaded: ${nextEq.title}!`, 'success');
    } catch {
      const netMsg = 'Network error generating fresh equation. Please retry.';
      setEqError(netMsg);
      onToast(netMsg, 'error');
    } finally {
      setLoadingEq(false);
    }
  };

  const handleCheckBalance = () => {
    const nums = eqCoeffs.map(Number);
    const ok = nums.every((n, i) => n === activeEq.answer[i]);
    setEqResult(ok ? 'correct' : 'wrong');
    if (ok) {
      addStudyHistoryItem({
        category: 'science-equation',
        subject: 'Science (Chemistry)',
        title: `Balanced: ${activeEq.title}`,
        scoreLabel: 'Balanced ✓',
        scorePct: 100,
        summary: `${nums[0]}${activeEq.parts[0]} + ${nums[1]}${activeEq.parts[1]} → ${nums[2]}${activeEq.parts[2]} + ${nums[3]}${activeEq.parts[3]}`,
      });
      onToast('Balanced & saved to Study History!', 'success');
    }
  };

  const phInfo = getUniversalColor(ph);
  const idxA = REACTIVITY_SERIES.findIndex((m) => m.sym === metalA);
  const idxB = REACTIVITY_SERIES.findIndex((m) => m.sym === metalB);
  const canDisplace = idxA >= 0 && idxB >= 0 && idxA < idxB;

  return (
    <div className="space-y-6">
      {/* Upgraded Chemical Equation Balancer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Chemical Equation Balancer ({eqIdx + 1}/{equations.length})
              {activeEq.isAiFresh && (
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  AI Fresh
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500">{activeEq.title} {activeEq.chapter ? `· ${activeEq.chapter}` : ''}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEqIdx((i) => (i + 1) % equations.length);
                setEqCoeffs(['1', '1', '1', '1']);
                setEqResult('idle');
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Next ({equations.length})
            </button>
            <button
              type="button"
              disabled={loadingEq}
              onClick={handleGenerateNewEquation}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {loadingEq ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              New AI Equation
            </button>
          </div>
        </div>

        {eqError && (
          <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2">
            <span>{eqError}</span>
            <button
              type="button"
              onClick={handleGenerateNewEquation}
              className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-semibold inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}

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
            onClick={handleCheckBalance}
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
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Hint: {activeEq.hint}
            </span>
          )}
        </div>
      </div>

      {/* pH Scale + Reactivity & Gas Tests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive pH & Indicators Lab */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Interactive pH Scale &amp; Indicators</h3>
              <p className="text-[11px] text-slate-500">Ch 2: Acids, Bases &amp; Salts (0–14 Universal Scale)</p>
            </div>
            <div className="px-3 py-1 rounded-xl text-white font-mono-num text-sm font-extrabold" style={{ backgroundColor: phInfo.hex }}>
              pH {ph.toFixed(1)}
            </div>
          </div>

          <div className="space-y-2">
            <div className="h-3 rounded-full" style={{ background: 'linear-gradient(90deg, #dc2626 0%, #f97316 22%, #eab308 40%, #22c55e 50%, #06b6d4 65%, #2563eb 82%, #7c3aed 100%)' }} />
            <input
              type="range"
              min={0}
              max={14}
              step={0.1}
              value={ph}
              onChange={(e) => setPh(Number(e.target.value))}
              className="w-full accent-slate-900 dark:accent-white"
            />
            <div className="flex justify-between text-[10px] font-mono-num text-slate-500">
              <span>0 (Strong Acid)</span>
              <span>7 (Neutral)</span>
              <span>14 (Strong Base)</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PH_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPh(p.ph)}
                className={`px-2 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                  Math.abs(ph - p.ph) < 0.15
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {p.label} ({p.ph})
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 text-center">
              <div className="text-slate-400">Litmus</div>
              <div className="font-bold mt-0.5">{ph < 6.8 ? 'Red' : ph > 7.2 ? 'Blue' : 'No change'}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 text-center">
              <div className="text-slate-400">Phenolphthalein</div>
              <div className="font-bold mt-0.5">{ph >= 8.2 ? 'Pink' : 'Colourless'}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 text-center">
              <div className="text-slate-400">Methyl Orange</div>
              <div className="font-bold mt-0.5">{ph < 4.4 ? 'Red / Pink' : 'Yellow'}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 text-center">
              <div className="text-slate-400">Turmeric</div>
              <div className="font-bold mt-0.5">{ph > 8.5 ? 'Reddish-Brown' : 'Yellow'}</div>
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
            <strong>{phInfo.label}:</strong>{' '}
            {PH_PRESETS.find((x) => Math.abs(x.ph - ph) < 0.15)?.note ||
              'Move the slider or tap a common NCERT sample above to check exact indicator shifts.'}
          </div>
        </div>

        {/* Reactivity Series & Gas Tests */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Displacement Predictor &amp; Board Gas Tests
          </h3>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-2.5 text-xs">
            <div className="font-semibold text-slate-700 dark:text-slate-200">
              Will Metal A displace Metal B from its salt solution?
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={metalA}
                onChange={(e) => setMetalA(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
              >
                {REACTIVITY_SERIES.map((m) => (
                  <option key={m.sym} value={m.sym}>{m.sym} ({m.name})</option>
                ))}
              </select>
              <span className="font-bold text-slate-400">+</span>
              <span className="text-slate-500">Salt of</span>
              <select
                value={metalB}
                onChange={(e) => setMetalB(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
              >
                {REACTIVITY_SERIES.map((m) => (
                  <option key={m.sym} value={m.sym}>{m.sym} ({m.name})</option>
                ))}
              </select>
            </div>
            <div
              className={`rounded-lg px-3 py-2 font-semibold ${
                metalA === metalB
                  ? 'bg-slate-200/70 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200'
                  : canDisplace
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200'
              }`}
            >
              {metalA === metalB
                ? 'Choose two different elements to test displacement.'
                : canDisplace
                  ? `YES! ${metalA} is higher than ${metalB} in the reactivity series → displacement occurs.`
                  : `NO reaction. ${metalA} is less reactive than ${metalB} and cannot displace it.`}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              High-Yield Gas Evolution Tests
            </div>
            {GAS_TESTS.map((g) => (
              <div key={g.gas} className="rounded-lg border border-slate-100 dark:border-slate-800 px-3 py-2 text-xs">
                <span className="font-bold text-emerald-700 dark:text-emerald-400">{g.gas}:</span>{' '}
                <span className="text-slate-500 dark:text-slate-400">{g.test}</span>{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">→ {g.result}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
