import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  HelpCircle,
  Loader2,
  MousePointerClick,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  SCIENCE_DIAGRAMS,
  type DiagramMcq,
  type ScienceDiagramDef,
  type ScienceDiscipline,
} from '../data/scienceDiagramsData';
import { addStudyHistoryItem } from '../services/studyHistoryService';
import { MathContent } from './MathContent';

interface ScienceDiagramLabProps {
  discipline: ScienceDiscipline;
  onToast: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const SEEN_STORAGE_KEY = 'boardmate10_science_seen_mcqs_v1';

function readSeenMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

function writeSeenMap(map: Record<string, string[]>) {
  try {
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage error
  }
}

function renderDiagramArtwork(diagramId: string) {
  switch (diagramId) {
    case 'bio-nephron':
      return (
        <g>
          {/* Afferent arteriole (wider, red) & Efferent arteriole (narrower, dark red) */}
          <path d="M18,74 L74,74 C82,74 84,82 88,86" fill="none" stroke="#dc2626" strokeWidth="7" strokeLinecap="round" />
          <path d="M84,54 L88,78" fill="none" stroke="#b91c1c" strokeWidth="4" strokeLinecap="round" />
          {/* Glomerulus tangled capillary tuft */}
          <path d="M84,84 C88,70 108,72 104,86 C100,98 84,96 90,82 C96,74 114,84 106,96 C98,104 82,100 84,84" fill="#fca5a5" fillOpacity="0.65" stroke="#dc2626" strokeWidth="2.4" />
          {/* Bowman's Capsule C-shaped double cup */}
          <path d="M118,56 C70,48 56,92 84,116 C98,128 118,124 128,112" fill="#fef3c7" fillOpacity="0.7" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
          <path d="M122,64 C80,58 68,92 92,108 C102,115 114,112 122,104" fill="none" stroke="#b45309" strokeWidth="2" />
          {/* PCT coiled loops */}
          <path d="M126,110 C138,102 140,70 156,74 C170,78 158,106 174,106 C188,106 184,78 198,84 C208,90 202,120 206,158" fill="none" stroke="#2563eb" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Descending thin + ascending thick Loop of Henle */}
          <path d="M206,158 L206,204 C206,222 242,222 242,204 L242,140" fill="none" stroke="#3b82f6" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M242,140 L242,104" fill="none" stroke="#1d4ed8" strokeWidth="8" strokeLinecap="round" />
          {/* DCT coiled region */}
          <path d="M242,104 C250,74 268,78 274,98 C280,116 294,76 308,86 C322,96 334,94 374,94" fill="none" stroke="#1d4ed8" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Collecting Duct with side tributaries */}
          <path d="M374,48 L374,218" fill="none" stroke="#0f766e" strokeWidth="14" strokeLinecap="round" />
          <path d="M374,132 L352,122 M374,174 L350,168" fill="none" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
          {/* Inner lumen highlight for crisp textbook look */}
          <path d="M126,110 C138,102 140,70 156,74 C170,78 158,106 174,106 C188,106 184,78 198,84 C208,90 202,120 206,158 L206,204 C206,222 242,222 242,204 L242,104 C250,74 268,78 274,98 C280,116 294,76 308,86 C322,96 334,94 374,94" fill="none" stroke="#bfdbfe" strokeWidth="2" strokeLinecap="round" />
          <text x="374" y="236" fontSize="9.5" fill="#0f766e" textAnchor="middle" fontWeight="bold">To Ureter ↓</text>
        </g>
      );

