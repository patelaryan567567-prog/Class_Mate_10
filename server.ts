import 'dotenv/config';
import express, { type Request, type Response } from 'express';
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

const SUBJECT_PYQ_BLUEPRINTS: Record<string, string> = {
  'Mathematics Standard': `AUTHENTIC CBSE 2024–2026 PYQ & DIAGRAM ARCHETYPE BANK (INCLUDE ≥6 TEXTBOOK-GRADE SVGs — USE THESE EXACT PYQs OR VERIFIED ISOMORPHIC VARIANTS WITH CHANGED DATA):
1. [SVG Required — BPT with Algebraic Fraction Trap, 1M MCQ]: Triangle DEF (or ABC) with line AB || EF (MUST draw parallel arrow markers '>' on both lines!). Mark four segments with algebraic expressions like 2x, 3x+1, x, and 2x - 1/2 (or equivalent giving a quadratic with an invalid root like 0 or negative!). Options MUST include the trap root (e.g., "(A) 0, 2  (B) 2 only  (C) -2  (D) 1") testing rejection of zero/negative length.
2. [SVG Required — 3D Isometric Solid Carved Out, 1M MCQ or 5M LA]: Solid cube of edge l (or cylinder/hemisphere) with maximum-size inverted cone (or hemisphere) carved out. SVG MUST use solid outer edges, DASHED hidden back edges (stroke-dasharray="4 3"), elliptical top opening, and cone vertex touching bottom face! E.g. find volume of carved cone = πl³/12, or TSA/remaining volume of composite vessel/tent/toy.
3. [SVG Required — Circles: Tangent + Radius Angle Trig, 1M MCQ]: Circle centre O, radius r, tangent PT meeting radius OT with a RIGHT-ANGLE box mark at T, secant/line OP with ∠POT = 45° (or 30°/60°). Ask length of OP (e.g., r√2) or PT.
4. [SVG Required — Circles: Two External Tangents + Chord, 1M MCQ]: External point P with tangents PA and PB to circle centre O, chord AB drawn, angle arc marked ∠OAB = 15° (or 20°/25°/35°). Ask ∠APB (= 2×∠OAB) with clean labelled SVG.
5. [SVG Required — Triangles: Intersecting Right Triangles Similarity Proof, 2M/3M]: Two right triangles PRQ and PSQ on the same hypotenuse PQ (or opposite sides), with PR and QS intersecting at T. SVG MUST draw right-angle corner boxes at S and R! Prove ST × TQ = PT × TR (or similar ratio product) using AA similarity.
6. [SVG Required — Areas Related to Circles: Hatched/Shaded Minor Segment & Major Sector Perimeter, 3M]: Circle centre O, radius 7 cm (or 14/21 cm), chord AB subtending 120° (or 90°/60°) at O, point C on major arc. SVG MUST define a <pattern> diagonal hatch or light tinted shading for the minor segment, label O, A, B, C, and 120° arc! Give area of ΔOAB (e.g. 21.2 cm²) and ask BOTH (i) perimeter of major sector OACB AND (ii) area of shaded minor segment.
7. [Trig Identity Proof, 3M/5M]: Authentic CBSE identity e.g. (sin A + sec A)² + (cos A + cosec A)² = (1 + sec A cosec A)², OR (tan θ/(1-cot θ)) + (cot θ/(1-tan θ)) = 1 + sec θ cosec θ, OR √((1+sin A)/(1-sin A)) = sec A + tan A.
8. [SVG Required — Case Study 1: Probability with Modified/Two Decks of Cards, 4M (1+1+2 with OR)]: Two identical packs of 52 cards mixed together (104 cards), 3 specific cards dropped (e.g., Queen of Hearts, Ten of Spades, Ace of Clubs; or changed cards!). Include a crisp SVG depicting two playing-card decks/dropped cards box. Sub-parts: (i) face card, (ii) king or queen, (iii)(a) compare queen probability if none dropped & justify OR (iii)(b) jack probability comparison.
9. [SVG Required — Case Study 2: Heights & Distances Car Approaching Building, 4M (1+1+2 with OR)]: Observer at top of building sees a car at angle of depression 30°; after 6 s (or 8 s/10 s) at uniform speed, angle becomes 60° and car is 25 m (or 20 m/30 m) from base. SVG MUST show BOTH a neat side-scene sketch (brick building + car) AND a geometric right-triangle diagram with horizontal dashed line of sight & curved angle-of-depression arrows (30° and 60°)! Sub-parts: (i) height of building, (ii) distance between two positions, (iii)(a) total time to foot OR (iii)(b) observer-to-car line-of-sight distance at 60°.
10. [SVG/Table Required — Case Study 3: Statistics/AP/Coordinate Geometry, 4M]: Real-world grouped frequency distribution (missing frequencies x, y given median, OR mode/mean bar chart SVG), OR AP savings/auditorium/sports track, OR city grid coordinate park SVG.
11. [Additional Classic PYQs]: BPT statement & proof (5M), tangents from external point equal length / circumscribing quadrilateral AB+CD=AD+BC (3M/5M), concentric circles chord touching inner circle, quadratic boat/train speed word problem, "Find the Error" step-critique box.`,

  'Mathematics Basic': `AUTHENTIC CBSE 2024–2026 BASIC (241) PYQ & DIAGRAM ARCHETYPE BANK (INCLUDE ≥5 TEXTBOOK-GRADE SVGs — STRICTLY NCERT FUNDAMENTALS, ZERO OLYMPIAD TRAPS):
1. [SVG Required — BPT / Similarity Triangle, 1M/2M]: ΔABC with DE || BC (parallel arrow markers '>'!), simple linear/integer side lengths (e.g., AD=3, DB=6, AE=2, find EC).
2. [SVG Required — Circles Tangent + Radius, 1M/2M]: Tangent PT to circle centre O radius r, right-angle mark at T, ∠POT = 45° or 60° (or given OP=13, OT=5, find PT).
3. [SVG Required — Two Tangents + Chord, 1M/2M]: Tangents PA, PB from P to circle O, given ∠AOB or ∠OAB, find ∠APB.
4. [SVG Required — Areas Related to Circles: Shaded Sector/Segment, 3M]: Radius 7 cm or 14 cm, angle 60°/90°/120°, hatched shaded segment/sector SVG.
5. [SVG Required — Solid Mensuration 3D Sketch, 1M/5M]: Isometric cube with carved cone/hemisphere OR tent (cylinder + cone) OR toy (cone on hemisphere) with DASHED hidden edges.
6. [SVG Required — Case Study: Heights & Distances / Probability / Statistics, 4M each]: Building + car angle of depression (horizontal dashed line + curved angle arrows!), two-dice or modified deck of cards probability visual SVG, or bar chart/frequency table for Mean/Mode/Median.
7. Classic NCERT proofs: √5 irrational, BPT OR tangent theorem PA = PB, simple trig identity (sin A + cosec A)² + (cos A + sec A)², "Find the Error" basic algebra/trig box.`,

  Science: `AUTHENTIC CBSE 2024–2026 SCIENCE (086) PYQ & DIAGRAM ARCHETYPE BANK (INCLUDE ≥6 CRISP LABELED TEXTBOOK-GRADE SVGs ACROSS BIO/CHEM/PHY):
- SECTION A — BIOLOGY (30M):
  1. [SVG — Stomata Open vs Closed Pore, 1M MCQ]: Side-by-side schematic of guard cells turgid (open) vs flaccid (closed) explaining K+/water movement.
  2. [SVG — Reflex Arc OR Human Nephron OR Heart Double Circulation OR Flower L.S., 3M/5M]: Include at least ONE accurate schematic SVG (e.g., Reflex Arc with Receptor → Sensory neuron → Spinal cord → Motor neuron → Effector AND arrow directions; OR Nephron with Bowman's capsule, glomerulus, PCT, Loop of Henle, collecting duct; OR Trophic Energy 10% Law Pyramid SVG).
  3. [SVG — Case Study Experimental Curve, 4M]: Line graph of Enzyme activity vs pH (stomach pepsin ~pH 2 vs salivary amylase ~pH 7) OR Blood glucose curve (healthy vs diabetic over 3 hrs) OR Plant growth response to light/auxin!
  4. Classic PYQs: Mendel monohybrid/dihybrid cross (9:3:3:1), sex determination XX × XY cross, Assertion-Reason (cartilage rings in trachea, unidirectional energy flow, testes in scrotum).
- SECTION B — CHEMISTRY (25M):
  1. [SVG — Apparatus Setup (NCERT Activity), 2M/3M]: Electrolytic refining of copper (anode, cathode, CuSO₄, anode mud) OR Electrolysis of water (beaker, 2 graphite electrodes, inverted test tubes showing 2:1 gas volume H₂:O₂!) OR Zn + dil. H₂SO₄ soap-bubble pop-test delivery tube OR Action of steam on heated metal with glass wool.
  2. [SVG — Experimental Bar Chart, 1M/4M]: Temperature rise when 4 metals (W, X, Y, Z) react with dil. HCl, OR Universal Indicator pH spectrum strip comparison table.
  3. [Student Dialogue Error Box]: Misconception critique (e.g., solid NaCl conduction vs molten, AgCl decomposition in sunlight, soap scum in hard water).
  4. Classic PYQs: Electron-dot structures (CO₂/MgCl₂/Na₂O), balanced equations (thermit, roasting vs calcination, baking soda heating, Fe + H₂O steam), homologous series & esterification/saponification, Assertion-Reason.
- SECTION C — PHYSICS (25M):
  1. [SVG — Optics Ray Diagram, 3M/5M]: Concave mirror (object between F and P, or at C) OR Convex lens (between F₁ and O, or at 2F₁) with arrowheads, SOLID real rays, DASHED virtual extensions, labelled P/F/C or O/F₁/2F₁! OR Myopia/Hypermetropia eye defect & correction SVG OR Prism dispersion VIBGYOR SVG.
  2. [SVG — V-I Graph OR Electric Circuit Schematic, 2M/3M]: Two ohmic conductors P & Q plotted on V–I axes (find higher R and exact values!), OR Battery + Plug Key + Ammeter (series) + Voltmeter (parallel) + Series/Parallel resistors schematic!
  3. [SVG — Solenoid / Magnetic Field Lines, 4M Case Study]: Current-carrying solenoid with soft iron core & parallel field lines inside, OR Right-Hand Thumb / Fleming's Left-Hand Rule numerical.
  4. Energy billing numerical case study (kWh, cost at ₹/unit) + Assertion-Reason (tungsten melting point, field lines never intersect).`,

  'Social Science': `AUTHENTIC CBSE 2024–2026 SST (087) PYQ & DIAGRAM/MAP ARCHETYPE BANK (INCLUDE ≥4 CRISP INLINE SVGs + STRUCTURED TABLES):
- SECTION A — HISTORY (20M):
  1. Visual/Source Interpretation MCQ referencing iconic NCERT visuals (Frédéric Sorrieu 1848 print, Germania allegory symbols like broken chains/olive branch/sword, Abanindranath Tagore's 1905 Bharat Mata, print culture caricatures).
  2. [HTML Table]: Match Column I & II (e.g., Giuseppe Mazzini, Gandhi/Hind Swaraj, Tilak/Kesari, Rowlatt Act, Poona Pact).
  3. [SVG — Historical Timeline]: Horizontal visual timeline (e.g., 1915–1932 Nationalism in India OR 1815–1871 European Unification) with labelled milestones.
  4. [Source-Based Extract Box, 4M (1+1+2)]: Textbook box/primary extract on Civil Disobedience & women OR Print culture & social reform.
  5. [SVG — Q9 Map Skill (2M)]: Clean schematic outline map of India with north arrow and two bold marked pins A & B (from Nationalism in India: Congress Sessions Calcutta Sep 1920, Nagpur Dec 1920, Madras 1927; Champaran, Kheda, Ahmedabad, Amritsar, Chauri Chaura, Dandi) + Visually Impaired alternative!
- SECTION B — GEOGRAPHY (20M):
  1. Assertion-Reason on resource planning/soils/forests + Match dams/rivers table.
  2. Source-Based Case (4M): Bamboo Drip Irrigation (Meghalaya) OR Rooftop Rainwater Harvesting OR Minerals conservation.
  3. [SVG — Q19 Map Skill (3M)]: Outline India map schematic instructing locating & labelling ANY THREE of four official 2026–27 sites (dams like Salal/Tehri/Hirakud/Sardar Sarovar, iron/coal mines, nuclear/thermal plants, software tech parks, major sea ports).
- SECTION C — POLITICAL SCIENCE (20M):
  1. [SVG — Power-Sharing Visual / Comparison Chart]: Belgium vs Sri Lanka ethnic composition pie/bar chart OR Federalism three-tier Panchayati Raj (1992 Amendment) hierarchy diagram.
  2. Assertion-Reason on power-sharing / decentralisation + scenario/dialogue MCQ on political party challenges (defection, dynastic succession, money/muscle power).
  3. Case-Based extract (4M) on Outcomes of Democracy (dignity, legitimacy, social diversity).
- SECTION D — ECONOMICS (20M):
  1. [SVG — Multi-State Development Bar Chart, 1M + 3M]: Grouped bar chart comparing 3 states (X, Y, Z) across Literacy Rate (%) and Net Attendance Ratio (%) (exact CBSE PYQ pattern!) — test HDI vs PCI interpretation!
  2. [SVG — Sectors of Economy / Credit Comparison Chart]: Primary/Secondary/Tertiary GDP vs employment share OR Formal vs Informal credit share, plus SHG empowerment & debt-trap case questions.`,

  English: `AUTHENTIC CBSE 2024–2026 ENGLISH (184) PYQ & VISUAL ARCHETYPE BANK (INCLUDE ≥2 CRISP DATA CHART SVGs + STRUCTURED TABLES):
- Q1 Discursive Passage (400–450 words, 10M): Include Fact vs Opinion, Analogy (X : Y :: A : B), Assertion-Reason / inference MCQ, vocabulary-in-context, and two ~40-word 2M analytical sub-questions.
- Q2 Case-Based Factual Passage (200–250 words, 10M): MUST include a crisp grouped/stacked survey bar chart SVG (<svg viewBox="0 0 460 220">) comparing two years/groups with exact percentage labels above every bar! Ask percentage-point change, Assertion-Reason referencing the chart numbers, combined share, and recommendation.
- Q3 Grammar (10 of 12 context tasks, 10M): Mix Reported Dialogue (convert direct conversation into indirect speech), Error–Correction <table> (Error | Correction) boxes covering subject-verb concord/tenses/modals/determiners, formal email gap-fill, and verb/relative pronoun choice.
- Q4 Formal Letter (100–120 words, 5M, OR choice): Choice between Letter to Editor / Municipal Commissioner AND Placing Bulk Order / Business Inquiry.
- Q5 Analytical Paragraph (100–120 words, 5M, OR choice): Q5A MUST include a crisp bar/line/pie chart SVG with exact values on every point/bar; Q5B MUST include a bordered SWOT or Pros/Cons HTML <table>!
- Q6 Prose Extract & Q7 Poetry Extract (5M each, internal OR choice): Test tone, literary/poetic device, True/False, symbolism MCQ, and ~40-word inferential 2M question (e.g., First Flight prose + poems like Dust of Snow, Fire & Ice, Ball Poem, Amanda, Trees, Fog).
- Q8 (4 of 5 × 3M) & Q9 (2 of 3 × 3M): Inferential short answers from First Flight & Footprints Without Feet.
- Q10 & Q11 (6M each, OR choice): Cross-chapter comparative/extrapolative long answers (e.g., comparing courage/freedom, character contrasts, or scientific ethics).`,

  'Hindi A': `AUTHENTIC CBSE 2024–2026 HINDI A (002) PYQ ARCHETYPE BANK (ALL IN CLEAN DEVANAGARI):
- अपठित गद्यांश (7M) व अपठित काव्यांश (7M): दोनों में कथन-कारण (Assertion-Reason), बहु-विकल्पीय (i/ii/iii सही क्रम), और 2-2 अंक के तर्क-आधारित प्रश्न शामिल करें।
- व्यावहारिक व्याकरण (16M): रचना के आधार पर वाक्य भेद, वाच्य परिवर्तन, रेखांकित पद-परिचय, और अलंकार पहचान/भेद (स्पष्ट <table> व निर्देश सहित)।
- क्षितिज एवं कृतिका (30M): पठित गद्यांश व काव्यांश पर प्रसंग-आधारित कथन-कारण + तुलनात्मक प्रश्न (2-2M व 4M)।
- रचनात्मक लेखन (20M): संकेत बिंदुओं सहित अनुच्छेद, औपचारिक/अनौपचारिक पत्र, स्ववृत्त/ई-मेल, और <div class="hindi-box-format"> के भीतर आकर्षक विज्ञापन / संदेश लेखन बॉक्स।`,

  'Hindi B': `AUTHENTIC CBSE 2024–2026 HINDI B (085) PYQ ARCHETYPE BANK (ALL IN CLEAN DEVANAGARI):
- दो अपठित गद्यांश (14M): कथन-कारण (Assertion-Reason), तथ्य व निष्कर्ष आधारित प्रश्न, तथा लघु विश्लेषणात्मक प्रश्न।
- व्यावहारिक व्याकरण (16M): पदबंध, रचना के आधार पर वाक्य रूपांतरण, समास विग्रह/भेद, व संदर्भ-आधारित मुहावरे (संदर्भित संवाद तालिका सहित)।
- स्पर्श एवं संचयन (30M): पठित गद्यांश/काव्यांश प्रसंग प्रश्न व मूल्य-आधारित वर्णनात्मक तुलनात्मक प्रश्न।
- रचनात्मक लेखन (20M): अनुच्छेद (संकेत बिंदुओं सहित), औपचारिक पत्र, सूचना/विज्ञापन लेखन (<div class="hindi-box-format"> बॉक्स प्रारूप में), तथा लघुकथा/ई-मेल लेखन।`,

  Sanskrit: `AUTHENTIC CBSE 2024–2026 SANSKRIT (122) PYQ ARCHETYPE BANK (CLEAN DEVANAGARI + HALANT/VISARGA):
- खण्डः क अपठित गद्यांश (एकपदेन, पूर्णवाक्येन, शीर्षकम्, भाषिककार्यम्) — 10M.
- खण्डः ख रचनात्मक कार्यम् (15M): मञ्जूषा-सहायतया रिक्तस्थान-पूर्ति पत्रलेखनम्, चित्रवर्णनम् (embed a crisp descriptive inline SVG scene with 5 clear elements + मञ्जूषा!), व संस्कृत अनुवादः.
- खण्डः ग अनुप्रयुक्तव्याकरणम् (25M): सन्धि-विच्छेद, समास, प्रत्यय, वाच्यपरिवर्तन, घटी-समय-SVG (clock face showing exact time for समयलेखनम्!), अव्यय, अशुद्धिसंशोधनम्.
- खण्डः घ पठितावबोधनम् (30M): शेमुषी भाग-2 गद्यांश, पद्यांश (अन्वय/भावार्थ मञ्जूषा सहित), नाट्यांश व प्रश्ननिर्माणम्.`,

  'Information Technology': `AUTHENTIC CBSE 2024–2026 IT (402) PYQ & VISUAL ARCHETYPE BANK (INCLUDE ≥3 STRUCTURED TABLES/SVGs):
- Embed a crisp LibreOffice Calc spreadsheet grid <table> (column letters A-E, row numbers 1-6) asking formula/subtotal/Goal Seek/Consolidate outputs!
- Embed a relational DBMS / LibreOffice Base table schema (Primary Key, Foreign Key, data types) with SQL SELECT/WHERE/ORDER BY query & output prediction!
- Include Digital Documentation (Styles, TOC, Templates, Track Changes, Mail Merge) scenario MCQs + Health/Safety/Ergonomics case-study questions with inline SVG posture/hazard schematic.`,

  'Artificial Intelligence': `AUTHENTIC CBSE 2024–2026 AI (417) PYQ & VISUAL ARCHETYPE BANK (INCLUDE ≥3 CRISP SVGs/TABLES):
- [SVG — AI Project Cycle Flowchart]: Problem Scoping (4Ws Canvas table!) → Data Acquisition → Data Exploration → Modelling → Evaluation.
- [HTML Table — Confusion Matrix Numerical, 4M]: Given TP, FP, FN, TN scenario (e.g., forest fire/spam/disease detection), calculate Accuracy, Precision, Recall, and F1 Score step-by-step!
- [SVG — Neural Network / Decision Tree / Pixel Grid]: Input–Hidden–Output node diagram OR simple 3-level Decision Tree OR 4x4 grayscale pixel intensity grid for Computer Vision; plus NLP Tokenisation / Bag of Words / TF-IDF table numerical!`,
};

