import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_PRIMARY = 'gemini-4-hydrogen';
const MODEL_FAST = 'gemini-helium';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const SUBJECT_BLUEPRINTS: Record<string, string> = {
  'Mathematics Standard': `CBSE Class 10 Mathematics Standard (Code 041) — 2026-27 Official Pattern:
- Total Marks: 80 | Time: 3 Hours | Total Questions: 38
- Section A (Q1–Q20): 20 Questions x 1 mark = 20 marks (18 MCQs + 2 Assertion-Reason questions Q19 & Q20).
- Section B (Q21–Q25): 5 Very Short Answer (VSA) questions x 2 marks = 10 marks (Internal choice in 2 questions).
- Section C (Q26–Q31): 6 Short Answer (SA) questions x 3 marks = 18 marks (Internal choice in 2 questions).
- Section D (Q32–Q35): 4 Long Answer (LA) questions x 5 marks = 20 marks (Internal choice in 2 questions).
- Section E (Q36–Q38): 3 Case Study / Source-based questions x 4 marks = 12 marks (sub-parts 1+1+2 with internal choice in the 2-mark sub-part).
- Weightage focus: 50% Competency-based, 20% Select Response (MCQ), 30% Constructed Response. Higher algebraic/geometric rigor than Basic.`,

  'Mathematics Basic': `CBSE Class 10 Mathematics Basic (Code 241) — 2026-27 Official Pattern:
- Total Marks: 80 | Time: 3 Hours | Total Questions: 38
- Section A (Q1–Q20): 20 Questions x 1 mark = 20 marks (18 MCQs + 2 Assertion-Reason questions Q19 & Q20).
- Section B (Q21–Q25): 5 VSA questions x 2 marks = 10 marks (Internal choice in 2 questions).
- Section C (Q26–Q31): 6 SA questions x 3 marks = 18 marks (Internal choice in 2 questions).
- Section D (Q32–Q35): 4 LA questions x 5 marks = 20 marks (Internal choice in 2 questions).
- Section E (Q36–Q38): 3 Case Study questions x 4 marks = 12 marks (sub-parts 1+1+2 with internal choice).
- CRITICAL: Keep questions strictly aligned to NCERT fundamentals and Mathematics Basic (241) difficulty — avoid overly abstract Standard-level proofs or multi-step Olympiad traps.`,

  Science: `CBSE Class 10 Science (Code 086) — 2026-27 Official 3-Discipline Pattern:
- Total Marks: 80 | Time: 3 Hours | Total Questions: 39 across 3 discipline sections
- Section A: Biology (30 Marks, Q1–Q16): Q1–Q7 (7 MCQs x 1M), Q8–Q9 (2 Assertion-Reason x 1M), Q10–Q12 (3 VSA x 2M, 1 internal choice), Q13–Q14 (2 SA x 3M), Q15 (1 Case-Based x 4M, 1+1+2 with OR in 2M), Q16 (1 LA x 5M with internal choice).
- Section B: Chemistry (25 Marks, Q17–Q29): Q17–Q23 (7 MCQs x 1M), Q24 (1 Assertion-Reason x 1M), Q25 (1 VSA x 2M), Q26–Q27 (2 SA x 3M, 1 internal choice), Q28 (1 Case-Based x 4M, 1+1+2 with OR in 2M), Q29 (1 LA x 5M with internal choice).
- Section C: Physics (25 Marks, Q30–Q39): Q30–Q31 (2 MCQs x 1M), Q32 (1 Assertion-Reason x 1M), Q33–Q34 (2 VSA x 2M, 1 internal choice), Q35–Q37 (3 SA x 3M), Q38 (1 Case-Based x 4M, 1+1+2 with OR in 2M), Q39 (1 LA x 5M with internal choice).
- Embed balanced chemical equations, experimental setup diagrams, pH/thermal bar charts, reflex arc, circuit & ray diagrams as inline SVGs.`,

  'Social Science': `CBSE Class 10 Social Science (Code 087) — 2026-27 Official 4-Section Pattern:
- Total Marks: 80 | Time: 3 Hours | Total Questions: 38 across 4 equal 20-mark sections
- Section A: History (20 Marks, Q1–Q9): Q1–Q4 (4 MCQs x 1M), Q5 (1 VSA x 2M), Q6 (1 SA x 3M with OR), Q7 (1 LA x 5M with OR), Q8 (1 Source/Case-Based x 4M: 1+1+2), Q9 (Map Skill-Based x 2M from Nationalism in India, e.g. Congress Sessions / Satyagraha centres).
- Section B: Geography (20 Marks, Q10–Q19): Q10–Q15 (6 MCQs x 1M), Q16 (1 VSA x 2M), Q17 (1 LA x 5M with OR), Q18 (1 Case-Based x 4M: 1+1+2), Q19 (Map Skill-Based x 3M from CBSE 2026-27 prescribed dams, power plants, iron/steel, ports, airports).
- Section C: Political Science (20 Marks, Q20–Q28): Q20–Q23 (4 MCQs x 1M), Q24–Q25 (2 VSA x 2M), Q26 (1 SA x 3M), Q27 (1 LA x 5M with OR), Q28 (1 Case-Based x 4M: 1+1+2).
- Section D: Economics (20 Marks, Q29–Q38): Q29–Q34 (6 MCQs x 1M), Q35–Q37 (3 SA x 3M), Q38 (1 LA x 5M with OR, e.g. state development comparison table).`,

  English: `CBSE Class 10 English Language & Literature (Code 184) — 2026-27 Official Pattern:
- Total Marks: 80 | Time: 3 Hours | Total Questions: 11
- Section A Reading Skills (20M): Q1 Discursive Passage (400–450 words, 10M) + Q2 Case-Based Factual Passage with visual/data/SWOT table (200–250 words, 10M).
- Section B Writing Skills & Grammar (20M): Q3 Grammar (attempt 10 of 12: Determiners, Tenses, Modals, Subject-Verb Concord, Reported Speech = 10M); Q4 Formal Letter (100–120 words, 5M, internal choice); Q5 Analytical Paragraph based on chart/map/SWOT data (100–120 words, 5M, internal choice).
- Section C Literature Textbooks (40M): Q6 Extract from Prose (5M), Q7 Extract from Poetry (5M), Q8 Four Short Answers First Flight (4x3=12M), Q9 Two Short Answers Footprints Without Feet (2x3=6M), Q10 One Long Answer First Flight (6M), Q11 One Long Answer Footprints Without Feet (6M).`,

  'Hindi A': `CBSE Class 10 Hindi Course A (Code 002) — 2026-27 Official Pattern:
- Total Marks: 80 | Time: 3 Hours | Total Questions: 15 (Write completely in clean Devanagari Hindi).
- खंड क (अपठित बोध): 14 अंक (अपठित गद्यांश 7M + अपठित काव्यांश 7M).
- खंड ख (व्यावहारिक व्याकरण): 16 अंक (रचना के आधार पर वाक्य भेद, वाच्य, पद परिचय, अलंकार).
- खंड ग (पाठ्यपुस्तक क्षितिज भाग-2 एवं कृतिका भाग-2): 30 अंक (पठित गद्यांश/काव्यांश एवं वर्णनात्मक प्रश्न).
- खंड घ (रचनात्मक लेखन): 20 अंक (अनुच्छेद लेखन 6M, औपचारिक/अनौपचारिक पत्र 5M, स्ववृत्त/ई-मेल 5M, विज्ञापन/संदेश लेखन 4M).`,

  'Hindi B': `CBSE Class 10 Hindi Course B (Code 085) — 2026-27 Official Pattern:
- Total Marks: 80 | Time: 3 Hours (Write completely in clean Devanagari Hindi).
- खंड क (अपठित बोध): 14 अंक (दो अपठित गद्यांश).
- खंड ख (व्यावहारिक व्याकरण): 16 अंक (पदबंध, रचना के आधार पर वाक्य रूपांतरण, समास, मुहावरे).
- खंड ग (पाठ्यपुस्तक स्पर्श भाग-2 एवं संचयन भाग-2): 30 अंक.
- खंड घ (रचनात्मक लेखन): 20 अंक (अनुच्छेद, औपचारिक पत्र, सूचना लेखन, विज्ञापन लेखन, लघुकथा/ई-मेल).`,

  Sanskrit: `CBSE Class 10 Sanskrit (Code 122) — 2026-27 Official Pattern:
- Total Marks: 80 | Time: 3 Hours (Write in clean Devanagari Sanskrit with proper halant/visarga).
- खण्डः क (अपठितावबोधनम्): 10 अंक
- खण्डः ख (रचनात्मकं कार्यम्): 15 अंक (पत्रलेखनम्, चित्रवर्णनम्/अनुच्छेदलेखनम्, अनुवादः)
- खण्डः ग (अनुप्रयुक्तव्याकरणम्): 25 अंक (सन्धिः, समासः, प्रत्ययाः, वाच्यपरिवर्तनम्, समयः, अव्ययपदानि, अशुद्धिसंशोधनम्)
- खण्डः घ (पठितावबोधनम् - शेमुषी भाग-2): 30 अंक`,

  'Information Technology': `CBSE Class 10 Information Technology (Code 402) — 2026-27 Official Pattern:
- Total Marks: 50 | Time: 2 Hours | Total Questions: 21
- Section A (Objective Type Questions - 24 Marks): Q1 Employability Skills (4 of 6 x 1M = 4M); Q2–Q5 Subject Specific Skills (20 of 24 x 1M = 20M covering Digital Documentation, Electronic Spreadsheet, DBMS/LibreOffice Base, Health Safety & Security).
- Section B (Subjective Type Questions - 26 Marks): Q6–Q10 Employability Skills (3 of 5 x 2M = 6M); Q11–Q16 Subject Specific Short Answer (4 of 6 x 2M = 8M); Q17–Q21 Subject Specific Long/Competency Answer (3 of 5 x 4M = 12M).`,

  'Artificial Intelligence': `CBSE Class 10 Artificial Intelligence (Code 417) — 2026-27 Official Pattern:
- Total Marks: 50 | Time: 2 Hours | Total Questions: 21
- Section A (Objective Type Questions - 24 Marks): Q1 Employability Skills (4 of 6 x 1M = 4M); Q2–Q5 Subject Specific Skills (20 of 24 x 1M = 20M covering AI Project Cycle, Advance Concepts of Modeling, Evaluating Models, Statistical Data, Computer Vision, NLP).
- Section B (Subjective Type Questions - 26 Marks): Q6–Q10 Employability Skills (3 of 5 x 2M = 6M); Q11–Q16 Subject Specific Short Answer (4 of 6 x 2M = 8M); Q17–Q21 Subject Specific Long/Competency Answer (3 of 5 x 4M = 12M).`,
};