    case 'bio-stomata':
      return (
        <g>
          {/* Left: OPEN STOMATA */}
          <rect x="24" y="42" width="188" height="150" rx="18" fill="#ecfdf5" stroke="#86efac" strokeWidth="1.5" />
          <text x="118" y="60" fontSize="10" fontWeight="bold" fill="#047857" textAnchor="middle">OPEN (Day / Turgid)</text>
          {/* Surrounding epidermal cells */}
          <path d="M36,78 Q62,62 84,82 M152,82 Q176,62 200,82 M36,152 Q64,174 88,154 M148,154 Q174,174 200,152" fill="none" stroke="#64748b" strokeWidth="1.6" />
          {/* Left bean guard cell */}
          <path d="M114,68 C78,68 62,102 68,132 C74,158 98,166 114,162 C98,144 98,86 114,68 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2.8" />
          {/* Right bean guard cell */}
          <path d="M122,68 C158,68 174,102 168,132 C162,158 138,166 122,162 C138,144 138,86 122,68 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2.8" />
          {/* Open central pore */}
          <ellipse cx="118" cy="115" rx="11" ry="38" fill="#0f172a" fillOpacity="0.16" stroke="#14532d" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Chloroplasts + nuclei */}
          {[
            [86, 88], [80, 114], [86, 140], [148, 88], [154, 114], [148, 140],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="4" fill="#166534" />
          ))}
          <ellipse cx="86" cy="128" rx="6" ry="4.5" fill="#1e293b" />
          <ellipse cx="150" cy="128" rx="6" ry="4.5" fill="#1e293b" />

          {/* Right: CLOSED STOMATA */}
          <rect x="248" y="42" width="188" height="150" rx="18" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="342" y="60" fontSize="10" fontWeight="bold" fill="#475569" textAnchor="middle">CLOSED (Night / Flaccid)</text>
          <path d="M339,70 C306,70 294,102 298,132 C304,158 326,164 339,160 Z" fill="#86efac" stroke="#15803d" strokeWidth="2.6" />
          <path d="M345,70 C378,70 390,102 386,132 C380,158 358,164 345,160 Z" fill="#86efac" stroke="#15803d" strokeWidth="2.6" />
          <line x1="342" y1="72" x2="342" y2="158" stroke="#14532d" strokeWidth="2.5" />
          {[
            [316, 92], [312, 116], [318, 142], [368, 92], [372, 116], [366, 142],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="3.6" fill="#166534" />
          ))}
          <ellipse cx="316" cy="130" rx="5.5" ry="4" fill="#1e293b" />
          <ellipse cx="368" cy="130" rx="5.5" ry="4" fill="#1e293b" />
        </g>
      );

    case 'bio-heart':
      return (
        <g>
          {/* Vena cava entering Right Atrium */}
          <rect x="136" y="34" width="22" height="58" rx="4" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2" />
          {/* Aorta arching over top */}
          <path d="M226,90 C224,28 282,22 288,78 L272,82 C268,44 244,44 242,90 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
          {/* Pulmonary artery branching from Right Ventricle */}
          <path d="M188,128 L188,68 C188,54 202,48 220,48" fill="none" stroke="#3b82f6" strokeWidth="16" strokeLinecap="round" />
          {/* Pulmonary veins entering Left Atrium */}
          <path d="M294,88 L338,88 M296,108 L338,108" fill="none" stroke="#ef4444" strokeWidth="9" strokeLinecap="round" />
          {/* Right half (Deoxygenated - viewer's left) */}
          <path d="M126,112 C126,84 198,84 222,110 L222,232 C170,224 126,178 126,112 Z" fill="#bfdbfe" stroke="#1e40af" strokeWidth="3" />
          {/* Left half (Oxygenated - viewer's right, THICKER muscular wall) */}
          <path d="M226,110 C252,84 316,86 316,120 C316,184 278,224 226,232 Z" fill="#fecaca" stroke="#991b1b" strokeWidth="6.5" />
          {/* Septum */}
          <line x1="224" y1="108" x2="224" y2="232" stroke="#7c2d12" strokeWidth="6" />
          {/* Tricuspid & Bicuspid Valves */}
          <path d="M138,142 L214,142" stroke="#1e3a8a" strokeWidth="3" strokeDasharray="18 14" />
          <path d="M234,142 L306,142" stroke="#7f1d1d" strokeWidth="3" strokeDasharray="18 14" />
          {/* Chamber tiny indicators */}
          <text x="168" y="122" fontSize="9.5" fontWeight="bold" fill="#1e3a8a" textAnchor="middle">RA</text>
          <text x="176" y="186" fontSize="9.5" fontWeight="bold" fill="#1e3a8a" textAnchor="middle">RV</text>
          <text x="274" y="122" fontSize="9.5" fontWeight="bold" fill="#7f1d1d" textAnchor="middle">LA</text>
          <text x="266" y="186" fontSize="9.5" fontWeight="bold" fill="#7f1d1d" textAnchor="middle">LV</text>
          <text x="148" y="246" fontSize="8.5" fill="#1d4ed8" fontWeight="bold" textAnchor="middle">Deoxygenated (Blue)</text>
          <text x="306" y="246" fontSize="8.5" fill="#b91c1c" fontWeight="bold" textAnchor="middle">Oxygenated (Red)</text>
        </g>
      );

    case 'bio-neuron':
      return (
        <g>
          {/* Dendrite branches radiating from cyton */}
          <path d="M90,90 L52,58 M62,66 L44,72 M90,112 L42,110 M62,111 L48,96 M90,134 L54,162 M64,154 L46,144 M110,82 L100,50 M112,142 L106,174" fill="none" stroke="#0f766e" strokeWidth="2.8" strokeLinecap="round" />
          {/* Star-shaped Cell Body (Cyton) */}
          <path d="M84,96 Q106,72 132,96 Q146,112 132,128 Q106,152 84,128 Q72,112 84,96 Z" fill="#99f6e4" stroke="#0f766e" strokeWidth="2.8" />
          {/* Nucleus */}
          <circle cx="108" cy="112" r="12" fill="#0f766e" stroke="#042f2e" strokeWidth="1.5" />
          {/* Long Axon */}
          <line x1="136" y1="112" x2="376" y2="112" stroke="#0d9488" strokeWidth="6" strokeLinecap="round" />
          {/* Segmented Myelin Sheath capsules (Nodes of Ranvier gaps) */}
          {[156, 206, 256, 306].map((mx) => (
            <rect key={mx} x={mx} y="96" width="42" height="32" rx="14" fill="#fde68a" stroke="#d97706" strokeWidth="2.2" />
          ))}
          {/* Nerve Endings / Axon Terminals */}
          <path d="M376,112 L416,80 M376,112 L422,112 M376,112 L416,144 M404,90 L422,92 M404,134 L424,132" fill="none" stroke="#0f766e" strokeWidth="2.6" strokeLinecap="round" />
          {[
            [416, 80], [422, 112], [416, 144], [422, 92], [424, 132],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="3.6" fill="#0f766e" />
          ))}
          {/* Direction of Impulse Arrow */}
          <path d="M168,70 L328,70" fill="none" stroke="#2563eb" strokeWidth="2" markerEnd="url(#bmArrow)" />
          <defs>
            <marker id="bmArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#2563eb" />
            </marker>
          </defs>
          <text x="248" y="64" fontSize="9" fill="#2563eb" fontWeight="bold" textAnchor="middle">Direction of Nerve Impulse →</text>
        </g>
      );

    case 'bio-reflex-arc':
      return (
        <g>
          {/* Hot object + Hand/Receptor */}
          <path d="M24,132 Q42,102 68,118 L112,118 L112,146 L52,146 Z" fill="#fed7aa" stroke="#ea580c" strokeWidth="2" />
          <path d="M48,118 C46,98 56,88 52,74" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeDasharray="3 2" />
          <circle cx="52" cy="96" r="10" fill="#ef4444" fillOpacity="0.25" stroke="#dc2626" strokeWidth="2" />
          {/* Muscle (Effector) */}
          <ellipse cx="96" cy="176" rx="34" ry="15" fill="#fca5a5" stroke="#b91c1c" strokeWidth="2.2" />
          {/* Spinal Cord cross-section with butterfly grey matter */}
          <ellipse cx="342" cy="122" rx="52" ry="62" fill="#f1f5f9" stroke="#334155" strokeWidth="3" />
          <path d="M322,86 Q342,110 362,86 Q356,122 362,158 Q342,134 322,158 Q328,122 322,86 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          {/* Sensory neuron pathway (blue, top dorsal root) */}
          <path d="M64,92 C140,48 250,56 320,96" fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
          {/* Relay neuron inside grey matter (purple) */}
          <path d="M320,96 C334,112 334,132 324,148" fill="none" stroke="#7c3aed" strokeWidth="3.5" strokeDasharray="5 2" />
          {/* Motor neuron pathway (red, bottom ventral root) */}
          <path d="M324,148 C258,176 178,176 126,176" fill="none" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
          <text x="200" y="54" fontSize="8.5" fill="#2563eb" fontWeight="bold" textAnchor="middle">Sensory Impulse →</text>
          <text x="206" y="194" fontSize="8.5" fill="#dc2626" fontWeight="bold" textAnchor="middle">← Motor Command</text>
        </g>
      );

    case 'bio-flower':
      return (
        <g>
          {/* Pedicel & green receptacle */}
          <rect x="220" y="218" width="20" height="32" fill="#16a34a" stroke="#166534" strokeWidth="2" />
          <ellipse cx="230" cy="212" rx="44" ry="14" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          {/* Green Sepals */}
          <path d="M192,212 Q146,196 130,224 Q172,226 196,218 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.8" />
          <path d="M268,212 Q314,196 330,224 Q288,226 264,218 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.8" />
          {/* Petals */}
          <path d="M208,200 Q108,162 118,74 Q182,110 212,188 Z" fill="#fbcfe8" stroke="#db2777" strokeWidth="2.4" />
          <path d="M252,200 Q352,162 342,74 Q278,110 248,188 Z" fill="#fbcfe8" stroke="#db2777" strokeWidth="2.4" />
          {/* Stamens (left & right filaments + bilobed anthers) */}
          <path d="M198,196 Q168,148 152,86" fill="none" stroke="#ca8a04" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="148" cy="80" rx="14" ry="8" transform="rotate(-24 148 80)" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <path d="M262,196 Q292,148 308,86" fill="none" stroke="#ca8a04" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="312" cy="80" rx="14" ry="8" transform="rotate(24 312 80)" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          {/* Central Pistil (Stigma + Style + Swollen Ovary with Ovules) */}
          <path d="M212,56 Q230,44 248,56 Q244,68 238,72 L240,148 C274,162 272,208 230,210 C188,208 186,162 220,148 L222,72 Q216,68 212,56 Z" fill="#dcfce7" stroke="#15803d" strokeWidth="3" />
          {/* Ovules inside ovary */}
          <circle cx="220" cy="176" r="7" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.6" />
          <circle cx="240" cy="176" r="7" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.6" />
          <circle cx="230" cy="192" r="7" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.6" />
        </g>
      );

    case 'bio-excretory':
      return (
        <g>
          {/* Central Aorta (Red) & Vena Cava (Blue) */}
          <rect x="210" y="28" width="14" height="120" rx="4" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
          <rect x="234" y="28" width="14" height="120" rx="4" fill="#3b82f6" stroke="#1e40af" strokeWidth="1.5" />
          {/* Renal arteries & veins */}
          <path d="M210,80 L176,80 M224,96 L284,96" stroke="#ef4444" strokeWidth="6" />
          <path d="M234,94 L176,94 M248,108 L284,108" stroke="#3b82f6" strokeWidth="5.5" />
          {/* Left Kidney (slightly HIGHER on canvas left/patient right or anatomically offset) */}
          <path d="M174,56 C140,48 134,116 174,112 C186,110 184,96 178,86 C184,74 186,60 174,56 Z" fill="#9a3412" stroke="#431407" strokeWidth="2.4" />
          {/* Right Kidney */}
          <path d="M286,70 C320,62 326,130 286,126 C274,124 276,110 282,100 C276,88 274,74 286,70 Z" fill="#9a3412" stroke="#431407" strokeWidth="2.4" />
          {/* Ureters */}
          <path d="M178,98 C184,148 206,174 218,194" fill="none" stroke="#f59e0b" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M282,112 C276,154 254,174 242,194" fill="none" stroke="#f59e0b" strokeWidth="5.5" strokeLinecap="round" />
          {/* Urinary Bladder */}
          <path d="M196,192 C196,180 264,180 264,192 C264,224 242,232 230,232 C218,232 196,224 196,192 Z" fill="#fde68a" stroke="#b45309" strokeWidth="2.6" />
          {/* Urethra */}
          <rect x="225" y="232" width="10" height="20" rx="2" fill="#f59e0b" stroke="#b45309" strokeWidth="1.6" />
        </g>
      );

    case 'phy-eye':
      return (
        <g>
          {/* Eyeball outer sclera circle + bulging cornea */}
          <path d="M142,66 A102,94 0 1 1 142,184 Q102,158 102,125 Q102,92 142,66 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="3.5" />
          {/* Inner retina layer lining the back */}
          <path d="M242,38 A94,86 0 0 1 324,116 M324,136 A94,86 0 0 1 242,212" fill="none" stroke="#eab308" strokeWidth="4" />
          {/* Optic nerve exiting rear */}
          <path d="M322,116 L392,116 M322,138 L392,138" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
          <path d="M322,127 L392,127" stroke="#92400e" strokeWidth="2" strokeDasharray="5 3" />
          {/* Iris (upper & lower flaps leaving pupil) */}
          <path d="M140,76 L140,108" stroke="#0f766e" strokeWidth="7" strokeLinecap="round" />
          <path d="M140,142 L140,174" stroke="#0f766e" strokeWidth="7" strokeLinecap="round" />
          {/* Biconvex crystalline lens */}
          <ellipse cx="168" cy="125" rx="14" ry="38" fill="#bae6fd" fillOpacity="0.85" stroke="#0284c7" strokeWidth="2.4" />
          {/* Ciliary muscles */}
          <path d="M156,64 L168,86 L180,64 M156,186 L168,164 L180,186" fill="#f43f5e" stroke="#9f1239" strokeWidth="2" />
          {/* Light rays focusing on retina */}
          <path d="M58,108 L108,108 L168,108 L314,125" fill="none" stroke="#2563eb" strokeWidth="1.8" strokeDasharray="4 2" />
          <path d="M58,142 L108,142 L168,142 L314,125" fill="none" stroke="#2563eb" strokeWidth="1.8" strokeDasharray="4 2" />
          <circle cx="314" cy="125" r="3.5" fill="#dc2626" />
        </g>
      );

    case 'phy-prism':
      return (
        <g>
          {/* Incident white ray */}
          <line x1="40" y1="176" x2="178" y2="128" stroke="#475569" strokeWidth="3.5" />
          {/* Original dashed direction */}
          <line x1="178" y1="128" x2="320" y2="80" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
          {/* Triangular glass prism */}
          <polygon points="205,46 128,196 282,196" fill="#bae6fd" fillOpacity="0.45" stroke="#0284c7" strokeWidth="3" />
          {/* Spectrum rays inside & emerging to screen */}
          {[
            { c: '#dc2626', midY: 122, endY: 108, label: 'R' },
            { c: '#f97316', midY: 128, endY: 122, label: 'O' },
            { c: '#eab308', midY: 134, endY: 136, label: 'Y' },
            { c: '#22c55e', midY: 140, endY: 150, label: 'G' },
            { c: '#3b82f6', midY: 146, endY: 164, label: 'B' },
            { c: '#4f46e5', midY: 152, endY: 178, label: 'I' },
            { c: '#9333ea', midY: 158, endY: 192, label: 'V' },
          ].map((r, i) => (
            <g key={r.label}>
              <line x1="164" y1="133" x2={240 + i * 2} y2={r.midY} stroke={r.c} strokeWidth="2.1" />
              <line x1={240 + i * 2} y1={r.midY} x2="358" y2={r.endY} stroke={r.c} strokeWidth="2.3" />
              <text x="368" y={r.endY + 3} fontSize="8.5" fontWeight="bold" fill={r.c}>{r.label}</text>
            </g>
          ))}
          {/* White Screen */}
          <rect x="356" y="96" width="8" height="108" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
          {/* Deviation angle arc */}
          <path d="M262,100 A22,22 0 0 1 268,118" fill="none" stroke="#dc2626" strokeWidth="1.6" />
        </g>
      );

    case 'phy-solenoid':
      return (
        <g>
          {/* Soft iron core inside */}
          <rect x="128" y="98" width="204" height="34" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="1.6" />
          {/* Parallel uniform field lines inside */}
          {[104, 115, 126].map((ly) => (
            <line key={ly} x1="100" y1={ly} x2="360" y2={ly} stroke="#2563eb" strokeWidth="2" strokeDasharray="6 3" />
          ))}
          {/* Closed dipole loops above and below */}
          <path d="M326,104 C396,68 386,34 230,34 C74,34 64,68 134,104" fill="none" stroke="#0ea5e9" strokeWidth="1.9" />
          <path d="M326,126 C396,162 386,196 230,196 C74,196 64,162 134,126" fill="none" stroke="#0ea5e9" strokeWidth="1.9" />
          {/* Copper helical coil turns */}
          {[142, 166, 190, 214, 238, 262, 286, 310].map((cx) => (
            <ellipse key={cx} cx={cx} cy="115" rx="9" ry="26" fill="none" stroke="#c2410c" strokeWidth="4" />
          ))}
          {/* Circuit connecting wires + Battery */}
          <path d="M142,141 L142,216 L208,216 M252,216 L310,216 L310,141" fill="none" stroke="#334155" strokeWidth="2.5" />
          <line x1="210" y1="204" x2="210" y2="228" stroke="#0f172a" strokeWidth="3.5" />
          <line x1="224" y1="210" x2="224" y2="222" stroke="#0f172a" strokeWidth="2.5" />
          <text x="198" y="210" fontSize="9" fontWeight="bold" fill="#0f172a">+</text>
          <text x="234" y="210" fontSize="9" fontWeight="bold" fill="#0f172a">−</text>
          <text x="114" y="119" fontSize="13" fontWeight="bold" fill="#1d4ed8">S</text>
          <text x="340" y="119" fontSize="13" fontWeight="bold" fill="#dc2626">N</text>
        </g>
      );

    case 'chem-refining':
      return (
        <g>
          {/* Electrolytic Glass Tank */}
          <rect x="96" y="76" width="268" height="148" rx="6" fill="#eff6ff" stroke="#334155" strokeWidth="3" />
          {/* Acidified CuSO4 blue solution */}
          <rect x="99" y="114" width="262" height="107" fill="#38bdf8" fillOpacity="0.38" />
          {/* Thick Impure Copper Anode (+) */}
          <rect x="142" y="84" width="32" height="114" rx="2" fill="#9a3412" stroke="#431407" strokeWidth="2" />
          {/* Thin Pure Copper Cathode (-) */}
          <rect x="296" y="84" width="12" height="114" rx="2" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />
          {/* Anode Mud settled underneath */}
          <path d="M132,218 Q158,200 186,218 Z" fill="#451a03" fillOpacity="0.85" />
          {/* External Circuit + DC Battery */}
          <path d="M158,84 L158,40 L214,40 M246,40 L302,40 L302,84" fill="none" stroke="#1e293b" strokeWidth="2.8" />
          <line x1="214" y1="28" x2="214" y2="52" stroke="#dc2626" strokeWidth="4" />
          <line x1="230" y1="34" x2="230" y2="46" stroke="#1e293b" strokeWidth="3" />
          <text x="158" y="74" fontSize="12" fontWeight="bold" fill="#dc2626" textAnchor="middle">+</text>
          <text x="302" y="74" fontSize="12" fontWeight="bold" fill="#1e293b" textAnchor="middle">−</text>
          <text x="230" y="160" fontSize="9.5" fontWeight="bold" fill="#0369a1" textAnchor="middle">Cu²⁺ → moves to Cathode</text>
        </g>
      );

    case 'chem-h2-lab':
      return (
        <g>
          {/* Reaction Test Tube */}
          <path d="M84,68 L84,186 C84,202 120,202 120,186 L120,68 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2.6" />
          <rect x="86" y="142" width="32" height="50" fill="#bae6fd" fillOpacity="0.55" />
          {/* Zinc granules + bubbles */}
          {[94, 102, 110, 98, 108].map((zx, i) => (
            <circle key={i} cx={zx} cy={184 - (i % 2) * 5} r="4" fill="#64748b" />
          ))}
          {[96, 106, 101].map((bx, i) => (
            <circle key={`b${i}`} cx={bx} cy={156 - i * 10} r="2.2" fill="#0ea5e9" />
          ))}
          {/* Cork */}
          <rect x="82" y="60" width="40" height="12" rx="2" fill="#92400e" />
          {/* Delivery tube dipping into soap trough */}
          <path d="M102,60 L102,42 L262,42 L262,188 L286,188" fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Soap Solution Trough */}
          <path d="M238,154 L238,208 L366,208 L366,154" fill="none" stroke="#334155" strokeWidth="3" />
          <rect x="240" y="170" width="124" height="36" fill="#38bdf8" fillOpacity="0.35" />
          {/* Rising H2 Soap Bubbles */}
          {[
            [292, 160, 8], [304, 140, 10], [296, 116, 11], [312, 96, 9],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.6" />
          ))}
          {/* Burning Candle + Pop Flame */}
          <rect x="350" y="96" width="14" height="44" rx="2" fill="#fef3c7" stroke="#b45309" strokeWidth="1.6" />
          <path d="M357,96 Q348,80 357,66 Q366,80 357,96 Z" fill="#f97316" stroke="#dc2626" strokeWidth="1.4" />
          <text x="357" y="58" fontSize="9" fontWeight="bold" fill="#dc2626" textAnchor="middle">POP!</text>
        </g>
      );

    case 'chem-steam':
      return (
        <g>
          {/* Tilted Horizontal Boiling Tube */}
          <g transform="rotate(8 170 96)">
            <rect x="58" y="80" width="194" height="36" rx="14" fill="#f8fafc" stroke="#334155" strokeWidth="2.8" />
            {/* Glass wool soaked in water */}
            <ellipse cx="88" cy="98" rx="20" ry="12" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="3 2" />
            {/* Metal Sample */}
            <rect x="166" y="89" width="38" height="18" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
            {/* Cork */}
            <rect x="242" y="82" width="12" height="32" fill="#92400e" />
          </g>
          {/* Bunsen Burner under metal */}
          <rect x="176" y="166" width="16" height="46" fill="#64748b" />
          <rect x="162" y="210" width="44" height="8" rx="2" fill="#334155" />
          <path d="M184,166 Q172,146 184,126 Q196,146 184,166 Z" fill="#f97316" />
          {/* Delivery tube to inverted gas jar */}
          <path d="M250,104 L308,112 L308,186 L364,186 L364,132" fill="none" stroke="#475569" strokeWidth="5" strokeLinejoin="round" />
          {/* Water Trough */}
          <rect x="322" y="148" width="106" height="58" fill="#38bdf8" fillOpacity="0.28" stroke="#334155" strokeWidth="2.5" />
          {/* Inverted Gas Jar */}
          <path d="M350,180 L350,74 C350,62 398,62 398,74 L398,180" fill="#f8fafc" fillOpacity="0.65" stroke="#334155" strokeWidth="2.6" />
          <text x="374" y="102" fontSize="9.5" fontWeight="bold" fill="#0284c7" textAnchor="middle">H₂ Gas</text>
        </g>
      );

    default:
      return null;
  }
}