const ALLOWED_MODES = new Set(['Board Simulator', 'Practice Paper', 'Challenge Paper']);
const ALLOWED_SETS = new Set(['Set A', 'Set B', 'Set C']);
const ALLOWED_PYQ_STYLES = new Set(['balanced', 'pyq-heavy', 'diagrams-focus']);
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
  app.use((_req, res, next) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });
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
        pyqStyle = 'balanced',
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

      const safePyqStyle = ALLOWED_PYQ_STYLES.has(pyqStyle) ? pyqStyle : 'balanced';
      const ai = getGeminiClient();
      const blueprint = SUBJECT_BLUEPRINTS[subject];
      const pyqBlueprint = SUBJECT_PYQ_BLUEPRINTS[subject] ?? '';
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
3. MANDATORY AUTHENTIC CBSE PYQ & DIAGRAM QUALITY STANDARD (DO NOT COMPROMISE QUALITY — MATCH REAL CBSE BOARD PAPERS 2024–2026):
${pyqBlueprint}
   - You are encouraged to include real CBSE PYQ archetypes above directly OR create mathematically/conceptually verified ISOMORPHIC VARIANTS (changed values, names, angles, radii, years, or datasets that test the exact same board-level trap, proof, and competency!).
   - DOUBLE-CHECK ALL ARITHMETIC, GEOMETRY, TRIGONOMETRY, AND CHART SUMS before finalizing options and the Marking Scheme so ZERO questions have wrong answers or contradictory diagrams.