const ALLOWED_MODES = new Set(['Board Simulator', 'Practice Paper', 'Challenge Paper']);
const ALLOWED_SETS = new Set(['Set A', 'Set B', 'Set C']);
const ALLOWED_UPLOAD_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'application/pdf']);

function mapGeminiError(err: unknown): { status: number; code: string; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg === 'GEMINI_API_KEY_MISSING') {
    return {
      status: 503,
      code: 'GEMINI_API_KEY_MISSING',
      message: 'Gemini API key is not configured on the server. Set GEMINI_API_KEY in Settings > Secrets to use live AI features.',
    };
  }
  const lower = msg.toLowerCase();
  if (
    lower.includes('free tier is not available') ||
    lower.includes('set up billing') ||
    lower.includes('upgrade to the paid tier') ||
    lower.includes('project-unavailable')
  ) {
    return {
      status: 403,
      code: 'BILLING_REQUIRED',
      message:
        'Your API key is detected, but the Gemini API free tier is not available for this project. Enable billing at aistudio.google.com/billing or select a billing-enabled key in Settings > Secrets.',
    };
  }
  if (msg.includes('401') || msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RATE_LIMIT',
      message: 'AI rate limit reached temporarily. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    code: 'AI_ERROR',
    message: msg || 'Failed to generate AI response.',
  };
}

function isNonRetryableGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg === 'GEMINI_API_KEY_MISSING' ||
    msg.includes('400') ||
    msg.includes('401') ||
    msg.includes('403') ||
    msg.includes('429') ||
    msg.includes('INVALID_ARGUMENT') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

function extractInteractionText(interaction: unknown): string {
  if (!interaction || typeof interaction !== 'object') return '';
  const obj = interaction as {
    output_text?: string;
    steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
    outputs?: Array<{ type?: string; text?: string }>;
  };
  if (Array.isArray(obj.steps) && obj.steps.length > 0) {
    const parts: string[] = [];
    for (const step of obj.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (typeof item?.text === 'string' && item.text.trim()) {
            parts.push(item.text);
          }
        }
      }
    }
    const joined = parts.join('\n').trim();
    if (joined) return joined;
  }
  if (Array.isArray(obj.outputs) && obj.outputs.length > 0) {
    const outParts = obj.outputs
      .map((item) => (typeof item?.text === 'string' ? item.text : ''))
      .filter(Boolean);
    const joined = outParts.join('\n').trim();
    if (joined) return joined;
  }
  return typeof obj.output_text === 'string' ? obj.output_text : '';
}

function parseJsonSafely<T>(raw: string, fallback: T): T {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(unfenced) as T;
  } catch {
    const startObj = unfenced.indexOf('{');
    const endObj = unfenced.lastIndexOf('}');
    if (startObj !== -1 && endObj > startObj) {
      try {
        return JSON.parse(unfenced.slice(startObj, endObj + 1)) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

async function runInteractionWithFallback(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['interactions']['create']>[0]
): Promise<{ text: string; modelUsed: string }> {
  const reqParams = params as {
    model: string;
    generation_config?: { thinking_level?: string };
    [k: string]: unknown;
  };
  try {
    const interaction = await ai.interactions.create(reqParams as unknown as Parameters<GoogleGenAI['interactions']['create']>[0]);
    const text = extractInteractionText(interaction);
    if (text.trim()) {
      return { text, modelUsed: reqParams.model };
    }
    if (reqParams.model !== MODEL_FAST) {
      const fastParams = { ...reqParams, model: MODEL_FAST };
      if (fastParams.generation_config?.thinking_level === 'medium') {
        fastParams.generation_config = { ...fastParams.generation_config, thinking_level: 'low' };
      }
      const fastInteraction = await ai.interactions.create(fastParams as unknown as Parameters<GoogleGenAI['interactions']['create']>[0]);
      return { text: extractInteractionText(fastInteraction), modelUsed: MODEL_FAST };
    }
    return { text: '', modelUsed: reqParams.model };
  } catch (err) {
    if (reqParams.model !== MODEL_FAST && !isNonRetryableGeminiError(err)) {
      console.warn(`[AI Fallback] ${reqParams.model} failed (${err instanceof Error ? err.message : 'unknown'}), retrying with ${MODEL_FAST}`);
      const fastParams = { ...reqParams, model: MODEL_FAST };
      if (fastParams.generation_config?.thinking_level === 'medium') {
        fastParams.generation_config = { ...fastParams.generation_config, thinking_level: 'low' };
      }
      const fastInteraction = await ai.interactions.create(fastParams as unknown as Parameters<GoogleGenAI['interactions']['create']>[0]);
      return { text: extractInteractionText(fastInteraction), modelUsed: MODEL_FAST };
    }
    throw err;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/ai/sample-paper', async (req: Request, res: Response) => {
    try {
      const {
        subject,
        mode = 'Board Simulator',
        setLabel = 'Set A',
        scope = 'Full Syllabus',
        difficulty = 'Exact Board Level',
        totalMarks,
        durationMinutes,
        chapters = [],
        questionTypes = [],
        includeMarkingScheme = true,
      } = req.body ?? {};

      if (typeof subject !== 'string' || !SUBJECT_BLUEPRINTS[subject]) {
        res.status(400).json({ error: 'INVALID_SUBJECT', message: 'Select a valid CBSE Class 10 subject.' });
        return;
      }
      if (!ALLOWED_MODES.has(mode) || !ALLOWED_SETS.has(setLabel)) {
        res.status(400).json({ error: 'INVALID_PARAMS', message: 'Invalid paper generation mode or set.' });
        return;
      }

      const ai = getGeminiClient();
      const blueprint = SUBJECT_BLUEPRINTS[subject];
      const safeChapters = Array.isArray(chapters)
        ? chapters.filter((c) => typeof c === 'string').slice(0, 20).join(', ')
        : '';
      const safeTypes = Array.isArray(questionTypes)
        ? questionTypes.filter((q) => typeof q === 'string').slice(0, 12).join(', ')
        : '';

      const targetMarks =
        typeof totalMarks === 'number' && totalMarks >= 10 && totalMarks <= 100
          ? totalMarks
          : subject === 'Information Technology' || subject === 'Artificial Intelligence'
            ? 50
            : scope.includes('40M')
              ? 40
              : 80;
      const targetDuration =
        typeof durationMinutes === 'number' && durationMinutes >= 15 && durationMinutes <= 240
          ? durationMinutes
          : targetMarks <= 40
            ? 90
            : subject === 'Information Technology' || subject === 'Artificial Intelligence'
              ? 120
              : 180;

      const systemInstruction = `You are an expert CBSE Class 10 Board Examination Paper Setter & Typographer for Academic Session 2026–27.
Your output will be rendered inside a .boardmate-paper typographic container that supports styled CBSE print classes and MathJax v3 LaTeX.
CRITICAL RULES:
1. Build a realistic exam masthead at the very top using:
   <div class="paper-masthead">
     <div style="font-size:0.75rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">CBSE CLASS X • SESSION 2026–27 • AI-GENERATED PRACTICE PAPER (${setLabel})</div>
     <h2 style="margin:0.25rem 0;font-size:1.25rem;font-weight:800;">${subject.toUpperCase()}</h2>
     <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;font-size:0.8rem;font-weight:600;margin-top:0.35rem;">
       <span>Time Allowed: ${Math.round(targetDuration / 60)} Hours (${targetDuration} mins)</span>
       <span>Design: 50% Competency • 20% MCQ • 30% Constructed</span>
       <span>Maximum Marks: ${targetMarks}</span>
     </div>
   </div>
   Follow immediately with a <div class="paper-instructions"><strong>General Instructions:</strong><ol>...</ol></div> block. NEVER label the paper as an Official CBSE Released Paper.
2. Follow this exact subject blueprint strictly (do NOT skip questions or compress sections):
${blueprint}
3. Use semantic section banners: <div class="paper-section-bar">Section – A (...)</div> for every section. Mark marks on the right or inline cleanly like [1], [2], [3], [5], [4], and internal choices clearly with — OR —.
4. Competency Excellence (Match & Surpass Benchmark Set 02):
   - Use <div class="paper-error-box">...</div> for step-critique / "Find the Error" questions (e.g., Maths Trigonometry/Algebra step analysis) or Student Dialogue evaluation.
   - Use <div class="paper-source-box">...</div> for Case-Study / Source-Based vignettes & extracts.
   - Use bordered HTML <table>...</table> for Assertion-Reason directions, SWOT matrices, comparative data, or state/sector indicators.
   - For Hindi A/B writing advertisements, use <div class="hindi-box-format">...</div>.
5. For ALL math equations, chemical formulas, and scientific symbols, use LaTeX delimiters $...$ for inline and $$...$$ for display math.
6. Embed AT LEAST 3 self-contained, crisp inline SVG diagrams (<svg viewBox="0 0 380 190" class="boardmate-svg">...</svg>) with clear text labels and high-contrast strokes (#0f172a / #2563eb / #059669):
   - Maths: BPT/Similarity triangles, circles/tangents, trigonometry height-distance figure, coordinate grid / data chart, or mensuration solid.
   - Science: Experimental apparatus, pH/thermal bar chart, reflex arc flowchart, electric circuit, or lens/prism ray diagram.
   - SST: Historical unification timeline, federal balance-of-power diagram, India schematic map outline with labelled pins for Q9/Q19, or Economics sector/development bar chart.
   - English: Grouped/stacked survey bar chart for Q2 Case Passage and Analytical Paragraph Q5A + SWOT table for Q5B.
7. Mode guidance:
   - Board Simulator: Match the 2026–27 CBSE SQP structure, competency ratio (50% competency), and marking scheme tone verbatim.
   - Practice Paper: Generate fresh, non-repetitive NCERT concept-based questions following the blueprint.
   - Challenge Paper: Focus on demanding competency, multi-concept, case-study, and assertion-reason problems while staying strictly inside the 2026–27 NCERT syllabus (no deleted topics).
8. Output structure:
   - First, output ONLY the complete Question Paper HTML.
   - ${includeMarkingScheme ? 'Then output the exact standalone separator line: ===MARKING_SCHEME=== followed by a complete, tabular Step-Wise CBSE Marking Scheme (<table><thead><tr><th>Q. No.</th><th>Answer Key / Step-Wise Value Points</th><th>Marks</th></tr></thead><tbody>...</tbody></table>) showing ½ + ½ mark splits and final answers.' : 'Do NOT include an answer key or marking scheme.'}`;

      const prompt = `Generate a complete ${mode} (${setLabel}) for CBSE Class 10 ${subject}.
- Scope: ${String(scope).slice(0, 80)}
- Target Marks: ${targetMarks} | Time Allowed: ${targetDuration} minutes
- Difficulty: ${String(difficulty).slice(0, 60)}
${safeChapters ? `- Focus Chapters: ${safeChapters}` : '- Coverage: Complete prescribed 2026-27 NCERT syllabus (exclude deleted chapters)'}
${safeTypes ? `- Question Types Emphasized: ${safeTypes}` : ''}
Produce thorough, authentic board-standard questions with at least 3 high-clarity inline SVG diagrams/charts and structured tables.`;

      const { text: raw, modelUsed } = await runInteractionWithFallback(ai, {
        model: MODEL_PRIMARY,
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'medium' },
        store: false,
      });

      if (!raw.trim()) {
        res.status(502).json({ error: 'EMPTY_RESPONSE', message: 'AI returned an empty paper. Please try again.' });
        return;
      }

      const [paperPart, markingPart = ''] = raw.split('===MARKING_SCHEME===');
      res.json({
        paperContent: paperPart.trim(),
        markingSchemeContent: markingPart.trim(),
        modelUsed,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/sample-paper]', mapped.code, mapped.message);
      }
      res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
    }
  });

  app.post('/api/ai/chapter-practice', async (req: Request, res: Response) => {
    try {
      const { subject, chapter, difficulty = 'Moderate', count = 10 } = req.body ?? {};
      if (typeof subject !== 'string' || typeof chapter !== 'string' || !chapter.trim()) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Subject and chapter are required.' });
        return;
      }
      const safeCount = Math.min(20, Math.max(5, Number(count) || 10));
      const ai = getGeminiClient();

      const systemInstruction = `You are a CBSE Class 10 NCERT Chapter Practice Generator (Session 2026-27).
Generate exactly ${safeCount} high-yield CBSE board-style questions for the given subject and chapter.
Mix question types authentically: MCQs (1M), Assertion-Reason (1M), Short Answer (2M/3M), Case-Based (4M), and Long Answer (5M) proportional to ${safeCount} questions.
Use LaTeX ($...$, $$...$$) for all math/chemical equations.
Separate the Answer Key & Step-Wise Marking Scheme after the exact delimiter line:
===MARKING_SCHEME===
Note: If Mathematics Basic is selected, keep difficulty strictly aligned to Code 241 NCERT fundamentals.`;

      const prompt = `Subject: ${subject.slice(0, 64)}
Chapter: ${chapter.slice(0, 140)}
Difficulty: ${String(difficulty).slice(0, 40)}
Question Count: ${safeCount}
Exclude any deleted NCERT 2026-27 syllabus topics.`;

      const { text: raw } = await runInteractionWithFallback(ai, {
        model: MODEL_PRIMARY,
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      if (!raw.trim()) {
        res.status(502).json({ error: 'EMPTY_RESPONSE', message: 'AI returned empty chapter questions. Please try again.' });
        return;
      }
      const [questionsPart, markingPart = ''] = raw.split('===MARKING_SCHEME===');
      res.json({
        questionsContent: questionsPart.trim(),
        markingSchemeContent: markingPart.trim(),
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/chapter-practice]', mapped.code, mapped.message);
      }
      res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
    }
  });

  app.post('/api/ai/doubt-solver', async (req: Request, res: Response) => {
    try {
      const { question, subject = 'General Class 10', history = [], fileBase64, fileMimeType } = req.body ?? {};
      if (typeof question !== 'string' || !question.trim()) {
        if (!fileBase64) {
          res.status(400).json({ error: 'INVALID_INPUT', message: 'Please enter a question or attach an image/PDF.' });
          return;
        }
      }

      const ai = getGeminiClient();
      const systemInstruction = `You are BoardMate 10 AI Tutor, a CBSE Class 10 Board Exam Mentor (2026-27 NCERT Syllabus).
Respond using this clear 8-part CBSE Board Format (compact, readable headings):
1. **Concept & Chapter Identified**
2. **What the Question Asks**
3. **Key Theory / Formula**
4. **Step-by-Step Board Solution** (highlight step-wise marks like [½ mark], [1 mark])
5. **Why Each Step Works**
6. **Final Board-Exam Answer**
7. **Common Mistakes to Avoid**
8. **Similar Practice Question**

Use LaTeX ($...$ inline, $$...$$ block) for all formulas and equations.
If the user asks in Hindi or asks for Hindi medium explanation, provide clean Devanagari Hindi alongside key English board terms.`;

      const contentBlocks: Array<{ type: string; text?: string; mime_type?: string; data?: string }> = [];
      if (typeof fileBase64 === 'string' && fileBase64.length > 0 && typeof fileMimeType === 'string') {
        if (!ALLOWED_UPLOAD_MIMES.has(fileMimeType)) {
          res.status(400).json({ error: 'INVALID_FILE', message: 'Only PNG, JPEG, WEBP images or PDF files are supported.' });
          return;
        }
        contentBlocks.push({
          type: fileMimeType === 'application/pdf' ? 'document' : 'image',
          mime_type: fileMimeType,
          data: fileBase64,
        });
      }

      const safeHistory = Array.isArray(history)
        ? history
            .filter((m) => m && typeof m.role === 'string' && typeof m.text === 'string')
            .slice(-6)
            .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text.slice(0, 1500)}`)
            .join('\n')
        : '';

      const promptText = `${safeHistory ? `Previous Conversation:\n${safeHistory}\n\n` : ''}Subject Context: ${String(subject).slice(0, 64)}\nStudent Doubt: ${String(question || 'Please solve and explain the attached problem step-by-step for CBSE Class 10.').slice(0, 4000)}`;
      contentBlocks.push({ type: 'text', text: promptText });

      const { text: raw } = await runInteractionWithFallback(ai, {
        model: MODEL_PRIMARY,
        input: contentBlocks as unknown as string,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      if (!raw.trim()) {
        res.status(502).json({ error: 'EMPTY_RESPONSE', message: 'AI Tutor returned an empty response. Please try again.' });
        return;
      }

      res.json({
        answer: raw,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/doubt-solver]', mapped.code, mapped.message);
      }
      res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
    }
  });

  app.post('/api/ai/math-solver', async (req: Request, res: Response) => {
    try {
      const { problem, mathTrack = 'standard', answerWritingMode = true, fileBase64, fileMimeType } = req.body ?? {};
      if ((!problem || typeof problem !== 'string' || !problem.trim()) && !fileBase64) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Enter a maths problem or upload an image.' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = `You are a CBSE Class 10 Mathematics (${mathTrack === 'basic' ? 'Basic Code 241' : 'Standard Code 041'}) Board Examiner & Coach.
Always structure your reply clearly with:
- **Chapter & Concept**
- **Given & To Prove / Find**
- **Relevant Formula / Theorem**
- **Complete Step-by-Step Board Working** ${answerWritingMode ? '(explicitly annotate step-wise marks like [½ M], [1 M] to teach board presentation)' : ''}
- **Common Mistakes Students Make**
- **Final Boxed Answer**

Use clean LaTeX ($...$, $$...$$). Include an inline <svg> geometry figure if the question involves triangles, circles, trigonometry heights/distances, or surface areas.`;

      const contentBlocks: Array<{ type: string; text?: string; mime_type?: string; data?: string }> = [];
      if (typeof fileBase64 === 'string' && fileBase64.length > 0 && typeof fileMimeType === 'string') {
        if (!ALLOWED_UPLOAD_MIMES.has(fileMimeType) || fileMimeType === 'application/pdf') {
          res.status(400).json({ error: 'INVALID_FILE', message: 'Upload a PNG, JPEG, or WEBP image of the maths question.' });
          return;
        }
        contentBlocks.push({ type: 'image', mime_type: fileMimeType, data: fileBase64 });
      }
      contentBlocks.push({
        type: 'text',
        text: String(problem || 'Solve the maths question shown in this image in full CBSE Class 10 board format.').slice(0, 4000),
      });

      const { text: raw } = await runInteractionWithFallback(ai, {
        model: MODEL_PRIMARY,
        input: contentBlocks as unknown as string,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'medium' },
        store: false,
      });

      if (!raw.trim()) {
        res.status(502).json({ error: 'EMPTY_RESPONSE', message: 'AI Math Solver returned an empty response. Please try again.' });
        return;
      }

      res.json({ solution: raw });
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/math-solver]', mapped.code, mapped.message);
      }
      res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
    }
  });

  app.post('/api/ai/evaluate-writing', async (req: Request, res: Response) => {
    try {
      const { taskType, promptText, studentResponse, wordLimit = '100-120 words' } = req.body ?? {};
      if (typeof studentResponse !== 'string' || studentResponse.trim().length < 15) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Please write at least 15 characters to evaluate.' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = `You are a CBSE Class 10 English Language & Literature (184) Writing Evaluator.
Evaluate the student's response against the CBSE 2026-27 5-mark Writing Rubric (Format: 1M, Content: 2M, Organisation & Expression: 1M, Accuracy/Grammar: 1M).
CRITICAL: Label the score clearly as an "Indicative Practice Score (Not an Official CBSE Score)".
Provide structured JSON output only.`;

      const { text: raw } = await runInteractionWithFallback(ai, {
        model: MODEL_FAST,
        input: `Task Type: ${String(taskType || 'Formal Letter').slice(0, 80)}
Expected Word Limit: ${String(wordLimit).slice(0, 40)}
Prompt Given to Student: ${String(promptText || 'Standard CBSE board prompt').slice(0, 1000)}
Student Response:\n${studentResponse.slice(0, 6000)}`,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              indicativeScore: { type: 'number' },
              maxScore: { type: 'number' },
              wordCountAssessment: { type: 'string' },
              formatFeedback: { type: 'string' },
              contentFeedback: { type: 'string' },
              grammarAndExpression: { type: 'string' },
              improvedVersion: { type: 'string' },
            },
            required: [
              'indicativeScore',
              'maxScore',
              'wordCountAssessment',
              'formatFeedback',
              'contentFeedback',
              'grammarAndExpression',
              'improvedVersion',
            ],
          },
        },
      });

      const parsed = parseJsonSafely<{
        indicativeScore: number;
        maxScore: number;
        wordCountAssessment: string;
        formatFeedback: string;
        contentFeedback: string;
        grammarAndExpression: string;
        improvedVersion: string;
      } | null>(raw, null);
      if (!parsed) {
        res.status(502).json({ error: 'INVALID_AI_JSON', message: 'AI evaluation could not be parsed cleanly. Please try again.' });
        return;
      }
      res.json(parsed);
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/evaluate-writing]', mapped.code, mapped.message);
      }
      res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
    }
  });

  app.post('/api/ai/evaluate-mock', async (req: Request, res: Response) => {
    try {
      const { subject, answers } = req.body ?? {};
      if (!Array.isArray(answers) || answers.length === 0) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Provide subjective answers to evaluate.' });
        return;
      }

      const ai = getGeminiClient();
      const safeAnswers = answers.slice(0, 10).map((a: Record<string, unknown>) => ({
        qNo: String(a.qNo ?? ''),
        question: String(a.question ?? '').slice(0, 600),
        maxMarks: Number(a.maxMarks ?? 2),
        markingPoints: String(a.markingPoints ?? '').slice(0, 600),
        studentAnswer: String(a.studentAnswer ?? '').slice(0, 1500),
      }));

      const { text: raw } = await runInteractionWithFallback(ai, {
        model: MODEL_FAST,
        input: `Subject: ${String(subject || 'CBSE Class 10').slice(0, 64)}
Evaluate these subjective mock responses indicatively against the marking points. Never claim to replace an official CBSE examiner.
Items:\n${JSON.stringify(safeAnswers)}`,
        system_instruction: 'Return indicative per-question feedback and score in JSON format.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              evaluations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    qNo: { type: 'string' },
                    indicativeMarks: { type: 'number' },
                    feedback: { type: 'string' },
                  },
                  required: ['qNo', 'indicativeMarks', 'feedback'],
                },
              },
            },
            required: ['evaluations'],
          },
        },
      });

      const parsed = parseJsonSafely<{ evaluations: Array<{ qNo: string; indicativeMarks: number; feedback: string }> }>(
        raw,
        { evaluations: [] }
      );
      res.json(parsed);
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/evaluate-mock]', mapped.code, mapped.message);
      }
      res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BoardMate 10 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