export function ScienceDiagramLab({ discipline, onToast }: ScienceDiagramLabProps) {
  const diagrams = useMemo(
    () => SCIENCE_DIAGRAMS.filter((d) => d.discipline === discipline),
    [discipline]
  );

  const [selectedId, setSelectedId] = useState<string>(diagrams[0]?.id ?? '');
  const [mode, setMode] = useState<'study' | 'identify' | 'quiz'>('study');
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [targetIdx, setTargetIdx] = useState(0);
  const [identifyFeedback, setIdentifyFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [identifyScore, setIdentifyScore] = useState({ right: 0, tries: 0 });

  // Quiz mode state
  const [aiMcqsByDiagram, setAiMcqsByDiagram] = useState<Record<string, DiagramMcq[]>>({});
  const [choices, setChoices] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [loadingFresh, setLoadingFresh] = useState(false);
  const [freshError, setFreshError] = useState('');

  useEffect(() => {
    if (!diagrams.some((d) => d.id === selectedId)) {
      setSelectedId(diagrams[0]?.id ?? '');
    }
    setSelectedPartId(null);
    setTargetIdx(0);
    setIdentifyFeedback(null);
    setIdentifyScore({ right: 0, tries: 0 });
    setFreshError('');
  }, [discipline, diagrams, selectedId]);

  const activeDiagram: ScienceDiagramDef | undefined =
    diagrams.find((d) => d.id === selectedId) ?? diagrams[0];

  if (!activeDiagram) return null;

  const activePart = activeDiagram.parts[targetIdx % activeDiagram.parts.length];
  const inspectedPart = activeDiagram.parts.find((p) => p.id === selectedPartId) ?? activeDiagram.parts[0];
  const allMcqs: DiagramMcq[] = [
    ...activeDiagram.mcqs,
    ...(aiMcqsByDiagram[activeDiagram.id] ?? []),
  ];

  const handleLoadFreshMcqs = async (replaceExisting = false) => {
    setFreshError('');
    setLoadingFresh(true);
    const seenMap = readSeenMap();
    const exclude = Array.from(
      new Set([
        ...(seenMap[activeDiagram.id] ?? []),
        ...allMcqs.map((m) => m.question),
      ])
    ).slice(-25);

    try {
      const res = await fetch('/api/ai/chapter-mcqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: `CBSE Class 10 Science — ${discipline.toUpperCase()}`,
          chapterTitle: `${activeDiagram.chapter} — Diagram: ${activeDiagram.title}`,
          keyTopics: activeDiagram.parts.map((p) => `${p.label}: ${p.role}`).join(' | '),
          count: 5,
          excludeQuestions: exclude,
          hasMapWork: false,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.message || 'Could not generate new diagram questions.';
        setFreshError(msg);
        onToast(msg, 'error');
        return;
      }
      const incoming: DiagramMcq[] = (data.mcqs ?? []).map((m: DiagramMcq) => ({
        ...m,
        isAiFresh: true,
      }));
      if (incoming.length === 0) {
        setFreshError('No fresh questions returned. Please try again.');
        return;
      }
      setAiMcqsByDiagram((prev) => ({
        ...prev,
        [activeDiagram.id]: replaceExisting
          ? incoming
          : [...(prev[activeDiagram.id] ?? []), ...incoming],
      }));
      if (replaceExisting) {
        setChoices({});
        setChecked({});
      }
      seenMap[activeDiagram.id] = Array.from(
        new Set([...(seenMap[activeDiagram.id] ?? []), ...incoming.map((m) => m.question)])
      ).slice(-40);
      writeSeenMap(seenMap);
      onToast(`Loaded ${incoming.length} fresh diagram questions!`, 'success');
    } catch {
      const netMsg = 'Network error generating fresh diagram questions. Please retry.';
      setFreshError(netMsg);
      onToast(netMsg, 'error');
    } finally {
      setLoadingFresh(false);
    }
  };

  const handleSaveIdentifyScore = () => {
    if (identifyScore.tries === 0) return;
    const pct = Math.round((identifyScore.right / identifyScore.tries) * 100);
    addStudyHistoryItem({
      category: 'science-diagram',
      subject: `Science (${discipline})`,
      title: `Tap-to-Identify: ${activeDiagram.title}`,
      scoreLabel: `${identifyScore.right}/${identifyScore.tries} (${pct}%)`,
      scorePct: pct,
      summary: `${activeDiagram.chapter} · Accurate diagram node identification drill.`,
    });
    onToast('Diagram score saved to Study History!', 'success');
  };

  const handleSelectMcqOption = (mcq: DiagramMcq, idx: number) => {
    if (checked[mcq.id]) return;
    const nextChoices = { ...choices, [mcq.id]: idx };
    const nextChecked = { ...checked, [mcq.id]: true };
    setChoices(nextChoices);
    setChecked(nextChecked);

    // Save snapshot when all current questions are completed
    const answeredCount = allMcqs.filter((q) => nextChecked[q.id]).length;
    if (answeredCount === allMcqs.length && allMcqs.length > 0) {
      const right = allMcqs.filter((q) => nextChoices[q.id] === q.correctIndex).length;
      const pct = Math.round((right / allMcqs.length) * 100);
      addStudyHistoryItem({
        category: 'science-diagram',
        subject: `Science (${discipline})`,
        title: `Diagram Quiz: ${activeDiagram.title}`,
        scoreLabel: `${right}/${allMcqs.length} (${pct}%)`,
        scorePct: pct,
        summary: `${activeDiagram.chapter} · Completed ${allMcqs.length} MCQs on ${activeDiagram.shortTitle}.`,
        detailText: allMcqs
          .map(
            (q, i) =>
              `**Q${i + 1}.** ${q.question}\n- Your answer: ${q.options[nextChoices[q.id] ?? 0]}\n- Correct: **${q.options[q.correctIndex]}**`
          )
          .join('\n\n'),
      });
      onToast(`Quiz completed (${right}/${allMcqs.length}) & saved to History!`, 'success');
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
      {/* Diagram Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>NCERT Accurate Diagram Lab</span>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              {diagrams.length} Diagrams
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Study labelled parts, test yourself by tapping nodes, or solve diagram-specific board MCQs (+ load fresh AI questions).
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          {[
            { id: 'study', label: 'Study Labels', icon: Eye },
            { id: 'identify', label: 'Tap Quiz', icon: MousePointerClick },
            { id: 'quiz', label: `MCQs (${allMcqs.length})`, icon: HelpCircle },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id as typeof mode)}
              className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                mode === m.id
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <m.icon className="w-3.5 h-3.5" />
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Horizontal Diagram Picker */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {diagrams.map((d) => {
          const active = d.id === activeDiagram.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setSelectedId(d.id);
                setSelectedPartId(null);
                setTargetIdx(0);
                setIdentifyFeedback(null);
                setIdentifyScore({ right: 0, tries: 0 });
              }}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {d.shortTitle}
            </button>
          );
        })}
      </div>

      {/* Active Diagram Canvas + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-bold text-slate-900 dark:text-white">{activeDiagram.title}</span>
              <span className="text-slate-400 ml-2">{activeDiagram.chapter}</span>
            </div>
            {mode === 'identify' && (
              <div className="flex items-center gap-2">
                <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                  Score: {identifyScore.right}/{identifyScore.tries}
                </span>
                {identifyScore.tries > 0 && (
                  <button
                    type="button"
                    onClick={handleSaveIdentifyScore}
                    className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-semibold"
                  >
                    Save Score
                  </button>
                )}
              </div>
            )}
          </div>

          {mode === 'identify' && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900 dark:text-emerald-200">
              <span>
                Tap the diagram node for: <strong className="underline">{activePart.label}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setTargetIdx((i) => (i + 1) % activeDiagram.parts.length);
                  setIdentifyFeedback(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 font-semibold text-emerald-700 dark:text-emerald-300"
              >
                Skip / Next
              </button>
            </div>
          )}

          <svg
            viewBox={activeDiagram.viewBox}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 shadow-inner"
          >
            {renderDiagramArtwork(activeDiagram.id)}

            {/* Leader lines & labels (Study mode only) */}
            {mode === 'study' &&
              activeDiagram.parts.map((p) => {
                const isSelected = inspectedPart?.id === p.id;
                return (
                  <g key={`lbl-${p.id}`} className="pointer-events-none">
                    <line
                      x1={p.x}
                      y1={p.y}
                      x2={p.labelX}
                      y2={p.labelY}
                      stroke={isSelected ? '#059669' : '#64748b'}
                      strokeWidth={isSelected ? 1.6 : 0.9}
                      strokeDasharray="2.5 2"
                    />
                    <text
                      x={p.labelX}
                      y={p.labelY - 3}
                      fontSize="9"
                      fontWeight={isSelected ? 'bold' : '600'}
                      fill={isSelected ? '#047857' : '#334155'}
                      textAnchor={p.anchor ?? 'start'}
                    >
                      {p.label}
                    </text>
                  </g>
                );
              })}

            {/* Clickable hotspot dots */}
            {activeDiagram.parts.map((p) => {
              const isSelected = mode === 'study' && inspectedPart?.id === p.id;
              return (
                <g
                  key={p.id}
                  className="cursor-pointer"
                  onClick={() => {
                    if (mode === 'study') {
                      setSelectedPartId(p.id);
                    } else if (mode === 'identify') {
                      const ok = p.id === activePart.id;
                      setIdentifyScore((s) => ({
                        right: s.right + (ok ? 1 : 0),
                        tries: s.tries + 1,
                      }));
                      setIdentifyFeedback({
                        ok,
                        text: ok
                          ? `Correct! ${p.label} — ${p.role}`
                          : `That node is ${p.label}. Try finding ${activePart.label}.`,
                      });
                      if (ok) {
                        window.setTimeout(() => {
                          setTargetIdx((i) => (i + 1) % activeDiagram.parts.length);
                        }, 900);
                      }
                    } else {
                      setSelectedPartId(p.id);
                    }
                  }}
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isSelected ? 9 : 7.5}
                    fill={isSelected ? '#059669' : '#0f2942'}
                    stroke={isSelected ? '#bbf7d0' : '#38bdf8'}
                    strokeWidth="2"
                  />
                  <circle cx={p.x} cy={p.y} r="2.5" fill="#fff" />
                </g>
              );
            })}
          </svg>

          {mode === 'identify' && identifyFeedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-medium flex items-start gap-2 border ${
                identifyFeedback.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800'
              }`}
            >
              {identifyFeedback.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{identifyFeedback.text}</span>
            </div>
          )}

          <p className="text-[11px] text-slate-500">
            <strong>Board Tip:</strong> {activeDiagram.boardWeightHint}
          </p>
        </div>

        {/* Right Panel: Part Explorer OR Diagram MCQ Quiz */}
        <div className="lg:col-span-5 space-y-3">
          {mode !== 'quiz' ? (
            <div className="space-y-2.5">
              <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900/60 p-3.5 text-xs space-y-1">
                <div className="font-bold text-emerald-800 dark:text-emerald-300">
                  {inspectedPart.label}
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {inspectedPart.role}
                </p>
              </div>

              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 pt-1">
                All Labelled Parts ({activeDiagram.parts.length})
              </div>
              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                {activeDiagram.parts.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPartId(p.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-colors ${
                      inspectedPart.id === p.id
                        ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 font-semibold text-emerald-900 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-mono-num text-[10px] text-slate-400 mr-2">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={loadingFresh}
                  onClick={() => handleLoadFreshMcqs(false)}
                  className="min-h-[34px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-[11px] font-semibold inline-flex items-center gap-1.5"
                >
                  {loadingFresh ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Load More (+5 New)
                </button>
                <button
                  type="button"
                  disabled={loadingFresh}
                  onClick={() => handleLoadFreshMcqs(true)}
                  className="min-h-[34px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Fresh Set
                </button>
              </div>

              {freshError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2">
                  <span>{freshError}</span>
                  <button
                    type="button"
                    onClick={() => handleLoadFreshMcqs(false)}
                    className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" /> Retry
                  </button>
                </div>
              )}

              {allMcqs.map((q, qIdx) => {
                const isDone = Boolean(checked[q.id]);
                const picked = choices[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white leading-snug">
                        Q{qIdx + 1}. <MathContent content={q.question} />
                      </span>
                      {q.isAiFresh && (
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 shrink-0">
                          Fresh
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt, idx) => {
                        const right = idx === q.correctIndex;
                        let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-400';
                        if (isDone) {
                          if (right) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                          else if (picked === idx) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectMcqOption(q, idx)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg border transition-colors ${cls}`}
                          >
                            <MathContent content={opt} />
                          </button>
                        );
                      })}
                    </div>
                    {isDone && (
                      <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-[11px] text-slate-600 dark:text-slate-300">
                        <MathContent content={q.explanation} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