4. Use semantic section banners: <div class="paper-section-bar">Section – A (...)</div> for every section. Mark marks on the right or inline cleanly like [1], [2], [3], [5], [4], and internal choices clearly with — OR —.
5. Competency Excellence:
   - Use <div class="paper-error-box">...</div> for step-critique / "Find the Error" questions (e.g., Maths Trigonometry/Algebra step analysis) or Student Dialogue evaluation.
   - Use <div class="paper-source-box">...</div> for Case-Study / Source-Based vignettes & extracts.
   - Use bordered HTML <table>...</table> for Assertion-Reason directions, Match Column I/II, Error–Correction boxes, SWOT matrices, comparative data, or Confusion Matrices.
   - For Hindi A/B writing advertisements/notices, use <div class="hindi-box-format">...</div>.
6. For ALL math equations, chemical formulas, and scientific symbols, use LaTeX delimiters $...$ for inline and $$...$$ for display math.
7. TEXTBOOK-GRADE INLINE SVG DIAGRAMS (MANDATORY — NEVER SKIP, NEVER DRAW LAZY EMPTY BOXES):
   - Embed AT LEAST ${subject === 'Mathematics Standard' || subject === 'Science' ? '6' : subject === 'Mathematics Basic' ? '5' : subject === 'Social Science' ? '4' : subject === 'English' || subject === 'Information Technology' || subject === 'Artificial Intelligence' ? '3' : '2'} crisp, self-contained inline SVGs (<svg viewBox="0 0 420 210" class="boardmate-svg">...</svg>) using clean white backgrounds (#ffffff), sharp dark ink strokes (#0f172a, stroke-width="1.6–2"), accent strokes (#2563eb / #059669 / #d97706), and legible labels (font-size="11–13", font-family="serif" or "sans-serif").
   - GEOMETRY PRECISION: Draw right-angle square symbols for perpendiculars/tangents, parallel arrow markers '>' on parallel segments, dashed lines (stroke-dasharray="4 3") for hidden 3D cube/cone edges & horizontal lines of depression, <pattern> diagonal hatching or soft tint for shaded circular segments, curved arcs with degree labels (e.g. 30°, 45°, 60°, 120°), and arrowheads on optical rays/vectors/reflex arcs!
   - CASE STUDIES & REAL-WORLD CONTEXT: For height-and-distance problems, draw BOTH the simple side-scene sketch (e.g., brick building + car/boat/tower) AND the crisp labelled geometric triangle diagram beside it. For data/survey questions, label exact numeric values directly above every bar or point!
   - Always label every figure cleanly (e.g., "Figure 1: Schematic showing...") in muted small text underneath.
8. Mode & PYQ Style guidance:
   - Board Simulator: Match the 2026–27 CBSE SQP structure, 50% competency ratio, and marking scheme precision verbatim.
   - Practice Paper: Generate fresh, non-repetitive board-standard PYQ variants following the blueprint.
   - Challenge Paper: Focus on demanding multi-concept proofs, tricky traps (e.g. rejecting extraneous roots), case-studies, and assertion-reason problems strictly within the 2026–27 NCERT syllabus.
   - Selected PYQ Focus: ${safePyqStyle === 'pyq-heavy' ? 'Prioritize classic, high-frequency 2019–2026 CBSE Board PYQs and faithful numeric variants across every section.' : safePyqStyle === 'diagrams-focus' ? 'Maximize diagram-based, graph-based, map-based, ray/circuit, and 3D-solid SVG questions across MCQs, SA, LA, and Case Studies.' : 'Balanced mix of authentic CBSE PYQ archetypes, diagram/graph questions, and fresh competency variants.'}
9. Output structure:
   - First, output ONLY the complete Question Paper HTML.
   - ${includeMarkingScheme ? 'Then output the exact standalone separator line: ===MARKING_SCHEME=== followed by a complete, tabular Step-Wise CBSE Marking Scheme (<table><thead><tr><th>Q. No.</th><th>Answer Key / Step-Wise Value Points</th><th>Marks</th></tr></thead><tbody>...</tbody></table>) showing ½ + ½ mark splits, theorem statements, diagram-mark allocations, units, and exact final answers.' : 'Do NOT include an answer key or marking scheme.'}`;

      const prompt = `Generate a complete, authentic, publication-grade ${mode} (${setLabel}) for CBSE Class 10 ${subject}.
- Scope: ${String(scope).slice(0, 80)}
- Target Marks: ${targetMarks} | Time Allowed: ${targetDuration} minutes
- Difficulty: ${String(difficulty).slice(0, 60)}
- PYQ & Diagram Strategy: ${safePyqStyle}
${safeChapters ? `- Focus Chapters: ${safeChapters}` : '- Coverage: Complete prescribed 2026-27 NCERT syllabus (exclude deleted chapters)'}
${safeTypes ? `- Question Types Emphasized: ${safeTypes}` : ''}
Produce an uncompromising, real CBSE Board-level paper with authentic PYQ archetypes/verified variants, tricky competency traps, crisp textbook-grade inline SVG diagrams (with right-angle marks, parallel arrows, dashed hidden 3D edges, shaded segments, angle arcs, chart data labels, or India map outlines), structured tables, and exact step-wise marking scheme. Do NOT simplify or skip sections.`;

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

  app.post('/api/ai/chapter-mcqs', async (req: Request, res: Response) => {
    try {
      const {
        subject = 'Social Science',
        chapter,
        subDiscipline = '',
        keyTopics = '',
        hasMapWork = false,
        mapPins = [],
        excludeQuestions = [],
        mcqCount = 5,
        qaCount = 2,
      } = req.body ?? {};

      if (typeof chapter !== 'string' || !chapter.trim()) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Chapter title is required.' });
        return;
      }

      const safeMcqCount = Math.min(8, Math.max(0, Number.isFinite(Number(mcqCount)) ? Number(mcqCount) : 5));
      const safeQaCount = Math.min(4, Math.max(0, Number.isFinite(Number(qaCount)) ? Number(qaCount) : 2));
      if (safeMcqCount === 0 && safeQaCount === 0) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Request at least one MCQ or Q&A.' });
        return;
      }

      const safeExclude = Array.isArray(excludeQuestions)
        ? excludeQuestions
            .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
            .slice(-40)
            .map((q) => q.slice(0, 220))
        : [];

      const safeMapPins = Array.isArray(mapPins)
        ? mapPins
            .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
            .slice(0, 12)
        : [];

      const ai = getGeminiClient();

      const systemInstruction = `You are a CBSE Class 10 Board Exam Question Setter for Session 2026–27 (Rationalised NCERT Syllabus).
Generate brand-new, syllabus-accurate, board-standard practice questions strictly for the given chapter.
CRITICAL RULES:
1. NEVER repeat or closely paraphrase any question in the "Previously Shown Questions" list.
2. Mix CBSE competency formats across MCQs: direct conceptual, Assertion-Reason, match/statement-based, chronological/sequence, and case-clue MCQs.
3. ${hasMapWork ? 'Because this chapter carries official CBSE Map Work, include at least 1–2 map-identification MCQs (asking which state/river/coast/historical event matches a prescribed CBSE map location) and mark isMapQuestion: true on those items.' : 'Set isMapQuestion: false on all MCQs.'}
4. Each MCQ must have EXACTLY 4 concise, plausible options, a 0-based correctIndex (0–3), and a crisp 1–2 sentence explanation.
5. Each shortQa must be an authentic 2M, 3M, or 5M CBSE board prompt with a crisp model answer of 2–3 sentences.
6. Return strictly valid JSON matching the requested schema.`;

      const prompt = `Subject: ${String(subject).slice(0, 64)}${subDiscipline ? ` (${String(subDiscipline).slice(0, 40)})` : ''}
Chapter: ${chapter.slice(0, 140)}
${keyTopics ? `Key NCERT Focus: ${String(keyTopics).slice(0, 500)}` : ''}
${hasMapWork && safeMapPins.length > 0 ? `Prescribed CBSE Map Pins for this chapter: ${safeMapPins.join(', ')}` : ''}
Generate EXACTLY ${safeMcqCount} brand-new MCQs and EXACTLY ${safeQaCount} brand-new Short/Long Q&As.
${safeExclude.length > 0 ? `\nPreviously Shown Questions (DO NOT REPEAT OR PARAPHRASE):\n${safeExclude.map((q, i) => `${i + 1}. ${q}`).join('\n')}` : ''}
Randomisation nonce: ${Date.now()}-${Math.floor(Math.random() * 100000)}`;

      const { text: raw } = await runInteractionWithFallback(ai, {
        model: MODEL_FAST,
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              mcqs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    question: { type: 'string' },
                    options: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                    correctIndex: { type: 'integer' },
                    explanation: { type: 'string' },
                    isMapQuestion: { type: 'boolean' },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation', 'isMapQuestion'],
                },
              },
              shortQas: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    q: { type: 'string' },
                    a: { type: 'string' },
                    marks: { type: 'string' },
                  },
                  required: ['q', 'a', 'marks'],
                },
              },
            },
            required: ['mcqs', 'shortQas'],
          },
        },
      });

      const parsed = parseJsonSafely<{
        mcqs?: Array<{
          question?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
          isMapQuestion?: boolean;
        }>;
        shortQas?: Array<{
          q?: string;
          a?: string;
          marks?: string;
        }>;
      } | null>(raw, null);

      if (!parsed) {
        res.status(502).json({ error: 'INVALID_AI_JSON', message: 'Could not parse generated questions. Please try again.' });
        return;
      }

      const validMcqs = (parsed.mcqs ?? [])
        .filter(
          (m) =>
            typeof m?.question === 'string' &&
            m.question.trim().length > 5 &&
            Array.isArray(m.options) &&
            m.options.length === 4 &&
            m.options.every((o) => typeof o === 'string' && o.trim().length > 0) &&
            typeof m.correctIndex === 'number' &&
            m.correctIndex >= 0 &&
            m.correctIndex <= 3 &&
            typeof m.explanation === 'string'
        )
        .map((m, idx) => ({
          id: `ai-${Date.now()}-${idx}-${Math.floor(Math.random() * 10000)}`,
          question: m.question!.trim(),
          options: [m.options![0].trim(), m.options![1].trim(), m.options![2].trim(), m.options![3].trim()] as [string, string, string, string],
          correctIndex: m.correctIndex!,
          explanation: m.explanation!.trim(),
          isMapQuestion: Boolean(m.isMapQuestion),
          isAiFresh: true,
        }));

      const validQas = (parsed.shortQas ?? [])
        .filter((qa) => typeof qa?.q === 'string' && qa.q.trim().length > 5 && typeof qa?.a === 'string' && qa.a.trim().length > 5)
        .map((qa) => {
          const rawMarks = String(qa.marks || '3M').trim();
          const marks: '2M' | '3M' | '5M' = rawMarks.includes('5') ? '5M' : rawMarks.includes('2') ? '2M' : '3M';
          return { q: qa.q!.trim(), a: qa.a!.trim(), marks, isAiFresh: true };
        });

      res.json({ mcqs: validMcqs, shortQas: validQas });
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/chapter-mcqs]', mapped.code, mapped.message);
      }
      res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
    }
  });

  app.post('/api/ai/english-fresh', async (req: Request, res: Response) => {
    try {
      const { kind, taskType = '', count = 8, excludeItems = [] } = req.body ?? {};
      if (kind !== 'writing-prompt' && kind !== 'grammar') {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Specify kind as "writing-prompt" or "grammar".' });
        return;
      }

      const ai = getGeminiClient();
      const safeExclude = Array.isArray(excludeItems)
        ? excludeItems
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .slice(-25)
            .map((s) => s.trim().slice(0, 140))
        : [];
      const excludeNote =
        safeExclude.length > 0
          ? `\nCRITICAL: Do NOT repeat or closely paraphrase any of these already-seen prompts/questions:\n${safeExclude.map((q, i) => `${i + 1}. ${q}`).join('\n')}`
          : '';

      if (kind === 'writing-prompt') {
        const cleanType = String(taskType || 'Formal Letter to the Editor').slice(0, 80);
        const { text: raw } = await runInteractionWithFallback(ai, {
          model: MODEL_FAST,
          input: `Generate ONE fresh, realistic, exam-authentic CBSE Class 10 English Language & Literature (184) writing prompt for: "${cleanType}".
Target length requirement for student: 100-120 words (5 marks).
Use authentic Indian school/city contexts (fresh names, towns, civic or environmental issues, or structured data/SWOT cues for Analytical Paragraph).${excludeNote}`,
          system_instruction: 'Return valid JSON only with fields: type, text, tips (short 1-sentence exam tip).',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                type: { type: 'string' },
                text: { type: 'string' },
                tips: { type: 'string' },
              },
              required: ['type', 'text', 'tips'],
            },
          },
        });

        const parsed = parseJsonSafely<{ type?: string; text?: string; tips?: string } | null>(raw, null);
        if (!parsed?.text) {
          res.status(502).json({ error: 'INVALID_AI_JSON', message: 'Could not generate a fresh writing prompt. Please retry.' });
          return;
        }
        res.json({
          prompt: {
            type: (parsed.type || cleanType).trim(),
            text: parsed.text.trim(),
            tips: (parsed.tips || 'Keep it crisp in 100–120 words and follow exact CBSE format.').trim(),
          },
        });
        return;
      }

      const safeCount = Math.min(10, Math.max(3, Number(count) || 8));
      const { text: raw } = await runInteractionWithFallback(ai, {
        model: MODEL_FAST,
        input: `Generate exactly ${safeCount} brand-new CBSE Class 10 English (Code 184) Grammar questions covering a balanced mix of:
- Tenses & Verb forms
- Modals
- Determiners
- Subject-Verb Concord
- Reported Speech (fill-in / short phrase)
- Error Correction (state clearly: Write the corrected word)
- Relative Pronouns / Clauses
Each answer ("ans") MUST be concise (1 to 4 words max) so it is unambiguous to auto-check. Include bracketed choices where helpful like "(was / were)".${excludeNote}`,
        system_instruction: 'Return strictly valid JSON with "questions" array.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    q: { type: 'string' },
                    ans: { type: 'string' },
                    hint: { type: 'string' },
                    topic: { type: 'string' },
                  },
                  required: ['q', 'ans', 'hint', 'topic'],
                },
              },
            },
            required: ['questions'],
          },
        },
      });

      const parsed = parseJsonSafely<{
        questions?: Array<{ q?: string; ans?: string; hint?: string; topic?: string }>;
      } | null>(raw, null);
      if (!parsed?.questions || parsed.questions.length === 0) {
        res.status(502).json({ error: 'INVALID_AI_JSON', message: 'Could not generate fresh grammar questions. Please retry.' });
        return;
      }
      const valid = parsed.questions
        .filter((g) => typeof g?.q === 'string' && g.q.trim().length > 6 && typeof g?.ans === 'string' && g.ans.trim().length > 0)
        .map((g, i) => ({
          id: `gram-ai-${Date.now()}-${i}-${Math.floor(Math.random() * 10000)}`,
          q: g.q!.trim(),
          ans: g.ans!.trim(),
          hint: (g.hint || 'Apply standard CBSE Class 10 grammar rule.').trim(),
          topic: (g.topic || 'Grammar').trim(),
          isAiFresh: true,
        }));
      res.json({ questions: valid });
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/english-fresh]', mapped.code, mapped.message);
      }
      res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
    }
  });

  app.post('/api/ai/science-fresh', async (req: Request, res: Response) => {
    try {
      const { kind, excludeItems = [] } = req.body ?? {};
      if (kind !== 'equation') {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Specify kind as "equation".' });
        return;
      }

      const ai = getGeminiClient();
      const safeExclude = Array.isArray(excludeItems)
        ? excludeItems
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .slice(-20)
            .map((s) => s.trim().slice(0, 120))
        : [];
      const excludeNote =
        safeExclude.length > 0
          ? `\nDo NOT repeat these equations/titles:\n${safeExclude.map((t, i) => `${i + 1}. ${t}`).join('\n')}`
          : '';

      const { text: raw } = await runInteractionWithFallback(ai, {
        model: MODEL_FAST,
        input: `Generate ONE authentic CBSE Class 10 NCERT Chemistry chemical equation balancing exercise with EXACTLY 2 reactants and EXACTLY 2 products (form: a*P0 + b*P1 -> c*P2 + d*P3).
Choose a high-yield reaction from Class 10 Chapters 1–4 (e.g., displacement, double displacement, neutralisation, redox, roasting, acid+metal carbonate, esterification, etc.).
Use clean Unicode subscripts for chemical formulas (e.g., Fe₂O₃, H₂SO₄, CaCO₃, Al₂(SO₄)₃).
Provide "answer": [a, b, c, d] as small positive integers (1 to 12) in lowest whole-number ratio that EXACTLY balances every single element.
Provide "atoms": array of { element, counts: [c0, c1, c2, c3] } where c_i is the number of atoms of that element in ONE molecule/formula unit of parts[i].
Double-check mathematically that a*c0 + b*c1 == c*c2 + d*c3 for EVERY element before returning!${excludeNote}`,
        system_instruction: 'Return strictly valid JSON only representing a mathematically balanced 2+2 chemical equation.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              parts: { type: 'array', items: { type: 'string' } },
              answer: { type: 'array', items: { type: 'integer' } },
              hint: { type: 'string' },
              chapter: { type: 'string' },
              atoms: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    element: { type: 'string' },
                    counts: { type: 'array', items: { type: 'integer' } },
                  },
                  required: ['element', 'counts'],
                },
              },
            },
            required: ['title', 'parts', 'answer', 'hint', 'atoms'],
          },
        },
      });

      const parsed = parseJsonSafely<{
        title?: string;
        parts?: string[];
        answer?: number[];
        hint?: string;
        chapter?: string;
        atoms?: Array<{ element?: string; counts?: number[] }>;
      } | null>(raw, null);

      if (
        !parsed ||
        !parsed.title ||
        !Array.isArray(parsed.parts) ||
        parsed.parts.length !== 4 ||
        !Array.isArray(parsed.answer) ||
        parsed.answer.length !== 4 ||
        !Array.isArray(parsed.atoms) ||
        parsed.atoms.length === 0
      ) {
        res.status(502).json({ error: 'INVALID_AI_JSON', message: 'Generated equation was malformed. Please try again.' });
        return;
      }

      const ans = parsed.answer.map((n) => Math.max(1, Math.round(Number(n) || 1))) as [number, number, number, number];
      const atomsMap: Record<string, [number, number, number, number]> = {};
      let mathValid = true;
      for (const a of parsed.atoms) {
        if (!a?.element || !Array.isArray(a.counts) || a.counts.length !== 4) continue;
        const c = a.counts.map((x) => Math.max(0, Math.round(Number(x) || 0))) as [number, number, number, number];
        const lhs = ans[0] * c[0] + ans[1] * c[1];
        const rhs = ans[2] * c[2] + ans[3] * c[3];
        if (lhs === 0 || lhs !== rhs) {
          mathValid = false;
        }
        atomsMap[a.element.trim()] = c;
      }
      if (!mathValid || Object.keys(atomsMap).length === 0) {
        res.status(502).json({ error: 'UNBALANCED_AI_EQ', message: 'AI returned an unbalanced equation. Click Retry for a fresh verified one.' });
        return;
      }

      res.json({
        equation: {
          id: `eq-ai-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          title: parsed.title.trim(),
          parts: [parsed.parts[0].trim(), parsed.parts[1].trim(), parsed.parts[2].trim(), parsed.parts[3].trim()],
          answer: ans,
          hint: (parsed.hint || 'Balance metals/non-metals first, then hydrogen and oxygen.').trim(),
          chapter: (parsed.chapter || 'Chemistry').trim(),
          atoms: atomsMap,
          isAiFresh: true,
        },
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/science-fresh]', mapped.code, mapped.message);
      }
      res.status(mapped.status).json({ error: mapped.code, message: mapped.message });
    }
  });

  app.post('/api/ai/mock-test', async (req: Request, res: Response) => {
    try {
      const {
        subjectName = 'Science',
        subjectCode = '086',
        mode = 'full',
        chapters = [],
        excludeQuestions = [],
      } = req.body ?? {};

      const ai = getGeminiClient();
      const safeChapters = Array.isArray(chapters)
        ? chapters
            .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
            .slice(0, 20)
            .map((c) => c.trim().slice(0, 80))
        : [];
      const safeExclude = Array.isArray(excludeQuestions)
        ? excludeQuestions
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .slice(-30)
            .map((s) => s.trim().slice(0, 140))
        : [];

      const mcqCount = mode === 'mcq-sprint' ? 12 : 10;
      const subjCount = mode === 'mcq-sprint' ? 0 : 5;
      const setCode = `MOCK-${Date.now().toString(36).toUpperCase().slice(-5)}`;

      const prompt = `Generate a BRAND-NEW, unique CBSE Class 10 Board Exam (2026-27 rationalised NCERT syllabus) mock test for:
Subject: ${String(subjectName).slice(0, 80)} (Code ${String(subjectCode).slice(0, 16)})
Mode: ${mode === 'mcq-sprint' ? '20-minute MCQ Sprint' : 'Timed Competency Mock Test'}
Chapters to sample evenly across: ${safeChapters.length > 0 ? safeChapters.join(', ') : 'Full rationalised Class 10 NCERT syllabus'}
Random Seed Tag: ${setCode}

EXACT REQUIREMENT:
- "mcqs": exactly ${mcqCount} competency-based MCQs (include Assertion-Reason, real-life scenarios, or numericals where suitable). Each has EXACTLY 4 distinct options and correctIndex (0..3) plus a clear explanation.
- "subjective": ${subjCount === 0 ? 'empty array []' : `exactly ${subjCount} constructed-response board questions mixing 2-mark, 3-mark, and 5-mark questions, with concise step-wise "markingPoints".`}
${safeExclude.length > 0 ? `\nCRITICAL: Do NOT repeat or paraphrase any of these previously asked questions:\n${safeExclude.map((q, i) => `${i + 1}. ${q}`).join('\n')}` : ''}
Use clean LaTeX ($...$) for formulas where needed.`;

      const { text: raw } = await runInteractionWithFallback(ai, {
        model: MODEL_FAST,
        input: prompt,
        system_instruction: 'Return strictly valid JSON only matching the requested mock test schema.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              mcqs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    chapter: { type: 'string' },
                    question: { type: 'string' },
                    options: { type: 'array', items: { type: 'string' } },
                    correctIndex: { type: 'integer' },
                    explanation: { type: 'string' },
                  },
                  required: ['chapter', 'question', 'options', 'correctIndex', 'explanation'],
                },
              },
              subjective: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    chapter: { type: 'string' },
                    marks: { type: 'integer' },
                    question: { type: 'string' },
                    markingPoints: { type: 'string' },
                  },
                  required: ['chapter', 'marks', 'question', 'markingPoints'],
                },
              },
            },
            required: ['title', 'mcqs', 'subjective'],
          },
        },
      });

      const parsed = parseJsonSafely<{
        title?: string;
        mcqs?: Array<{
          chapter?: string;
          question?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
        }>;
        subjective?: Array<{
          chapter?: string;
          marks?: number;
          question?: string;
          markingPoints?: string;
        }>;
      } | null>(raw, null);

      if (!parsed || !Array.isArray(parsed.mcqs) || parsed.mcqs.length < 4) {
        res.status(502).json({ error: 'INVALID_AI_JSON', message: 'Generated mock test was incomplete. Please retry.' });
        return;
      }

      const questions: Array<{
        id: string;
        qNo: number;
        type: 'MCQ' | 'Subjective';
        marks: number;
        chapter: string;
        question: string;
        options?: string[];
        correctIndex?: number;
        markingPoints: string;
      }> = [];

      parsed.mcqs
        .filter(
          (m) =>
            typeof m?.question === 'string' &&
            m.question.trim().length > 5 &&
            Array.isArray(m.options) &&
            m.options.length === 4 &&
            typeof m.correctIndex === 'number' &&
            m.correctIndex >= 0 &&
            m.correctIndex <= 3
        )
        .forEach((m, i) => {
          questions.push({
            id: `${setCode}-m-${i}`,
            qNo: questions.length + 1,
            type: 'MCQ',
            marks: 1,
            chapter: (m.chapter || 'Mixed Chapters').trim(),
            question: m.question!.trim(),
            options: m.options!.map((o) => String(o).trim()),
            correctIndex: m.correctIndex!,
            markingPoints: (m.explanation || 'Refer to NCERT textbook explanation.').trim(),
          });
        });

      if (subjCount > 0 && Array.isArray(parsed.subjective)) {
        parsed.subjective
          .filter((s) => typeof s?.question === 'string' && s.question.trim().length > 8)
          .forEach((s, i) => {
            const rawMarks = Number(s.marks) || 3;
            const cleanMarks = rawMarks >= 5 ? 5 : rawMarks <= 2 ? 2 : 3;
            questions.push({
              id: `${setCode}-s-${i}`,
              qNo: questions.length + 1,
              type: 'Subjective',
              marks: cleanMarks,
              chapter: (s.chapter || 'Mixed Chapters').trim(),
              question: `${s.question!.trim()} [${cleanMarks} Marks]`,
              markingPoints: (s.markingPoints || 'Award step-wise marks for correct NCERT points.').trim(),
            });
          });
      }

      res.json({
        mockSet: {
          id: setCode,
          title: (parsed.title || `${String(subjectName)} Fresh Mock`).trim(),
          mode,
          generatedAtMs: Date.now(),
          questions,
        },
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.status >= 500) {
        console.error('[AI /api/ai/mock-test]', mapped.code, mapped.message);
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
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code
          .replace(
            'else throw new SendBeforeConnectError("send was called before connect");',
            'else return;',
          )
          .replace(
            'else throw new SendBeforeConnectError("invoke was called before connect");',
            'else return;',
          )
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled in middleware mode */',
          );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.end(patched);
      } catch {
        next();
      }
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
