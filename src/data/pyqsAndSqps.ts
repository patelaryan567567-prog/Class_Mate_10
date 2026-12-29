import type { AiBenchmarkPaper, EmbeddedSqpDoc, PyqQuestion } from '../types/boardmate';

export const AI_SET01_BENCHMARKS: AiBenchmarkPaper[] = [
  {
    id: 'ai-bench-set01-maths-std',
    subjectId: 'maths-std',
    subjectLabel: 'Mathematics Standard (041)',
    code: '041',
    title: 'CBSE Class X Competency Practice Paper — Set 01 (Mathematics Standard)',
    setTag: 'Set 01',
    setNumber: '01',
    pages: 4,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/MathsStandard-New-1-SQP_6ce903a6.pdf',
    highlights: [
      '38 questions across Sections A–E (Q19–Q20 Assertion–Reason) with BPT proof in Q33',
      'Embedded SVG diagrams: concentric circles (Q6), cone-on-hemisphere toy (Q34), & electricity usage bar chart (Q38)',
      'Dedicated Find-the-Error callout box in Section B (Q22 quadratic equation x² − 5x = 0)',
    ],
  },
  {
    id: 'ai-bench-set01-science',
    subjectId: 'science',
    subjectLabel: 'Science (086)',
    code: '086',
    title: 'CBSE Class X Competency Practice Paper — Set 01 (Science)',
    setTag: 'Set 01',
    setNumber: '01',
    pages: 6,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/Science-New-1-SQP_47bbc118.pdf',
    highlights: [
      'Exact 2026–27 3-Section layout: Sec A Biology (30M), Sec B Chemistry (25M), Sec C Physics (25M)',
      'SVG stomatal pores (Q1), food-chain pyramid (Q4), enzyme pH curve (Q15), V–I graph (Q34), mirror ray diagram & solenoid (Q35, Q38)',
      'Student-dialogue analysis questions (sex determination Q14, ionic conductivity Q21)',
    ],
  },
  {
    id: 'ai-bench-set01-sst',
    subjectId: 'sst',
    subjectLabel: 'Social Science (087)',
    code: '087',
    title: 'CBSE Class X Competency Practice Paper — Set 01 (Social Science)',
    setTag: 'Set 01',
    setNumber: '01',
    pages: 5,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/SocialScience-New-1-SQP_f615162b.pdf',
    highlights: [
      '4 equal sections × 20M each: History (Q1–9), Geography (Q10–19), Pol Sci (Q20–28), Economics (Q29–38)',
      'SVG European unification timeline (Q3), vertical power-sharing diagram (Q22), & rural credit bar chart (Q34)',
      'Includes schematic India outline map for History Q9 (2M) & Geography Q19 (3M)',
    ],
  },
  {
    id: 'ai-bench-set01-english',
    subjectId: 'english',
    subjectLabel: 'English Language & Literature (184)',
    code: '184',
    title: 'CBSE Class X Competency Practice Paper — Set 01 (English L & L)',
    setTag: 'Set 01',
    setNumber: '01',
    pages: 4,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/EnglishL-New-1-SQP_c9f3d3e0.pdf',
    highlights: [
      'Noise pollution discursive passage (Q1) + Teen Reading Format Survey grouped bar chart (Q2)',
      'Context-based Grammar (10 of 12) + Waste Recycling bar chart & No-Device Library SWOT (Q5)',
      'Complete Section C Literature context extracts & comparative 6-mark answers',
    ],
  },
  {
    id: 'ai-bench-set01-hindi-a',
    subjectId: 'hindi-a',
    subjectLabel: 'Hindi Course A (002)',
    code: '002',
    title: 'सीबीएसई कक्षा 10 दक्षता-आधारित अभ्यास प्रश्न-पत्र — सेट 01 (हिंदी अ)',
    setTag: 'Set 01',
    setNumber: '01',
    pages: 4,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% दक्षता-आधारित · 20% बहुविकल्पीय · 30% वर्णनात्मक',
    pdfUrl: '/assets/aistudio/HindiCourseA-New-1-SQP_8e586d48.pdf',
    highlights: [
      'मातृभाषा अपठित गद्यांश (प्र.1) व आशावादी काव्यांश (प्र.2) सहित खंड-क से खंड-घ तक 15 प्रश्न',
      'खंड-ख व्याकरण (वाक्य भेद, वाच्य, पद परिचय, अलंकार) व क्षितिज-कृतिका प्रसंग-सार प्रश्न',
      'प्रश्न 15 में स्पष्ट [विज्ञापन बॉक्स प्रारूप] व संदेश लेखन',
    ],
  },
];

export const AI_SET02_BENCHMARKS: AiBenchmarkPaper[] = [
  {
    id: 'ai-bench-maths-std',
    subjectId: 'maths-std',
    subjectLabel: 'Mathematics Standard (041)',
    code: '041',
    title: 'CBSE Class X Competency Practice Paper — Set 02 (Mathematics Standard)',
    setTag: 'Set 02',
    setNumber: '02',
    pages: 5,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/MathsStandard-New-SQP_d3187372.pdf',
    highlights: [
      '38 questions across Sections A–E (Q19–Q20 Assertion–Reason)',
      'Clean SVG geometry figures: Triangle BPT, 3 congruent circles emblem, Circle quadrilateral, Lighthouse angles, Coordinate grid & Dome tank',
      'Dedicated red-tinted Find-the-Error callout box in Section B (Q22 Trigonometry)',
    ],
  },
  {
    id: 'ai-bench-science',
    subjectId: 'science',
    subjectLabel: 'Science (086)',
    code: '086',
    title: 'CBSE Class X Competency Practice Paper — Set 02 (Science)',
    setTag: 'Set 02',
    setNumber: '02',
    pages: 6,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/Science-New-SQP_06595313.pdf',
    highlights: [
      'Exact 2026–27 3-Section discipline order: Sec A Biology (30M Q1–16), Sec B Chemistry (25M Q17–29), Sec C Physics (25M Q30–39)',
      'SVG apparatus setups (Limewater P–S, Electrolysis, pH bar chart, Reflex arc, Thermal rods horizontal bar chart, Circuit & Ray diagram)',
      'Student-dialogue analysis (Alisha/Kabir/Drishti redox & Daljeet/Avik decomposition)',
    ],
  },
  {
    id: 'ai-bench-sst',
    subjectId: 'sst',
    subjectLabel: 'Social Science (087)',
    code: '087',
    title: 'CBSE Class X Competency Practice Paper — Set 02 (Social Science)',
    setTag: 'Set 02',
    setNumber: '02',
    pages: 6,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/SocialScience-New-SQP_444a08d2.pdf',
    highlights: [
      'Exact 2026–27 4-section 20M each layout: History (Q1–9), Geography (Q10–19), Pol Sci (Q20–28), Economics (Q29–38)',
      'SVG History unification timeline, Federal balance-of-power diagram, India schematic map (Q9 + Q19), & grouped state development bar chart',
      'Includes 5-mark India Map Skill practice (History 2M + Geography 3M)',
    ],
  },
  {
    id: 'ai-bench-english',
    subjectId: 'english',
    subjectLabel: 'English Language & Literature (184)',
    code: '184',
    title: 'CBSE Class X Competency Practice Paper — Set 02 (English L & L)',
    setTag: 'Set 02',
    setNumber: '02',
    pages: 4,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/EnglishL-New-SQP_6137dde3.pdf',
    highlights: [
      'Discursive Sponge City passage (Q1) + Youth Volunteering SVG grouped bar chart passage (Q2)',
      'Context-based Grammar tasks (Attempt 10 of 12) + School Commute bar chart & Water Dispenser SWOT Analytical Paragraph (Q5)',
      'Full Section C Literature context extracts & comparative 6-mark answers',
    ],
  },
  {
    id: 'ai-bench-hindi-a',
    subjectId: 'hindi-a',
    subjectLabel: 'Hindi Course A (002)',
    code: '002',
    title: 'सीबीएसई कक्षा 10 दक्षता-आधारित अभ्यास प्रश्न-पत्र — सेट 02 (हिंदी अ)',
    setTag: 'Set 02',
    setNumber: '02',
    pages: 5,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% दक्षता-आधारित · 20% बहुविकल्पीय · 30% वर्णनात्मक',
    pdfUrl: '/assets/aistudio/HindiCourseA-New-SQP_b5008715.pdf',
    highlights: [
      'शुद्ध देवनागरी हिंदी में खंड-क से खंड-घ तक 15 प्रश्न (अपठित गद्यांश, काव्यांश, व्याकरण, क्षितिज-कृतिका व लेखन)',
      'खंड-ख व्याकरण में प्रत्येक विषय (वाक्य भेद, वाच्य, पद परिचय, अलंकार) के 5 में से 4 उप-प्रश्न',
      'प्रश्न 15 में स्पष्ट [विज्ञापन बॉक्स प्रारूप] निर्देशांक के साथ रचनात्मक लेखन',
    ],
  },
];

export const AI_SET03_BENCHMARKS: AiBenchmarkPaper[] = [
  {
    id: 'ai-bench-set03-maths-std',
    subjectId: 'maths-std',
    subjectLabel: 'Mathematics Standard (041)',
    code: '041',
    title: 'CBSE Class X Competency Practice Paper — Set 03 (Mathematics Standard)',
    setTag: 'Set 03',
    setNumber: '03',
    pages: 4,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/MathsStandard-New-2-SQP_dbdad41c.pdf',
    highlights: [
      '38 questions across Sections A–E with Botanical Park coordinate grid plot (Q36)',
      'Circle tangent ∠PTQ SVG (Q6), Find-the-Error trig fraction box (Q22), & Potato Race AP case study (Q37)',
      'Heritage Pillar elevation & median missing-frequencies problem (Q35, Q38)',
    ],
  },
  {
    id: 'ai-bench-set03-science',
    subjectId: 'science',
    subjectLabel: 'Science (086)',
    code: '086',
    title: 'CBSE Class X Competency Practice Paper — Set 03 (Science)',
    setTag: 'Set 03',
    setNumber: '03',
    pages: 5,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/Science-New-2-SQP_51d220f0.pdf',
    highlights: [
      'Exact 2026–27 3-Section order: Sec A Biology (30M), Sec B Chemistry (25M), Sec C Physics (25M)',
      'Yeast budding diagram (Q1), Blood glucose curve Person A vs B (Q15), Metals + HCl bar chart (Q18), & 4Ω/8Ω circuit (Q35)',
      'Electricity billing case study (Q38) & convex lens ray diagram (Q39)',
    ],
  },
  {
    id: 'ai-bench-set03-sst',
    subjectId: 'sst',
    subjectLabel: 'Social Science (087)',
    code: '087',
    title: 'CBSE Class X Competency Practice Paper — Set 03 (Social Science)',
    setTag: 'Set 03',
    setNumber: '03',
    pages: 5,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/SocialScience-New-2-SQP_c153e6bb.pdf',
    highlights: [
      '4 equal sections × 20M each: History (Q1–9), Geography (Q10–19), Pol Sci (Q20–28), Economics (Q29–38)',
      'Match-the-column sets (Q2, Q15), Bamboo Drip Irrigation source-based (Q18), & Education Indicators bar chart (Q29)',
      'Includes schematic India outline map for History Q9 (2M) & Geography Q19 (3M)',
    ],
  },
  {
    id: 'ai-bench-set03-english',
    subjectId: 'english',
    subjectLabel: 'English Language & Literature (184)',
    code: '184',
    title: 'CBSE Class X Competency Practice Paper — Set 03 (English L & L)',
    setTag: 'Set 03',
    setNumber: '03',
    pages: 4,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    pdfUrl: '/assets/aistudio/EnglishL-New-2-SQP_170c0150.pdf',
    highlights: [
      'Traditional stepwells (baolis) passage (Q1) + Nighttime Screen Use vs Sleep Quality grouped bar chart (Q2)',
      'Context-based Grammar (10 of 12) + Rooftop Solar line chart & Basic Coding pros/cons table (Q5)',
      'Complete Section C Literature context extracts & comparative 6-mark answers',
    ],
  },
  {
    id: 'ai-bench-set03-hindi-a',
    subjectId: 'hindi-a',
    subjectLabel: 'Hindi Course A (002)',
    code: '002',
    title: 'सीबीएसई कक्षा 10 दक्षता-आधारित अभ्यास प्रश्न-पत्र — सेट 03 (हिंदी अ)',
    setTag: 'Set 03',
    setNumber: '03',
    pages: 4,
    maxMarks: 80,
    timeAllowed: '3 Hours',
    competencyBreakdown: '50% दक्षता-आधारित · 20% बहुविकल्पीय · 30% वर्णनात्मक',
    pdfUrl: '/assets/aistudio/HindiCourseA-New-2-SQP_2d84b618.pdf',
    highlights: [
      'छत पर बागवानी अपठित गद्यांश (प्र.1) व समय व श्रम काव्यांश (प्र.2) सहित 15 प्रश्न',
      'खंड-ख व्याकरण (वाक्य भेद, वाच्य, पद परिचय, अलंकार) व लखनवी अंदाज़ व संगतकार प्रसंग-सार',
      'प्रश्न 15 में विज्ञापन बॉक्स प्रारूप व विश्व जल दिवस संदेश लेखन',
    ],
  },
];

export const AI_ALL_BENCHMARKS: AiBenchmarkPaper[] = [
  ...AI_SET01_BENCHMARKS,
  ...AI_SET02_BENCHMARKS,
  ...AI_SET03_BENCHMARKS,
];

export const EMBEDDED_SQPS: EmbeddedSqpDoc[] = [
  {
    id: 'sqp-maths-std',
    subjectId: 'maths-std',
    subjectLabel: 'Mathematics Standard (041)',
    code: '041',
    session: '2026–27 Official CBSE SQP & MS',
    timeAllowed: '3 Hours',
    maxMarks: 80,
    sourceTitle: 'Official CBSE Class X Mathematics Standard (041) SQP & Marking Scheme (2026–27)',
    sourceUrl: 'https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html',
    officialPaperPdfUrl: '/assets/aistudio/MathsStandard-SQP_9dec9cd2.pdf',
    officialMsPdfUrl: '/assets/aistudio/MathsStandard-MS_5447c8c3.pdf',
    aiBenchmarkPdfUrl: '/assets/aistudio/MathsStandard-New-SQP_d3187372.pdf',
    aiBenchmarkTitle: 'Competency Practice Paper — Set 02 (Maths Standard)',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    blueprintSections: [
      { label: 'Section A (18 MCQ + 2 A&R)', marks: 20, questions: 'Q1–Q20' },
      { label: 'Section B (VSA · 2M)', marks: 10, questions: 'Q21–Q25' },
      { label: 'Section C (SA · 3M)', marks: 18, questions: 'Q26–Q31' },
      { label: 'Section D (LA · 5M)', marks: 20, questions: 'Q32–Q35' },
      { label: 'Section E (Case Studies · 4M)', marks: 12, questions: 'Q36–Q38' },
    ],
    verificationStatus: 'Verified 2026-27 Official SQP & MS',
    paperHtml: `
      <div class="boardmate-paper space-y-4">
        <div class="paper-masthead">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Official CBSE Academic Session 2026–27 · Sample Question Paper</div>
          <h2 class="text-lg font-bold mt-1">SUBJECT: MATHEMATICS STANDARD (041) — CLASS X</h2>
          <div class="text-xs mt-1 font-medium text-slate-600 dark:text-slate-300">Time Allowed: 3 Hours &nbsp;|&nbsp; Maximum Marks: 80 &nbsp;|&nbsp; Total Questions: 38</div>
        </div>
        <div class="paper-instructions space-y-1">
          <div class="font-bold">General Instructions:</div>
          <p>1. This Question paper contains 38 questions. All questions are compulsory.</p>
          <p>2. Divided into 5 Sections: A (Q1–20, 1M each), B (Q21–25, 2M each), C (Q26–31, 3M each), D (Q32–35, 5M each), and E (Q36–38, 4M Case Studies).</p>
          <p>3. Internal choices provided in 2 questions each of Sections B, C, D and all 2-mark sub-parts in Section E. Take $\\pi = \\frac{22}{7}$ unless stated otherwise. Calculators are not allowed.</p>
        </div>

        <div class="paper-section-bar">SECTION – A (20 × 1 = 20 Marks)</div>
        <p><strong>1.</strong> The greatest number which divides both $134$ and $188$, leaving remainders $4$ and $6$ respectively, is:<br/>(A) $13$ &emsp; (B) $26$ &emsp; (C) $39$ &emsp; (D) $65$ <strong>[1]</strong></p>
        <p><strong>2.</strong> If $f(x) = px^2 + qx + r$, $p \\neq 0$ and $p + r = q$, then one of the zeroes of $f(x)$ is:<br/>(A) $\\frac{q}{p}$ &emsp; (B) $\\frac{r}{p}$ &emsp; (C) $-\\frac{r}{p}$ &emsp; (D) $-\\frac{q}{p}$ <strong>[1]</strong></p>
        <p><strong>3.</strong> Tarun correctly solved a pair of linear equations in two variables and found their only point of intersection as $(5, -1)$. One of the lines was $x - y = 6$. Which of the following could have been the other line?<br/>I: $3x - 3y = 18$ &emsp; II: $2x - 3y = 13$ &emsp; III: $2x - 3y = 16$<br/>(A) I only &emsp; (B) II only &emsp; (C) I and II &emsp; (D) II and III <strong>[1]</strong></p>
        <p><strong>4.</strong> If $(1 - p)$ is a root of the quadratic equation $x^2 + px + 1 - p = 0$, then its roots are:<br/>(A) $0, 1$ &emsp; (B) $-1, 1$ &emsp; (C) $0, -1$ &emsp; (D) $-1, 2$ <strong>[1]</strong></p>
        <p><strong>5.</strong> The middle term of the A.P.: $10, 7, 4, \\dots, -62$ is:<br/>(A) $-26$ &emsp; (B) $-29$ &emsp; (C) $-32$ &emsp; (D) $-35$ <strong>[1]</strong></p>
        <p><strong>6.</strong> The perimeters of two similar triangles are $56\\text{ cm}$ and $70\\text{ cm}$ respectively. If one side of the first triangle is $14\\text{ cm}$, then the corresponding side of the second triangle (in cm) is:<br/>(A) $5$ &emsp; (B) $7.5$ &emsp; (C) $10$ &emsp; (D) $17.5$ <strong>[1]</strong></p>
        <p><strong>7.</strong> The point which lies on the perpendicular bisector of the line segment joining the points $A(-3, -4)$ and $B(3, 4)$ is:<br/>(A) $(0, 0)$ &emsp; (B) $(0, 3)$ &emsp; (C) $(3, 0)$ &emsp; (D) $(0, 4)$ <strong>[1]</strong></p>
        <p><strong>8.</strong> If $\\tan(A + B) = \\sqrt{3}$ and $\\tan(A - B) = \\frac{1}{\\sqrt{3}}$, $0^\\circ < A + B < 90^\\circ$, $A > B$, then the value of $A$ and $B$ respectively are:<br/>(A) $60^\\circ, 30^\\circ$ &emsp; (B) $60^\\circ, 45^\\circ$ &emsp; (C) $45^\\circ, 15^\\circ$ &emsp; (D) $60^\\circ, 15^\\circ$ <strong>[1]</strong></p>
        <p><strong>9.</strong> T-shirts marked with numbers $4$ to $99$ are placed in a box. Gunika is fond of numbers. She randomly takes out a T-shirt from this box. The probability that she gets a T-shirt marked with a number that is either a perfect square or a perfect cube is:<br/>(A) $\\frac{1}{12}$ &emsp; (B) $\\frac{1}{32}$ &emsp; (C) $\\frac{11}{96}$ &emsp; (D) $\\frac{5}{48}$ <strong>[1]</strong></p>
        <p><strong>10.</strong> The diameter of a car wheel is $21\\text{ cm}$. The number of complete revolutions it will make in moving $66\\text{ km}$ is:<br/>(A) $10^4$ &emsp; (B) $10^5$ &emsp; (C) $10^6$ &emsp; (D) $10^7$ <strong>[1]</strong></p>
        <p><strong>11.</strong> Two cubes each of volume $64\\text{ cm}^3$ are joined end to end to form a solid. The surface area of the resultant cuboid is:<br/>(A) $192\\text{ cm}^2$ &emsp; (B) $160\\text{ cm}^2$ &emsp; (C) $96\\text{ cm}^2$ &emsp; (D) $80\\text{ cm}^2$ <strong>[1]</strong></p>
        <p><strong>12.</strong> The mean age of a combined group of men and women is $35$ years. If the mean ages of the men and women are $38$ years and $30$ years respectively, then the percentage of women in the group is:<br/>(A) $15$ &emsp; (B) $25.5$ &emsp; (C) $35$ &emsp; (D) $37.5$ <strong>[1]</strong></p>
        <p><strong>13.</strong> Two dice are rolled simultaneously. The probability of getting number less than $4$ on each die is:<br/>(A) $\\frac{1}{4}$ &emsp; (B) $\\frac{1}{9}$ &emsp; (C) $\\frac{1}{36}$ &emsp; (D) $\\frac{1}{6}$ <strong>[1]</strong></p>
        <p><strong>14.</strong> $PM$ is a median of $\\triangle PQR$ with vertices $P(5, -6)$, $Q(6, 4)$ and $R(0, 0)$. The length of $PM$ is:<br/>(A) $2\\sqrt{17}\\text{ units}$ &emsp; (B) $2\\sqrt{15}\\text{ units}$ &emsp; (C) $\\sqrt{101}\\text{ units}$ &emsp; (D) $10\\text{ units}$ <strong>[1]</strong></p>
        <p><strong>15.</strong> The arc of a circle is of length $6\\pi\\text{ cm}$ and the sector it bound has an area of $24\\pi\\text{ cm}^2$. The radius of the circle is:<br/>(A) $4\\text{ cm}$ &emsp; (B) $8\\text{ cm}$ &emsp; (C) $16\\text{ cm}$ &emsp; (D) $18\\text{ cm}$ <strong>[1]</strong></p>
        <p><strong>16.</strong> The mean and median of the data are $35.5$ and $32$ respectively. The value of mode for this data is:<br/>(A) $23$ &emsp; (B) $26$ &emsp; (C) $25$ &emsp; (D) $30$ <strong>[1]</strong></p>
        <p><strong>17.</strong> A flying kite is tied to a point on the ground with the help of a string. The string makes an angle $\\theta$ with the ground level such that $\\tan\\theta = \\frac{12}{5}$. If the length of the string is $52\\text{ m}$, then the height of the kite above the ground is:<br/>(A) $40\\text{ m}$ &emsp; (B) $45.5\\text{ m}$ &emsp; (C) $48\\text{ m}$ &emsp; (D) $50\\text{ m}$ <strong>[1]</strong></p>
        <p><strong>18.</strong> $2$ cards of diamonds and $4$ cards of spades are missing from a pack of $52$ cards. A card is drawn at random from this pack. The probability of getting a card of heart is:<br/>(A) $\\frac{13}{52}$ &emsp; (B) $\\frac{13}{46}$ &emsp; (C) $\\frac{11}{52}$ &emsp; (D) $\\frac{11}{46}$ <strong>[1]</strong></p>
        <div class="paper-source-box"><strong>Assertion–Reason (Q19–Q20):</strong> Choose (A) Both A and R true, R explains A; (B) Both true, R does not explain A; (C) A true, R false; (D) A false, R true.</div>
        <p><strong>19.</strong> <strong>Assertion (A):</strong> If three vertices of a parallelogram taken in order are $(-1, -6)$, $(2, -5)$ and $(7, 2)$, then its fourth vertex is $(4, 1)$.<br/><strong>Reason (R):</strong> Diagonals of a parallelogram bisect each other. <strong>[1]</strong></p>
        <p><strong>20.</strong> <strong>Assertion (A):</strong> If zeroes of the polynomial $(2k - 1)x^2 + 4x - 3$ are reciprocal of each other, then $k = -1$.<br/><strong>Reason (R):</strong> If $a = c$, then zeroes of the polynomial $ax^2 + bx + c$, $a \\neq 0$ are reciprocal of each other. <strong>[1]</strong></p>

        <div class="paper-section-bar">SECTION – B (5 × 2 = 10 Marks)</div>
        <p><strong>21(A).</strong> A hall has a length of $9.75\\text{ m}$, breadth of $6.75\\text{ m}$ and height of $5.25\\text{ m}$. What is the length of the longest unmarked ruler that can exactly measure the dimensions of the hall? <strong>[2]</strong><br/><em>OR</em><br/><strong>21(B).</strong> There are three bells placed at different swings in a park, which toll at intervals of $5$, $6$ and $8$ minutes, respectively. They all toll together when the park opens at $10:00\\text{ a.m.}$ How many more times do they all toll together till the park is closed at $7:00\\text{ p.m.}$?</p>
        <p><strong>22(A).</strong> $ABCD$ is a trapezium in which $AB \\parallel DC$ and its diagonals intersect each other at the point $O$. Show that $\\frac{AO}{BO} = \\frac{CO}{DO}$. <strong>[2]</strong><br/><em>OR</em><br/><strong>22(B).</strong> In the given figure, if $\\angle PQR = \\angle QSP$, $PQ = 6\\text{ cm}$ and $PS = 3\\text{ cm}$, then find the length of $PR$.<br/><em>(For Visually Impaired Candidates: In a right-angled triangle $ABC$, right-angled at $B$, a perpendicular $BD$ is drawn to hypotenuse $AC$. Prove $\\triangle BCD \\sim \\triangle ACB$.)</em></p>
        <div class="my-2 flex justify-center">
          <svg viewBox="0 0 260 120" class="w-60 border border-slate-200 rounded bg-white p-2 boardmate-svg">
            <polygon points="30,95 110,20 230,95" fill="none" stroke="#0f172a" stroke-width="2"/>
            <line x1="110" y1="20" x2="82" y2="95" stroke="#0f172a" stroke-width="1.8"/>
            <path d="M 101 30 Q 110 38 119 28" fill="none" stroke="#2563eb" stroke-width="1.6"/>
            <path d="M 74 95 Q 78 82 88 85" fill="none" stroke="#2563eb" stroke-width="1.6"/>
            <text x="105" y="14" font-size="11" font-weight="bold" fill="#0f172a">Q</text>
            <text x="18" y="106" font-size="11" font-weight="bold" fill="#0f172a">P</text>
            <text x="78" y="110" font-size="11" font-weight="bold" fill="#0f172a">S</text>
            <text x="232" y="106" font-size="11" font-weight="bold" fill="#0f172a">R</text>
          </svg>
        </div>
        <p><strong>23.</strong> If $\\tan\\theta = \\frac{1}{\\sqrt{5}}$, then find the value of $\\frac{\\text{cosec}^2\\theta - \\sec^2\\theta}{\\text{cosec}^2\\theta + \\sec^2\\theta}$. <strong>[2]</strong></p>
        <p><strong>24.</strong> Find the area of a sector of a circle with diameter $28\\text{ cm}$, if the length of the corresponding arc is $22\\text{ cm}$. <strong>[2]</strong></p>
        <p><strong>25.</strong> Two dice are thrown simultaneously. Find the probability that the product of the numbers appearing on them is a prime number. <strong>[2]</strong></p>

        <div class="paper-section-bar">SECTION – C (6 × 3 = 18 Marks)</div>
        <p><strong>26.</strong> Given that $\\sqrt{3}$ is an irrational number, prove that $(2 + 3\\sqrt{3})$ is an irrational number. <strong>[3]</strong></p>
        <p><strong>27.</strong> If $\\alpha$ and $\\beta$ are the zeroes of the quadratic polynomial $2x^2 - 8x + 5$, then find the value of $\\left(\\alpha + \\frac{1}{\\beta}\\right) \\times \\left(\\beta + \\frac{1}{\\alpha}\\right)$. <strong>[3]</strong></p>
        <p><strong>28(A).</strong> Ridhi drew a polygon with $n$ sides. The smallest exterior angle is $8^\\circ$ and each subsequent exterior angle is $4^\\circ$ more than the previous exterior angle. Find the number of sides of the polygon that Ridhi had drawn. <strong>[3]</strong><br/><em>OR</em><br/><strong>28(B).</strong> Find the sum of integers between $1$ and $400$ that are multiples of $4$ as well as of $5$.</p>
        <p><strong>29.</strong> Prove that the parallelogram circumscribing a circle is a rhombus. <strong>[3]</strong></p>
        <div class="my-2 flex justify-center">
          <svg viewBox="0 0 220 140" class="w-52 border border-slate-200 rounded bg-white p-2 boardmate-svg">
            <polygon points="50,20 180,20 155,120 25,120" fill="none" stroke="#0f172a" stroke-width="2"/>
            <circle cx="102" cy="70" r="48" fill="none" stroke="#2563eb" stroke-width="1.8"/>
            <circle cx="102" cy="70" r="2.2" fill="#0f172a"/>
            <text x="106" y="74" font-size="10" font-weight="bold" fill="#0f172a">O</text>
            <text x="42" y="15" font-size="10" font-weight="bold" fill="#0f172a">A</text>
            <text x="182" y="15" font-size="10" font-weight="bold" fill="#0f172a">B</text>
            <text x="158" y="132" font-size="10" font-weight="bold" fill="#0f172a">C</text>
            <text x="15" y="132" font-size="10" font-weight="bold" fill="#0f172a">D</text>
            <text x="100" y="16" font-size="9" fill="#475569">S</text>
            <text x="172" y="74" font-size="9" fill="#475569">P</text>
            <text x="95" y="132" font-size="9" fill="#475569">Q</text>
            <text x="27" y="74" font-size="9" fill="#475569">R</text>
          </svg>
        </div>
        <p><strong>30.</strong> In what ratio does the $x$-axis divide the line segment joining the points $(-4, -6)$ and $(-1, 7)$? Also, find the coordinates of the point of division. <strong>[3]</strong></p>
        <div class="paper-error-box">
          <strong>31(A) Find the Error [3M]:</strong> During a math class, Ms. Isha wrote $\\frac{\\cos\\theta}{1 - \\sin\\theta} + \\frac{1 - \\sin\\theta}{\\cos\\theta}$. Jyoti solved it as:<br/>
          Step 1: $= \\frac{\\cos^2\\theta + (1 - \\sin\\theta)^2}{(1 - \\sin\\theta) \\times \\cos\\theta}$<br/>
          Step 2: $= \\frac{\\cos^2\\theta + \\cos^2\\theta}{(1 - \\sin\\theta) \\times \\cos\\theta}$<br/>
          Step 3: $= \\frac{2\\cos^2\\theta}{(1 - \\sin\\theta) \\times \\cos\\theta}$ &emsp; Step 4: $= \\frac{2\\cos\\theta}{1 - \\sin\\theta}$<br/>
          Identify the step in which Jyoti has made error(s), if any. Rectify the same and find the correct answer.<br/>
          <em>OR</em> <strong>31(B).</strong> If $\\frac{1}{\\sin x - \\cos x} = \\frac{\\text{cosec}\\,x}{\\sqrt{2}}$, then prove that $\\left(\\frac{1}{\\sin x + \\cos x}\\right)^2 = \\frac{\\sec^2 x}{2}$.
        </div>

        <div class="paper-section-bar">SECTION – D (4 × 5 = 20 Marks)</div>
        <p><strong>32.</strong> In a rectangular park measuring $50\\text{ m} \\times 40\\text{ m}$, the gram panchayat plans to construct a rectangular swimming pool in the middle, surrounded by a uniform-width grass strip throughout the park. Find the dimensions of the swimming pool, if the area of the grassy strip is $1184\\text{ m}^2$. <strong>[5]</strong></p>
        <div class="my-2 flex justify-center">
          <svg viewBox="0 0 320 150" class="w-72 border border-slate-200 rounded bg-white p-2 boardmate-svg">
            <rect x="20" y="15" width="280" height="120" fill="#16a34a" stroke="#0f172a" stroke-width="2"/>
            <rect x="65" y="42" width="190" height="66" fill="#bae6fd" stroke="#0f172a" stroke-width="1.8"/>
            <text x="16" y="12" font-size="10" font-weight="bold" fill="#0f172a">A</text>
            <text x="302" y="12" font-size="10" font-weight="bold" fill="#0f172a">B</text>
            <text x="302" y="144" font-size="10" font-weight="bold" fill="#0f172a">C</text>
            <text x="14" y="144" font-size="10" font-weight="bold" fill="#0f172a">D</text>
            <text x="68" y="38" font-size="9" font-weight="bold" fill="#ffffff">P</text>
            <text x="248" y="38" font-size="9" font-weight="bold" fill="#ffffff">Q</text>
            <text x="160" y="33" font-size="10" font-weight="bold" fill="#ffffff">x</text>
            <text x="38" y="78" font-size="10" font-weight="bold" fill="#ffffff">x</text>
            <text x="115" y="79" font-size="10" font-weight="bold" fill="#0f172a">Pool (50−2x) × (40−2x)</text>
          </svg>
        </div>
        <p><strong>33.</strong> Prove that a line drawn parallel to one side of a triangle to intersect the other two sides in distinct points divides the other two sides in the same ratio (BPT). Using this theorem: $PQRS$ is a trapezium with $PQ \\parallel SR$. $X$ and $Y$ are points on non-parallel sides $PS$ and $QR$ respectively such that $XY \\parallel PQ$. Show that $\\frac{PX}{XS} = \\frac{QY}{YR}$. <strong>[5]</strong></p>
        <p><strong>34(A).</strong> A tent is in the shape of a cylinder surmounted by a conical top. If the height and radius of the cylindrical part are $3\\text{ m}$ and $14\\text{ m}$ respectively, and the total height of the tent is $13.5\\text{ m}$, then find the area of the canvas required for making the tent, keeping a provision of $26\\text{ m}^2$ of canvas for stitching and wastage. Also, find the cost of the canvas at ₹$250$ per $\\text{m}^2$. <strong>[5]</strong><br/><em>OR</em><br/><strong>34(B).</strong> A solid wooden toy is in the form of a hemisphere surmounted by a cone of the same radius. The radius of hemisphere is $3.5\\text{ cm}$ and the total wood used is $166\\frac{5}{6}\\text{ cm}^3$. Find the height of the conical part and the cost of painting the hemispherical part at ₹$15$ per $\\text{cm}^2$.</p>
        <div class="my-2 flex justify-center">
          <svg viewBox="0 0 340 130" class="w-80 border border-slate-200 rounded bg-white p-2 boardmate-svg">
            <polygon points="85,15 35,65 135,65" fill="#e0f2fe" stroke="#0f172a" stroke-width="1.6"/>
            <rect x="35" y="65" width="100" height="42" fill="#f8fafc" stroke="#0f172a" stroke-width="1.6"/>
            <ellipse cx="85" cy="107" rx="50" ry="10" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.6"/>
            <text x="68" y="103" font-size="9" font-weight="bold" fill="#0f172a">r = 14 m</text>
            <text x="142" y="90" font-size="9" fill="#0f172a">3 m</text>
            <text x="142" y="55" font-size="9" fill="#0f172a">Total H = 13.5 m</text>
            <polygon points="255,15 215,70 295,70" fill="#e0f2fe" stroke="#0f172a" stroke-width="1.6"/>
            <path d="M 215 70 A 40 40 0 0 0 295 70 Z" fill="#fed7aa" stroke="#0f172a" stroke-width="1.6"/>
            <text x="234" y="66" font-size="9" font-weight="bold" fill="#0f172a">3.5 cm</text>
            <text x="258" y="45" font-size="9" fill="#0f172a">h</text>
          </svg>
        </div>
        <p><strong>35(A).</strong> Manish is standing on level ground and observes a kite flying $200\\text{ m}$ away from him at an angle of elevation of $30^\\circ$. Mahesh, standing on the roof of a $50\\text{ m}$ high building on the opposite side of the kite, observes the same kite at an angle of elevation of $45^\\circ$. Find the distance between the kite and Mahesh. <strong>[5]</strong><br/><em>OR</em><br/><strong>35(B).</strong> The angles of depression of two ships from the top of a lighthouse and on the same side of it are found to be $45^\\circ$ and $30^\\circ$. If the ships are $200\\text{ m}$ apart and one ship is exactly behind the other then find the height of lighthouse.</p>

        <div class="paper-section-bar">SECTION – E (3 × 4 = 12 Marks — Case Study-Based)</div>
        <p><strong>36.</strong> A student entrepreneur started a company that manufactures sanitizers in two sizes — small ($₹10$) and large ($₹15$). In June, the company sold $1000$ bottles and recorded a total sale of $₹12,750$. Seeing increased demand, the company increased the price of both bottles by $₹2$ each. In July, it sold $2500$ bottles for $₹34,250$.<br/>(i) Form a linear equation representing the sale for June. <strong>[1]</strong><br/>(ii) Form a linear equation representing the sale for July. <strong>[1]</strong><br/>(iii)(A) How many sanitizer bottles of each type were sold in June? <em>OR</em> (iii)(B) How many were sold in July? <strong>[2]</strong></p>
        <p><strong>37.</strong> In a technology park in Hyderabad, Arjun stood at $P$ outside a circular meditation garden (radius $9\\text{ m}$, $OP = 18\\text{ m}$) and drew two tangents $PA$ and $PB$.<br/>(i) What is the measure of $\\angle OAP$? <strong>[1]</strong> &emsp; (ii) Calculate the length of tangent $PA$. <strong>[1]</strong><br/>(iii)(A) Calculate $\\angle AOB$. <em>OR</em> (iii)(B) If $PA$ and $PB$ were inclined at $60^\\circ$, what would be their length? <strong>[2]</strong></p>
        <div class="my-2 flex justify-center">
          <svg viewBox="0 0 260 120" class="w-60 border border-slate-200 rounded bg-white p-2 boardmate-svg">
            <circle cx="70" cy="60" r="40" fill="none" stroke="#0f172a" stroke-width="1.8"/>
            <line x1="70" y1="20" x2="230" y2="60" stroke="#0f172a" stroke-width="1.6"/>
            <line x1="70" y1="100" x2="230" y2="60" stroke="#0f172a" stroke-width="1.6"/>
            <line x1="70" y1="20" x2="70" y2="100" stroke="#0f172a" stroke-width="1.3"/>
            <line x1="45" y1="60" x2="70" y2="20" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="3,2"/>
            <line x1="45" y1="60" x2="230" y2="60" stroke="#475569" stroke-width="1.3" stroke-dasharray="4,3"/>
            <circle cx="45" cy="60" r="2.2" fill="#0f172a"/>
            <text x="32" y="64" font-size="10" font-weight="bold" fill="#0f172a">O</text>
            <text x="68" y="14" font-size="10" font-weight="bold" fill="#0f172a">A</text>
            <text x="68" y="114" font-size="10" font-weight="bold" fill="#0f172a">B</text>
            <text x="234" y="64" font-size="10" font-weight="bold" fill="#0f172a">P</text>
            <text x="58" y="54" font-size="9" fill="#2563eb">θ</text>
          </svg>
        </div>
        <p><strong>38.</strong> Weekly test scores (out of 50) of Class X students are grouped below: <strong>[4]</strong></p>
        <table>
          <thead><tr><th>Marks Obtained</th><th>0–10</th><th>10–20</th><th>20–30</th><th>30–40</th><th>40–50</th></tr></thead>
          <tbody><tr><td><strong>Number of students</strong></td><td>3</td><td>6</td><td>12</td><td>15</td><td>14</td></tr></tbody>
        </table>
        <p>(i) Identify the class with the most common performance range. <strong>[1]</strong> &emsp; (ii) Find the class interval containing the median. <strong>[1]</strong><br/>(iii)(A) Find average performance (mean) <em>OR</em> (iii)(B) Find the mode of the data. <strong>[2]</strong></p>
      </div>
    `,
    markingSchemeHtml: `
      <div class="boardmate-paper space-y-3 text-sm">
        <div class="paper-section-bar">Official Marking Scheme — Mathematics Standard (041)</div>
        <table>
          <thead><tr><th>Q.No.</th><th>Value Points &amp; Step-Wise Solution</th><th>Marks</th></tr></thead>
          <tbody>
            <tr><td><strong>1–5</strong></td><td><strong>1:</strong> (B) $26$ [$\\text{HCF}(130, 182)=26$]; <strong>2:</strong> (C) $-\\frac{r}{p}$ [$f(x)=(x+1)(px+r)$]; <strong>3:</strong> (B) II only [$2(5)-3(-1)=13$]; <strong>4:</strong> (C) $0, -1$ [$p=1 \\implies x^2+x=0$]; <strong>5:</strong> (A) $-26$ [$n=25 \\implies a_{13}=-26$].</td><td>5</td></tr>
            <tr><td><strong>6–10</strong></td><td><strong>6:</strong> (D) $17.5$ [$\\frac{56}{70}=\\frac{14}{s}$]; <strong>7:</strong> (A) $(0,0)$ [Midpoint of $AB$]; <strong>8:</strong> (C) $45^\\circ, 15^\\circ$; <strong>9:</strong> (D) $\\frac{5}{48}$ [$10/96$]; <strong>10:</strong> (B) $10^5$ [$\\frac{66\\times 10^5\\times 7}{22\\times 21}$].</td><td>5</td></tr>
            <tr><td><strong>11–15</strong></td><td><strong>11:</strong> (B) $160\\text{ cm}^2$ [$8\\times 4\\times 4$ cuboid]; <strong>12:</strong> (D) $37.5$ [$3x=5y$]; <strong>13:</strong> (A) $\\frac{1}{4}$ [$9/36$]; <strong>14:</strong> (A) $2\\sqrt{17}$ [$M(3,2), PM=\\sqrt{68}$]; <strong>15:</strong> (B) $8\\text{ cm}$ [$\\frac{1}{2}lr = 24\\pi$].</td><td>5</td></tr>
            <tr><td><strong>16–20</strong></td><td><strong>16:</strong> (C) $25$ [$3(32)-2(35.5)$]; <strong>17:</strong> (C) $48\\text{ m}$ [$52\\times \\frac{12}{13}$]; <strong>18:</strong> (B) $\\frac{13}{46}$; <strong>19:</strong> (A); <strong>20:</strong> (A).</td><td>5</td></tr>
            <tr><td><strong>21</strong></td><td><strong>(A):</strong> $975, 675, 525\\text{ cm}$; $\\text{HCF}=3\\times 5^2=75\\text{ cm}$ ($0.75\\text{ m}$). <strong>OR (B):</strong> $\\text{LCM}(5,6,8)=120\\text{ min}=2\\text{ h}$; toll at 12, 2, 4, 6 pm $\\implies 4$ more times.</td><td>2</td></tr>
            <tr><td><strong>22</strong></td><td><strong>(A):</strong> $\\triangle AOB \\sim \\triangle COD$ (AA) $\\implies AO/CO=BO/DO$. <strong>OR (B):</strong> $\\triangle PRQ \\sim \\triangle PQS$ (AA) $\\implies \\frac{6}{3}=\\frac{PR}{6} \\implies PR=12\\text{ cm}$. (VI: AA similarity $\\triangle BCD \\sim \\triangle ACB$).</td><td>2</td></tr>
            <tr><td><strong>23–25</strong></td><td><strong>23:</strong> $\\sec^2\\theta=\\frac{6}{5}, \\text{cosec}^2\\theta=6 \\implies \\frac{6-6/5}{6+6/5}=\\frac{2}{3}$. <strong>24:</strong> $r=14\\text{ cm}, \\text{Area}=\\frac{1}{2}\\times 22\\times 14=154\\text{ cm}^2$. <strong>25:</strong> $6$ prime-product pairs $\\{(1,2),(1,3),(1,5),(2,1),(3,1),(5,1)\\} \\implies \\frac{1}{6}$.</td><td>6</td></tr>
            <tr><td><strong>26–27</strong></td><td><strong>26:</strong> Assume rational $\\implies \\sqrt{3}=\\frac{a-2b}{3b}$, contradiction. <strong>27:</strong> $\\alpha+\\beta=4, \\alpha\\beta=\\frac{5}{2} \\implies \\frac{(\\alpha\\beta+1)^2}{\\alpha\\beta}=\\frac{(7/2)^2}{5/2}=\\frac{49}{10}$.</td><td>6</td></tr>
            <tr><td><strong>28–29</strong></td><td><strong>28(A):</strong> $S_n=\\frac{n}{2}[16+(n-1)4]=360 \\implies n^2+3n-180=0 \\implies n=12$. <strong>OR (B):</strong> A.P. $20,40,\\dots,380$; $n=19, S_{19}=3800$. <strong>29:</strong> Sum of tangents $AB+CD=AD+BC \\implies 2AB=2AD \\implies ABCD$ rhombus.</td><td>6</td></tr>
            <tr><td><strong>30–31</strong></td><td><strong>30:</strong> $\\frac{7k-6}{k+1}=0 \\implies k=6:7$; $P(-\\frac{34}{13},0)$. <strong>31(A):</strong> Error in Step 2; $(1-\\sin\\theta)^2=1+\\sin^2\\theta-2\\sin\\theta \\implies \\frac{2(1-\\sin\\theta)}{(1-\\sin\\theta)\\cos\\theta}=2\\sec\\theta$. <strong>OR (B):</strong> $2\\sin x\\cos x=1-2\\sin^2 x \\implies \\frac{1}{2\\cos^2 x}=\\frac{\\sec^2 x}{2}$.</td><td>6</td></tr>
            <tr><td><strong>32–33</strong></td><td><strong>32:</strong> $(50-2x)(40-2x)=816 \\implies x^2-45x+296=0 \\implies x=8\\text{ m}$ (reject $37$); Pool $= 34\\text{ m}\\times 24\\text{ m}$. <strong>33:</strong> Correct BPT proof [3M] + Join $PR$ at $M$, $\\frac{PX}{XS}=\\frac{PM}{MR}=\\frac{QY}{YR}$ [2M].</td><td>10</td></tr>
            <tr><td><strong>34–35</strong></td><td><strong>34(A):</strong> $h_c=10.5, l=17.5\\text{ m}$; Canvas $=770+264+26=1060\\text{ m}^2$; Cost $= ₹2,65,000$. <strong>OR (B):</strong> $h=6\\text{ cm}$; CSA hemi $=77\\text{ cm}^2$; Cost $= ₹1,155$. <strong>35(A):</strong> $BE=100, BR=50 \\implies BD=50\\sqrt{2}\\text{ m}$. <strong>OR (B):</strong> $h=100(\\sqrt{3}+1)\\text{ m}$.</td><td>10</td></tr>
            <tr><td><strong>36</strong></td><td>(i) $10x+15y=12750$ ($2x+3y=2550$); (ii) $12x+17y=34250$; (iii)(A) $x=450, y=550$; <strong>OR</strong> (iii)(B) $x=1650, y=850$.</td><td>4</td></tr>
            <tr><td><strong>37–38</strong></td><td><strong>37:</strong> (i) $90^\\circ$; (ii) $AP=9\\sqrt{3}\\text{ m}$; (iii)(A) $\\angle AOB=120^\\circ$ <em>OR</em> (iii)(B) $9\\sqrt{3}\\text{ m}$. <strong>38:</strong> (i) $30–40$; (ii) $30–40$ ($N/2=25$); (iii)(A) Mean $= \\frac{1560}{50}=31.2$ <em>OR</em> (iii)(B) Mode $= 37.5$.</td><td>8</td></tr>
          </tbody>
        </table>
      </div>
    `,
  },
  {
    id: 'sqp-science',
    subjectId: 'science',
    subjectLabel: 'Science (086)',
    code: '086',
    session: '2026–27 Official CBSE SQP & MS',
    timeAllowed: '3 Hours',
    maxMarks: 80,
    sourceTitle: 'Official CBSE Class X Science (086) SQP & Marking Scheme (3-Section Discipline Format)',
    sourceUrl: 'https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html',
    officialPaperPdfUrl: '/assets/aistudio/Science-SQP_09bf85a2.pdf',
    officialMsPdfUrl: '/assets/aistudio/Science-MS_58226ef8.pdf',
    aiBenchmarkPdfUrl: '/assets/aistudio/Science-New-SQP_06595313.pdf',
    aiBenchmarkTitle: 'Competency Practice Paper — Set 02 (Science)',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    blueprintSections: [
      { label: 'Section A · Biology', marks: 30, questions: 'Q1–Q16' },
      { label: 'Section B · Chemistry', marks: 25, questions: 'Q17–Q29' },
      { label: 'Section C · Physics', marks: 25, questions: 'Q30–Q39' },
    ],
    verificationStatus: 'Verified 2026-27 Official SQP & MS',
    paperHtml: `
      <div class="boardmate-paper space-y-4">
        <div class="paper-masthead">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Official CBSE Academic Session 2026–27 · Sample Question Paper</div>
          <h2 class="text-lg font-bold mt-1">SCIENCE — CODE NO. 086 (CLASS X)</h2>
          <div class="text-xs mt-1 font-medium text-slate-600 dark:text-slate-300">Time Allowed: 3 Hours &nbsp;|&nbsp; Maximum Marks: 80 &nbsp;|&nbsp; Total Questions: 39</div>
        </div>
        <div class="paper-instructions space-y-1">
          <strong>General Instructions:</strong>
          <p>(i) This question paper consists of 39 questions in 3 sections: <strong>Section A</strong> is Biology (Q1–16, 30M), <strong>Section B</strong> is Chemistry (Q17–29, 25M), and <strong>Section C</strong> is Physics (Q30–39, 25M).</p>
          <p>(ii) All questions are compulsory with internal choices in select questions.</p>
        </div>

        <div class="paper-section-bar">SECTION – A: BIOLOGY (Q1–Q16 · 30 Marks)</div>
        <p><strong>1.</strong> During photosynthesis, what happens to carbon dioxide and water as glucose is formed?<br/>(A) Carbon dioxide gains hydrogen, while water loses electrons. &emsp; (B) Carbon dioxide loses oxygen, while water gains oxygen.<br/>(C) Carbon dioxide is oxidised, while water is reduced. &emsp; (D) Both carbon dioxide and water undergo reduction. <strong>[1]</strong></p>
        <p><strong>2.</strong> Lime water turns cloudy in the presence of a gas, which is a by-product of respiration. Shown below are four setups kept in sunlight for 24 hours. In which setup is lime water expected to be the cloudiest?<br/>(A) P &emsp; (B) Q &emsp; (C) R &emsp; (D) S <strong>[1]</strong><br/><em>(VI alt: Which statement is incorrect concerning the experiment to show sunlight is necessary for photosynthesis? (A) Destarch leaf before experiment (B) Leaf kept in darkness shows starch (C) Leaf in sunlight shows starch (D) Starch is end product)</em></p>
        <div class="my-2 flex justify-center">
          <svg viewBox="0 0 360 110" class="w-80 border border-slate-200 rounded bg-white p-2 boardmate-svg">
            <rect x="10" y="15" width="76" height="72" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
            <rect x="26" y="64" width="22" height="16" fill="#cbd5e1" stroke="#334155"/><text x="14" y="83" font-size="7" fill="#0f172a">Limewater</text>
            <text x="36" y="102" font-size="9" font-weight="bold" fill="#0f172a">Set P</text>
            <rect x="98" y="15" width="76" height="72" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="126" y1="64" x2="126" y2="34" stroke="#15803d" stroke-width="2"/><circle cx="126" cy="34" r="9" fill="#22c55e"/>
            <rect x="114" y="64" width="22" height="16" fill="#92400e"/><text x="140" y="80" font-size="7" fill="#0f172a">LW</text>
            <text x="124" y="102" font-size="9" font-weight="bold" fill="#0f172a">Set Q</text>
            <rect x="186" y="15" width="76" height="72" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="214" y1="64" x2="214" y2="34" stroke="#4ade80" stroke-width="2"/><circle cx="214" cy="34" r="9" fill="#22c55e"/>
            <rect x="202" y="64" width="22" height="16" fill="#92400e"/><text x="230" y="80" font-size="7" fill="#f8fafc">LW</text>
            <text x="210" y="102" font-size="9" font-weight="bold" fill="#0f172a">Set R</text>
            <rect x="274" y="15" width="76" height="72" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/>
            <rect x="290" y="64" width="22" height="16" fill="#64748b"/><text x="316" y="80" font-size="7" fill="#f8fafc">LW</text>
            <text x="300" y="102" font-size="9" font-weight="bold" fill="#0f172a">Set S</text>
          </svg>
        </div>
        <p><strong>3.</strong> During urine formation, tubular reabsorption and secretion take place in the kidneys. Which set correctly indicates both substances reabsorbed in the kidneys?<br/>(A) Glucose and salts &emsp; (B) Glucose and starch &emsp; (C) Glycogen and salts &emsp; (D) Glycogen and starch <strong>[1]</strong></p>
        <p><strong>4.</strong> Anthers of a mustard plant&apos;s flowers were carefully removed in the bud stage before maturing and covered with a paper bag. Most likely result:<br/>(A) Viable seeds by self-pollination &emsp; (B) Larger flowers without fruit &emsp; (C) They will not produce any seeds or fruits &emsp; (D) Genetically identical seeds <strong>[1]</strong></p>
        <p><strong>5.</strong> Blocking the Vas deferens (Vasectomy) and Oviduct (Tubectomy) prevents which common biological event?<br/>(A) Production of gametes &emsp; (B) Implantation of fertilised egg &emsp; (C) Successful meeting and fusion of male and female gametes &emsp; (D) Release of hormones <strong>[1]</strong></p>
        <p><strong>6.</strong> The male gamete of an apple plant has $17$ chromosomes. Number of chromosomes in the female gamete and in the cells of the adult plant respectively:<br/>(A) $17, 17$ &emsp; (B) $17, 34$ &emsp; (C) $34, 34$ &emsp; (D) $34, 51$ <strong>[1]</strong></p>
        <p><strong>7.</strong> A fish in a pond feeds on aquatic insect larvae, which feed on green algae and photosynthetic bacteria. Trophic level of fish:<br/>(A) Producer &emsp; (B) Primary Consumer &emsp; (C) Secondary Consumer &emsp; (D) Tertiary Consumer <strong>[1]</strong></p>
        <p><strong>8 [A&amp;R].</strong> <strong>A:</strong> The rate of breathing in aquatic organisms is much lower than in terrestrial organisms. <strong>R:</strong> Amount of dissolved oxygen in water is less than oxygen in air. <strong>[1]</strong></p>
        <p><strong>9 [A&amp;R].</strong> <strong>A:</strong> In an ecosystem, $1\\%$ of energy is available for transfer from one trophic level to the next. <strong>R:</strong> Average $10\\%$ of food eaten is available for flow as chemical energy. <strong>[1]</strong></p>
        <p><strong>10.</strong> (A) Due to narrowing of the bile duct, bile secretion to the small intestine was obstructed. How will digestion be affected? (B) How does length of intestine depend on food habit in animals? <strong>[2]</strong></p>
        <p><strong>11(A).</strong> Which parts of the brain perform involuntary actions? Give two examples. <em>OR</em> <strong>11(B).</strong> How is the information of touch in the &lsquo;sensitive plant&rsquo; controlled and coordinated? <strong>[2]</strong></p>
        <p><strong>12.</strong> What changes are observed in the uterus subsequent to implantation of the young embryo in a human female? <strong>[2]</strong></p>
        <p><strong>13.</strong> How do muscles move at the cellular level and respond when processed messages are received from the brain? <strong>[3]</strong></p>
        <p><strong>14.</strong> Food chain: $\\text{Phytoplankton} \\to \\text{zooplankton} \\to \\text{small fishes} \\to \\text{large fish}$.<br/>(A) If energy at 4th trophic level is $10\\text{ kJ}$, find energy at producer level. (B) Can there be three more trophic levels above it? Justify. (C) Which trophic level has maximum pesticide concentration and why? <strong>[3]</strong></p>
        <p><strong>15 [Case Study].</strong> Neha crossed white-flowered pea plant ($vv$) with violet-flowered ($VV$) in Exp 1, and violet tall ($VVTT$) with white short ($vvtt$) in Exp 2. Find:<br/>(A) $\\%$ violet flowers in $F_1$ and $F_2$ of Exp 1 [1]; (B) $\\%$ tall height with white flowers in $F_2$ of Exp 2 [1];<br/>(C) $\\%$ medium height with light violet flowers in $F_1$ &amp; $F_2$ <em>OR</em> (D) $\\%$ short height with white flowers in $F_1$ &amp; $F_2$ [2]. <strong>[4]</strong></p>
        <p><strong>16(A).</strong> Observe hearts A (2-chambered), B (3-chambered), and C (4-chambered): (I) Which is present in birds and mammals and how do they maintain body temperature? (II) Which is in fishes and how does circulation occur? <em>OR</em><br/><strong>16(B).</strong> Observe diagrams A (flattened diaphragm, ribs lifted) and B (domed diaphragm): (I) Which indicates inhalation and how does it occur? (II) Since diffusion takes 3 years to move oxygen from lungs to toes, how is $\\text{O}_2$ delivered throughout our body? <strong>[5]</strong></p>

        <div class="paper-section-bar">SECTION – B: CHEMISTRY (Q17–Q29 · 25 Marks)</div>
        <p><strong>17.</strong> Chameleons adjust spacing between skin crystals to alter wavelengths of reflected light. This colour change is a:<br/>(A) chemical change (colour changes) &emsp; (B) chemical change (wavelength changes) &emsp; (C) physical change because space between crystals is adjusted &emsp; (D) physical change because light reflects <strong>[1]</strong></p>
        <p><strong>18.</strong> Chlor-alkali table: I. Hydrogen | At cathode | Fuel; II. Chlorine | At anode | Margarine; III. NaOH | Near cathode | Make soap; IV. NaOH | Near anode | Bleaching powder. Correctly matched:<br/>(A) I, II, III &emsp; (B) I and III &emsp; (C) II and IV &emsp; (D) All four <strong>[1]</strong></p>
        <p><strong>19.</strong> Soap forms scum in hard water while detergent lathers easily because:<br/>(A) $\\text{Ca}^{2+}$ and $\\text{Mg}^{2+}$ react with soap forming insoluble compounds, whereas detergents do not &emsp; (B) Soap is acidic &emsp; (C) $\\text{Na}^+$ reacts &emsp; (D) Detergents react with $\\text{Ca}^{2+}$ <strong>[1]</strong></p>
        <p><strong>20.</strong> Which salts contain water of crystallisation: (i) Plaster of Paris, (ii) Washing soda, (iii) Baking soda, (iv) Gypsum?<br/>(A) (i), (ii), (iii) &emsp; (B) (i), (iii), (iv) &emsp; (C) (ii), (iii), (iv) &emsp; (D) (i), (ii), (iv) <strong>[1]</strong></p>
        <p><strong>21.</strong> Which pair of compounds are isomers?<br/>(A) $n$-butane ($\\text{CH}_3\\text{CH}_2\\text{CH}_2\\text{CH}_3$) &amp; $2$-methylpropane ($\\text{CH}_3\\text{CH}(\\text{CH}_3)_2$)<br/>(B) $n$-pentane &amp; $2$-methylpropane &emsp; (C) $n$-pentane &amp; pent-$2$-ene &emsp; (D) $n$-pentane &amp; $n$-butane <strong>[1]</strong></p>
        <p><strong>22.</strong> Food label lists Antioxidants (E304, E307b). Which is added to food packets for the same reason?<br/>(A) salt &emsp; (B) vinegar &emsp; (C) nitrogen &emsp; (D) vanilla <strong>[1]</strong></p>
        <p><strong>23.</strong> Electrical wires made of aluminium:<br/>(A) corrode easily &emsp; (B) form porous flaky oxide &emsp; (C) do not corrode easily as aluminium oxide forms a protective layer &emsp; (D) less reactive than Zn <strong>[1]</strong></p>
        <p><strong>24 [A&amp;R].</strong> <strong>A:</strong> Onion extract loses its smell when added to baking soda solution whereas it retains smell in lemon juice. <strong>R:</strong> Onion acts as an olfactory indicator. <strong>[1]</strong></p>
        <p><strong>25.</strong> Carbon forms millions of compounds whereas silicon forms only a few compounds. Explain the reason. <strong>[2]</strong></p>
        <p><strong>26(A).</strong> Organic compound &ldquo;X&rdquo; ($\\text{C}_2\\text{H}_6\\text{O}$) blends with petrol and is a solvent in tincture iodine: (i) Draw electron dot structure of &ldquo;X&rdquo;, (ii) Name &amp; formula of next homologue, (iii) Reaction of &ldquo;X&rdquo; with acetic acid.<br/><em>OR</em> <strong>26(B).</strong> Ramya heats ethanol with conc. $\\text{H}_2\\text{SO}_4$ at $170^\\circ\\text{C}$ to get A, then passes $\\text{H}_2$ over A with Ni catalyst to get B. Name A &amp; B and write balanced equations. <strong>[3]</strong></p>
        <p><strong>27.</strong> Give reason: (A) Sports electrolyte drink conducts electricity, coconut oil does not. (B) Milkiness disappears when excess $\\text{CO}_2$ is passed through limewater. (C) An iron bridge near the sea rusts faster than in a dry hilly region. <strong>[3]</strong></p>
        <p><strong>28 [Case Study].</strong> Aavya &amp; Vihan test heat conduction of equal-length/thickness rods of Silver ($10\\text{ s}$), Copper ($15\\text{ s}$), Aluminium ($30\\text{ s}$), Zinc ($50\\text{ s}$), and Iron ($60\\text{ s}$):<br/>(A) Which metal is the best conductor of heat? [1] (B) If Gold conducts better than Al but worse than Cu, candle-drop time is: (i) 15 s (ii) 20 s (iii) 35 s (iv) 10 s [1]<br/>(C) If length increases by 20%, how is time affected and why? <em>OR</em> (D) Mayank uses rods of unequal thickness — is his inference correct? <strong>[4]</strong></p>
        <div class="my-2 flex justify-center">
          <svg viewBox="0 0 320 120" class="w-72 border border-slate-200 rounded bg-white p-2 boardmate-svg">
            <text x="160" y="14" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f172a">Time Taken for Candle to Drop (seconds)</text>
            <line x1="40" y1="95" x2="300" y2="95" stroke="#334155" stroke-width="1.2"/>
            <line x1="40" y1="24" x2="40" y2="95" stroke="#334155" stroke-width="1.2"/>
            <rect x="55" y="83" width="32" height="12" fill="#2563eb"/><text x="71" y="80" text-anchor="middle" font-size="8" fill="#0f172a">10s</text><text x="71" y="108" text-anchor="middle" font-size="8" fill="#0f172a">Silver</text>
            <rect x="105" y="77" width="32" height="18" fill="#2563eb"/><text x="121" y="74" text-anchor="middle" font-size="8" fill="#0f172a">15s</text><text x="121" y="108" text-anchor="middle" font-size="8" fill="#0f172a">Copper</text>
            <rect x="155" y="60" width="32" height="35" fill="#2563eb"/><text x="171" y="57" text-anchor="middle" font-size="8" fill="#0f172a">30s</text><text x="171" y="108" text-anchor="middle" font-size="8" fill="#0f172a">Al</text>
            <rect x="205" y="38" width="32" height="57" fill="#2563eb"/><text x="221" y="35" text-anchor="middle" font-size="8" fill="#0f172a">50s</text><text x="221" y="108" text-anchor="middle" font-size="8" fill="#0f172a">Zinc</text>
            <rect x="255" y="27" width="32" height="68" fill="#2563eb"/><text x="271" y="24" text-anchor="middle" font-size="8" fill="#0f172a">60s</text><text x="271" y="108" text-anchor="middle" font-size="8" fill="#0f172a">Iron</text>
          </svg>
        </div>
        <p><strong>29(A).</strong> (I) Evaluate Alisha (ammonia formation is reduction), Drishti (both ammonia formation &amp; rusting are redox), Bhushan (rusting is oxidation). (II) Rectify &amp; balance: (i) $\\text{MgCl}_2 + \\text{AgNO}_3 \\to \\text{AgCl}_2 + \\text{MgNO}_3$, (ii) $\\text{Al} + \\text{H}_2\\text{SO}_4 \\to \\text{Al}_2\\text{SO}_4 + \\text{H}_2\\text{O}$.<br/><em>OR</em> <strong>29(B).</strong> (I) Evaluate Daljeet ($\\text{MgCO}_3$ decomposition) vs Avik (water electrolysis) on decomposition reactions. (II) Check observations: (i) Iron filings + aq. $\\text{MgSO}_4$ turns green; (ii) Al + dil. $\\text{H}_2\\text{SO}_4$ gives brisk effervescence. <strong>[5]</strong></p>

        <div class="paper-section-bar">SECTION – C: PHYSICS (Q30–Q39 · 25 Marks)</div>
        <p><strong>30.</strong> Best procedure to find focal length of a convex lens using sunlight:<br/>(A) Blurred circle on wall &emsp; (B) Hold lens above paper and adjust until smallest, brightest spot is formed &emsp; (C) Scale thickness &emsp; (D) Look at distant object <strong>[1]</strong></p>
        <p><strong>31.</strong> Electrical appliance rated $1000\\text{ W}$ operated at $250\\text{ V}$ draws current:<br/>(A) $0.25\\text{ A}$ &emsp; (B) $2.5\\text{ A}$ &emsp; (C) $4.0\\text{ A}$ &emsp; (D) $10\\text{ A}$ <strong>[1]</strong></p>
        <p><strong>32 [A&amp;R].</strong> <strong>A:</strong> Apparent depth of a coin in water is less than real depth. <strong>R:</strong> Light bends away from the normal when travelling from water to air. <strong>[1]</strong></p>
        <p><strong>33.</strong> (A) State Snell&apos;s Law of refraction. (B) Define refractive index of medium 2 with respect to medium 1 ($n_{21}$) with expression. <strong>[2]</strong></p>
        <p><strong>34(A).</strong> (I) State Joule&apos;s Law of heating. (II) What happens to heat produced if resistance is doubled? <em>OR</em> <strong>34(B).</strong> (I) Define resistivity. (II) Justify with an example why it is an intrinsic property. <strong>[2]</strong></p>
        <p><strong>35.</strong> A concave lens forms an image $1/3^{\\text{rd}}$ the size of an object placed $24\\text{ cm}$ in front of it. Determine: (A) type of lens, (B) image distance, (C) focal length. <em>(VI alt: convex lens $f=12\\text{ cm}, u=-24\\text{ cm}$)</em> <strong>[3]</strong></p>
        <div class="my-2 flex justify-center">
          <svg viewBox="0 0 300 100" class="w-72 border border-slate-200 rounded bg-white p-2 boardmate-svg">
            <line x1="15" y1="62" x2="285" y2="62" stroke="#0f172a" stroke-width="1.2"/>
            <path d="M142,16 Q150,62 142,92 L158,92 Q150,62 158,16 Z" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
            <line x1="85" y1="62" x2="85" y2="28" stroke="#0f172a" stroke-width="2"/><text x="81" y="75" font-size="9" fill="#0f172a">A</text><text x="81" y="23" font-size="9" fill="#0f172a">B</text>
            <line x1="85" y1="28" x2="150" y2="28" stroke="#dc2626" stroke-width="1.4"/>
            <line x1="150" y1="28" x2="195" y2="8" stroke="#dc2626" stroke-width="1.4"/>
            <line x1="108" y1="62" x2="150" y2="28" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="85" y1="28" x2="230" y2="88" stroke="#dc2626" stroke-width="1.4"/>
            <line x1="126" y1="62" x2="126" y2="47" stroke="#0f172a" stroke-width="1.6" stroke-dasharray="2,2"/><text x="122" y="74" font-size="8" fill="#0f172a">A&apos;</text>
            <text x="104" y="75" font-size="8" fill="#0f172a">F₁</text><text x="48" y="75" font-size="8" fill="#0f172a">2F₁</text><text x="148" y="75" font-size="8" fill="#0f172a">O</text><text x="188" y="75" font-size="8" fill="#0f172a">F₂</text>
          </svg>
        </div>
        <p><strong>36.</strong> (A) State the Right-Hand Thumb Rule for magnetic field direction. (B) Explain how magnetic field changes with distance from the conductor. <strong>[3]</strong></p>
        <p><strong>37.</strong> In the $15\\text{ V}$ battery circuit ($1\\,\\Omega+1\\,\\Omega$ series parallel to $2\\,\\Omega$ between $A$ and $B$, followed by $3\\,\\Omega \\parallel 3\\,\\Omega$ and $5\\,\\Omega$ in series): (A) Find total current supplied by battery. (B) Calculate potential difference $V_{AB}$. <strong>[3]</strong></p>
        <div class="my-2 flex justify-center">
          <svg viewBox="0 0 320 120" class="w-72 border border-slate-200 rounded bg-white p-2 boardmate-svg">
            <line x1="35" y1="35" x2="285" y2="35" stroke="#0f172a" stroke-width="2"/>
            <line x1="35" y1="35" x2="35" y2="95" stroke="#0f172a" stroke-width="2"/>
            <line x1="285" y1="35" x2="285" y2="95" stroke="#0f172a" stroke-width="2"/>
            <line x1="35" y1="95" x2="285" y2="95" stroke="#0f172a" stroke-width="2"/>
            <rect x="75" y="25" width="45" height="20" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/><text x="86" y="39" font-size="10" fill="#0f172a">2 Ω</text>
            <polyline points="55,35 97,10 140,35" fill="none" stroke="#0f172a" stroke-width="1.5"/><text x="72" y="15" font-size="9" fill="#0f172a">1Ω + 1Ω</text>
            <rect x="180" y="25" width="45" height="20" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/><text x="192" y="39" font-size="10" fill="#0f172a">3 Ω</text>
            <polyline points="170,35 202,65 235,35" fill="none" stroke="#0f172a" stroke-width="1.5"/><text x="194" y="75" font-size="9" fill="#0f172a">3 Ω</text>
            <rect x="18" y="55" width="34" height="18" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/><text x="26" y="68" font-size="9" fill="#0f172a">5 Ω</text>
            <rect x="135" y="88" width="50" height="14" fill="#ffffff"/>
            <text x="138" y="112" font-size="10" font-weight="bold" fill="#0f172a">V = 15 V</text>
          </svg>
        </div>
        <p><strong>38 [Case Study].</strong> Electromagnetic door-locking system uses a solenoid with a soft iron core controlling an iron plunger bolt:<br/>(A) Why is an iron core kept inside the solenoid? [1] &emsp; (B) How can we determine its magnetic poles? [1]<br/>(C) If current increases from $1\\text{ A}$ to $2\\text{ A}$, explain effect on unlocking <em>OR</em> (D) With fixed current, how can magnetic field inside solenoid be increased? [2] <strong>[4]</strong></p>
        <p><strong>39(A).</strong> (I) What is accommodation of the human eye? (II) What is the near point of a normal eye? (III) Which lens corrects myopia? (IV) Draw diagram showing how it helps see distant objects.<br/><em>OR</em> <strong>39(B).</strong> (I) What is dispersion of light? (II) Which colour deviates least in a prism? (III) Why does space appear dark to astronauts? (IV) Draw labelled diagram of prism dispersion. <strong>[5]</strong></p>
      </div>
    `,
    markingSchemeHtml: `
      <div class="boardmate-paper space-y-3 text-sm">
        <div class="paper-section-bar">Official Marking Scheme — Science (086)</div>
        <table>
          <thead><tr><th>Q.No.</th><th>CBSE Marking Value Points</th><th>Marks</th></tr></thead>
          <tbody>
            <tr><td><strong>1–9</strong></td><td><strong>1:</strong> (A); <strong>2:</strong> (C) R (VI: B); <strong>3:</strong> (A) Glucose &amp; salts; <strong>4:</strong> (C) No seeds/fruits; <strong>5:</strong> (C) Meeting &amp; fusion of gametes; <strong>6:</strong> (B) $17, 34$; <strong>7:</strong> (C) Secondary Consumer; <strong>8:</strong> (D) A false, R true; <strong>9:</strong> (D) A false, R true.</td><td>9</td></tr>
            <tr><td><strong>10–12</strong></td><td><strong>10:</strong> Bile emulsifies fats &amp; makes food alkaline [1]; Herbivores need longer intestine for cellulose vs meat [1]. <strong>11(A):</strong> Mid-brain &amp; hind-brain (involuntary: BP, salivation) <em>OR</em> (B) Electrochemical signals alter cell water causing swelling/shrinking. <strong>12:</strong> Uterine lining thickens &amp; rich blood supply; placenta develops.</td><td>6</td></tr>
            <tr><td><strong>13–14</strong></td><td><strong>13:</strong> Nerve impulse causes special muscle proteins to rearrange and shorten cells [3]. <strong>14:</strong> (A) $10,000\\text{ kJ}$; (B) No, energy lost leaves negligible usable energy; (C) Large fish (biomagnification) [3].</td><td>6</td></tr>
            <tr><td><strong>15–16</strong></td><td><strong>15:</strong> A: $100\\%\\, F_1$, $75\\%\\, F_2$ [1]; B: $3/16 = 18.75\\%$ tall white [1]; C: $0\\%$ intermediate (dominance) <em>OR</em> D: $0\\%\\, F_1, 6.25\\%$ ($1/16$) $F_2$ [2]. <strong>16(A):</strong> (I) Heart C (4-chambered) prevents mixing for high energy warm-blooded body; (II) Heart A (2-chambered) single gill circulation. <strong>OR (B):</strong> A depicts inhalation (ribs lift, diaphragm flattens, volume rises); Haemoglobin in RBCs transports $\\text{O}_2$.</td><td>9</td></tr>
            <tr><td><strong>17–24</strong></td><td><strong>17:</strong> (C); <strong>18:</strong> (B) I &amp; III; <strong>19:</strong> (A); <strong>20:</strong> (D) (i), (ii), (iv); <strong>21:</strong> (A); <strong>22:</strong> (C) nitrogen; <strong>23:</strong> (C); <strong>24:</strong> (B) Both true, R not explanation.</td><td>8</td></tr>
            <tr><td><strong>25–27</strong></td><td><strong>25:</strong> Small C atom forms strong C–C bonds &amp; extensive catenation; large Si forms weak Si–Si bonds [2]. <strong>26(A):</strong> Ethanol ($\\text{H}_3\\text{C}-\\text{CH}_2-\\text{OH}$) shared pairs dot structure [1]; Propanol ($\\text{C}_3\\text{H}_7\\text{OH}$) [1]; $\\text{C}_2\\text{H}_5\\text{OH} + \\text{CH}_3\\text{COOH} \\xrightarrow{\\text{conc. H}_2\\text{SO}_4} \\text{CH}_3\\text{COOC}_2\\text{H}_5 + \\text{H}_2\\text{O}$ [1] <em>OR</em> <strong>(B):</strong> A=Ethene, B=Ethane with equations. <strong>27:</strong> Ions in drink; soluble $\\text{Ca(HCO}_3)_2$; coastal humidity speeds rusting [3].</td><td>8</td></tr>
            <tr><td><strong>28–29</strong></td><td><strong>28:</strong> A: Silver; B: (ii) $20\\text{ s}$; C: Longer distance increases drop time <em>OR</em> D: Thicker rod invalidates comparison [4]. <strong>29(A):</strong> (I) Drishti correct; (II) $\\text{MgCl}_2+2\\text{AgNO}_3\\to 2\\text{AgCl}+\\text{Mg(NO}_3)_2$; $2\\text{Al}+3\\text{H}_2\\text{SO}_4\\to \\text{Al}_2(\\text{SO}_4)_3+3\\text{H}_2$ <em>OR</em> <strong>(B):</strong> (I) Both partially correct; (II)(i) Fe less reactive than Mg, (ii) $\\text{H}_2$ bubbles not brisk $\\text{CO}_2$ effervescence [5].</td><td>9</td></tr>
            <tr><td><strong>30–34</strong></td><td><strong>30:</strong> (B); <strong>31:</strong> (C) $4.0\\text{ A}$; <strong>32:</strong> (A). <strong>33:</strong> Snell&apos;s law ($\\sin i/\\sin r=\\text{const}$), $n_{21}=v_1/v_2$ [2]. <strong>34(A):</strong> $H=I^2Rt$, doubles when $R$ doubles <em>OR</em> (B) $R=\\rho L/A$, material-only intrinsic property [2].</td><td>7</td></tr>
            <tr><td><strong>35–37</strong></td><td><strong>35:</strong> Concave lens; $m=+1/3 \\implies v=-8\\text{ cm}$; $f=-12\\text{ cm}$ [3]. <strong>36:</strong> Right-hand thumb rule; $B \\propto I/r$ decreases with distance [3]. <strong>37:</strong> $R_{AB}=1\\,\\Omega, R_{3\\parallel 3}=1.5\\,\\Omega, R_{\\text{total}}=7.5\\,\\Omega \\implies I=2\\text{ A}, V_{AB}=2\\text{ V}$ [3].</td><td>9</td></tr>
            <tr><td><strong>38–39</strong></td><td><strong>38:</strong> (A) Iron core concentrates field; (B) Right-hand rule / repulsion; (C) Stronger $B$ unlocks bolt faster <em>OR</em> (D) More turns / shorter length / soft iron [4]. <strong>39(A):</strong> Eye focal adjustment; $25\\text{ cm}$; Concave lens moves image back onto retina <em>OR</em> <strong>(B):</strong> Splitting white light; Red deviates least; No atmosphere to scatter sunlight [5].</td><td>9</td></tr>
          </tbody>
        </table>
      </div>
    `,
  },
  {
    id: 'sqp-sst',
    subjectId: 'sst',
    subjectLabel: 'Social Science (087)',
    code: '087',
    session: '2026–27 Official CBSE SQP & MS',
    timeAllowed: '3 Hours',
    maxMarks: 80,
    sourceTitle: 'Official CBSE Class X Social Science (087) SQP & Marking Scheme (4-Section 20M Format)',
    sourceUrl: 'https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html',
    officialPaperPdfUrl: '/assets/aistudio/SocialScience-SQP_048679b1.pdf',
    officialMsPdfUrl: '/assets/aistudio/SocialScience-MS_d21f30a1.pdf',
    aiBenchmarkPdfUrl: '/assets/aistudio/SocialScience-New-SQP_444a08d2.pdf',
    aiBenchmarkTitle: 'Competency Practice Paper — Set 02 (Social Science)',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    blueprintSections: [
      { label: 'Section A · History (incl. Q9 Map 2M)', marks: 20, questions: 'Q1–Q9' },
      { label: 'Section B · Geography (incl. Q19 Map 3M)', marks: 20, questions: 'Q10–Q19' },
      { label: 'Section C · Political Science', marks: 20, questions: 'Q20–Q28' },
      { label: 'Section D · Economics', marks: 20, questions: 'Q29–Q38' },
    ],
    verificationStatus: 'Verified 2026-27 Official SQP & MS',
    paperHtml: `
      <div class="boardmate-paper space-y-4">
        <div class="paper-masthead">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Official CBSE Academic Session 2026–27 · Sample Question Paper</div>
          <h2 class="text-lg font-bold mt-1">SOCIAL SCIENCE (087) — CLASS X</h2>
          <div class="text-xs mt-1 font-medium text-slate-600 dark:text-slate-300">Time Allowed: 3 Hours &nbsp;|&nbsp; Maximum Marks: 80 &nbsp;|&nbsp; 38 Questions across 4 Equal 20-Mark Sections</div>
        </div>
        <div class="paper-instructions space-y-1">
          <strong>General Instructions:</strong> 38 compulsory questions across Section A (History 20M), Section B (Geography 20M), Section C (Pol. Science 20M), and Section D (Economics 20M). VSA: 2M (&le;40w), SA: 3M (&le;60w), LA: 5M (&le;120w), CBQ: 4M (&le;100w). Map Skills: Q9 (2M) &amp; Q19 (3M).
        </div>

        <div class="paper-section-bar">SECTION – A: HISTORY (Q1–Q9 · 20 Marks)</div>
        <p><strong>1.</strong> Most conservative regimes set up in 1815 introduced strict censorship laws. Primary purpose: (a) Regulate info about rulers &amp; policies, (b) Modernise army, (c) Restrict liberty/freedom in newspapers, (d) Prevent modernisation.<br/>(A) a and b &emsp; (B) a and c &emsp; (C) b and d &emsp; (D) c and d <strong>[1]</strong></p>
        <p><strong>2.</strong> Picture shows a mass nationalist procession from which movement? (A) Non-Cooperation &emsp; (B) Civil Disobedience &emsp; (C) Khilafat &emsp; (D) Quit India Movement.<br/><em>(VI alt: Who established &lsquo;Swaraj Party&rsquo;? (A) Patel &amp; Pal (B) Tilak &amp; Rai (C) Nehru &amp; Bose (D) C.R. Das &amp; Motilal Nehru)</em> <strong>[1]</strong></p>
        <p><strong>3.</strong> Statement I: Silk routes show thriving pre-modern commercial &amp; cultural ties. Statement II: Term indicates Chinese silk cargoes.<br/>(A) I true, II false &emsp; (B) I false, II true &emsp; (C) Both I &amp; II correct &emsp; (D) Both incorrect <strong>[1]</strong></p>
        <p><strong>4.</strong> Chronological order (earliest to latest): I. Print &amp; French Revolution, II. Martin Luther&apos;s writings, III. Menocchio reinterprets Bible, IV. Gutenberg&apos;s Printing Press.<br/>(A) III, II, I, IV &emsp; (B) I, II, III, IV &emsp; (C) IV, III, II, I &emsp; (D) IV, II, III, I <strong>[1]</strong></p>
        <p><strong>5.</strong> &lsquo;Most powerful weapon of the Spanish conqueror was not a conventional military weapon at all.&rsquo; Justify with two reasons. <strong>[2]</strong></p>
        <p><strong>6(A).</strong> &lsquo;Female figures became an allegory of the nation in 19th-century Europe.&rsquo; Elaborate with examples. <em>OR</em> <strong>6(B).</strong> Assess the role of the Greek War of Independence in shaping nationalist consciousness among educated Europeans. <strong>[3]</strong></p>
        <p><strong>7(A).</strong> Evaluate the economic consequences of the Non-Cooperation Movement for colonial rule in India. <em>OR</em> <strong>7(B).</strong> Analyse how Indian merchants and industrialists associated with the Civil Disobedience Movement. <strong>[5]</strong></p>
        <div class="paper-source-box">
          <strong>8 [CBQ · 4M] Print comes to India:</strong> Portuguese missionaries brought printing press to Goa (mid-16th c.); 50 books in Konkani/Kanara by 1674; Tamil (1579, Cochin) &amp; Malayalam (1713); Dutch 32 Tamil texts (1710). From 1780, James Augustus Hickey edited <em>Bengal Gazette</em>.<br/>
          8.1 Identify newspaper marking English press in India. [1] &emsp; 8.2 How did Hickey show independence? [1] &emsp; 8.3 How did early printing spread knowledge before English papers? [2]
        </div>
        <p><strong>9 [History Map · 2M].</strong> Identify on India map: (A) Violent massacre on 13th April, 1919; (B) Indigo peasants&apos; Satyagraha. <em>(VI alt: A. Civil Disobedience launch; B. Cotton mill workers&apos; Satyagraha)</em></p>

        <div class="paper-section-bar">SECTION – B: GEOGRAPHY (Q10–Q19 · 20 Marks)</div>
        <p><strong>10.</strong> Mineral deposit known but unusable due to lack of technology: (A) Renewable &emsp; (B) Developed &emsp; (C) Potential resource &emsp; (D) Reserve <strong>[1]</strong></p>
        <p><strong>11.</strong> Match Column I (1. Equitable distribution, 2. Sustainable existence, 3. Resource planning) with II (X. Long-term survival, Y. Prevents concentration, Z. Balances current use with future conservation):<br/>(A) 1-Y, 2-X, 3-Z &emsp; (B) 1-Z, 2-Y, 3-X &emsp; (C) 1-X, 2-Z, 3-Y &emsp; (D) 1-Y, 2-Z, 3-X <strong>[1]</strong></p>
        <p><strong>12.</strong> Correct about placer deposits: (a) valley floors/hill bases, (b) dissolve easily, (c) gold/platinum, (d) deposited by running water. (A) a,b,d (B) b,c,d (C) a,b,c (D) a,c,d <strong>[1]</strong></p>
        <p><strong>13.</strong> Mining region with best iron ore properties for high-quality steel: (A) Maharashtra–Goa (B) Odisha–Jharkhand (C) Durg–Bastar–Chandrapur (D) Ballari–Chitradurga <strong>[1]</strong></p>
        <p><strong>14.</strong> Why does India&apos;s weaving sector produce lower-quality fabric despite strong spinning? (A) Imported yarn (B) Limited high-quality yarn use due to decentralised weaving (C) Over-mechanisation (D) Skill decline <strong>[1]</strong></p>
        <p><strong>15 [A&amp;R].</strong> <strong>A:</strong> Bengaluru is a leading IT &amp; electronics centre. <strong>R:</strong> It is close to major ports, the primary factor for IT growth there. (C) A true, R false. <strong>[1]</strong></p>
        <p><strong>16.</strong> Suggest two traditional rainwater harvesting practices for a drought-prone district. <strong>[2]</strong></p>
        <p><strong>17(A).</strong> Highlight differences in growth conditions for tea and coffee. <em>OR</em> <strong>17(B).</strong> Should farmers with moderate rainfall, cool winters, and assured irrigation opt for rice or wheat? Justify. <strong>[5]</strong></p>
        <div class="paper-source-box">
          <strong>18 [CBQ · 4M] Communities in Forest Conservation:</strong> Villagers hugged trees in the Himalayan movement to protect forests from commercial exploitation.<br/>
          18.1 State one objective of community conservation. [1] &emsp; 18.2 How does people&apos;s participation help (2 examples)? [2] &emsp; 18.3 Name the Himalayan movement. [1]
        </div>
        <p><strong>19 [Geography Map · 3M].</strong> Locate &amp; label: I(a) Largest water project over Narmada River in Gujarat <em>OR</em> I(b) Dam in Sutluj-Beas basin [1]; II (any two): (i) Iron &amp; steel plant in Tamil Nadu, (ii) Cotton textile industry in Maharashtra capital, (iii) Meenambakkam International Airport [2].</p>

        <div class="paper-section-bar">SECTION – C: POLITICAL SCIENCE (Q20–Q28 · 20 Marks)</div>
        <p><strong>20 [A&amp;R].</strong> <strong>A:</strong> Power sharing appears in how parties, pressure groups &amp; movements influence power. <strong>R:</strong> It ensures power does not remain in one hand. <strong>[1]</strong></p>
        <p><strong>21.</strong> Prudential reason for power sharing: (A) Moral (B) Democratic ideal (C) Reduces chances of social unrest (D) Equal wealth <strong>[1]</strong></p>
        <p><strong>22.</strong> Same leaders hold power for decades despite elections; small group decides: (A) Federal (B) Lack of internal democracy (C) Dynastic succession (D) Unity <strong>[1]</strong></p>
        <p><strong>23.</strong> Cartoon (fat figure eating 50% vs tiny 2% world wealth share): (A) Poor (B) Developing (C) Most resources utilised by developed countries (D) Land owners. <em>(VI alt: Eliminated by democracies? (B) Political inequality)</em> <strong>[1]</strong></p>
        <p><strong>24.</strong> Explain how power was shared between central &amp; state governments in Belgium. <strong>[2]</strong></p>
        <p><strong>25.</strong> Why is democracy best for involving maximum citizens as stakeholders? <strong>[2]</strong></p>
        <p><strong>26.</strong> Elections are not all about caste and nothing else. Give three arguments. <strong>[3]</strong></p>
        <p><strong>27(A).</strong> Explain five provisions of the 1992 constitutional amendments strengthening India&apos;s third tier. <em>OR</em> <strong>27(B).</strong> What makes India a federal country? <strong>[5]</strong></p>
        <div class="paper-source-box">
          <strong>28 [CBQ · 4M] Need for Political Parties:</strong> 28.1 Why can&apos;t modern democracies exist without parties? [1] &emsp; 28.2 Highlight two functions of a political party. [2] &emsp; 28.3 Why did India adopt a Multi-Party System? [1]
        </div>

        <div class="paper-section-bar">SECTION – D: ECONOMICS (Q29–Q38 · 20 Marks)</div>
        <p><strong>29.</strong> Why do citizens hold different national development goals? (A) People in different conditions prioritise different needs (B) Don&apos;t understand (C) Single definition (D) Forced agreement <strong>[1]</strong></p>
        <p><strong>30.</strong> Interdependence table: Primary &rarr; [1] | Secondary &rarr; Garments: [2] | Tertiary &rarr; Banking/transport. Choose: (C) 1: Farming/mining, 2: Relies on raw materials from primary sector. <strong>[1]</strong></p>
        <p><strong>31.</strong> GDP ₹900 cr (Primary ₹300 cr, Tertiary ₹400 cr). Secondary contribution &amp; top sector: (A) ₹200 cr, tertiary sector <strong>[1]</strong></p>
        <p><strong>32.</strong> Money is a medium of exchange because: (B) People accept it in return for goods and services, making trade easier. <strong>[1]</strong></p>
        <p><strong>33.</strong> NOT included in <em>terms of credit</em>: (A) Interest rate (B) Repayment mode (C) Collateral (D) Inflation rate <strong>[1]</strong></p>
        <p><strong>34 [A&amp;R].</strong> <strong>A:</strong> MNCs integrate production &amp; markets. <strong>R:</strong> They set up production in one country and export globally. <strong>[1]</strong></p>
        <p><strong>35.</strong> Name why too many villagers work on farms without regular wages, and suggest two solutions. <strong>[3]</strong></p>
        <p><strong>36.</strong> Explain how SHGs help banks minimise risk when lending without collateral. <strong>[3]</strong></p>
        <p><strong>37.</strong> Evaluate how technology and liberalisation together accelerated globalisation. <strong>[3]</strong></p>
        <p><strong>38(A).</strong> Study Development Indicators below: Analyse state gaps, state two inferences, and recommend focus areas. <em>OR</em> <strong>38(B).</strong> Which state has better human development? Justify with two reasons &amp; explain importance of IMR, Literacy, and Net Attendance. <strong>[5]</strong></p>
        <table>
          <thead><tr><th>State</th><th>IMR (per 1,000 births, 2020)</th><th>Literacy Rate (%, 2017–18)</th><th>Net Attendance Ratio (Sec., %, 2017–18)</th></tr></thead>
          <tbody>
            <tr><td><strong>H</strong></td><td>28</td><td>82</td><td>73</td></tr>
            <tr><td><strong>K</strong></td><td>6</td><td>94</td><td>94</td></tr>
            <tr><td><strong>B</strong></td><td>27</td><td>62</td><td>69</td></tr>
          </tbody>
        </table>
      </div>
    `,
    markingSchemeHtml: `
      <div class="boardmate-paper space-y-3 text-sm">
        <div class="paper-section-bar">Official Marking Scheme — Social Science (087)</div>
        <table>
          <thead><tr><th>Q.No.</th><th>CBSE Value Points</th><th>Marks</th></tr></thead>
          <tbody>
            <tr><td><strong>1–4</strong></td><td><strong>1:</strong> (B) a &amp; c; <strong>2:</strong> (D) Quit India Movement (VI: C.R. Das &amp; Motilal Nehru); <strong>3:</strong> (C) Both correct; <strong>4:</strong> (D) IV-II-III-I.</td><td>4</td></tr>
            <tr><td><strong>5–7</strong></td><td><strong>5:</strong> Smallpox germs spread ahead of armies; Native Americans lacked immunity [2]. <strong>6(A):</strong> Personification of nation; Marianne (France: red cap, tricolour, cockade); Germania (oak leaves for heroism) <em>OR</em> <strong>(B):</strong> 1821 struggle, Lord Byron &amp; poets supported Greek cradle of civilisation, Treaty of Constantinople 1832 [3]. <strong>7(A):</strong> Imports halved (₹102 cr &rarr; ₹57 cr), shops picketed, Khadi rose <em>OR</em> <strong>(B):</strong> WWI profits, FICCI (1927), import protection, later feared militancy [5].</td><td>10</td></tr>
            <tr><td><strong>8–9</strong></td><td><strong>8:</strong> Bengal Gazette [1]; claimed independence from colonial control [1]; Konkani/Tamil/Malayalam religious texts reached locals early [2]. <strong>9:</strong> A — Amritsar; B — Champaran (VI: Dandi, Ahmedabad) [2].</td><td>6</td></tr>
            <tr><td><strong>10–15</strong></td><td><strong>10:</strong> (C) Potential; <strong>11:</strong> (A) 1-Y, 2-X, 3-Z; <strong>12:</strong> (D) a,c,d; <strong>13:</strong> (C) Durg–Bastar–Chandrapur; <strong>14:</strong> (B); <strong>15:</strong> (C) A true, R false.</td><td>6</td></tr>
            <tr><td><strong>16–19</strong></td><td><strong>16:</strong> Rooftop rainwater harvesting + Johads/Khadins [2]. <strong>17(A):</strong> Tea (year-round rain, frost-free, high labour) vs Coffee Arabica (moderate temp, drained slopes, W. Ghats) <em>OR</em> <strong>(B):</strong> Wheat (cool growth, 50–75 cm rain, bright winter sun) [5]. <strong>18:</strong> Sustainable community protection; Beej Bachao Andolan &amp; JFM; Chipko Movement [4]. <strong>19:</strong> I(a) Sardar Sarovar / I(b) Bhakra Nangal; II Salem Steel Plant, Mumbai Cotton/Port, Meenambakkam Chennai Airport [3].</td><td>14</td></tr>
            <tr><td><strong>20–23</strong></td><td><strong>20:</strong> (A); <strong>21:</strong> (C) Reduces social unrest; <strong>22:</strong> (B) Lack of internal democracy; <strong>23:</strong> (C) Developed countries utilise most resources (VI: B Political inequality).</td><td>4</td></tr>
            <tr><td><strong>24–28</strong></td><td><strong>24:</strong> Equal Dutch/French central ministers; state autonomy; separate Brussels govt [2]. <strong>25:</strong> Citizens are source of power; representation &amp; accountability [2]. <strong>26:</strong> No single-caste constituency; not all vote alike; sitting MPs lose [3]. <strong>27(A):</strong> 5-yr polls, SC/ST/OBC seats, 1/3rd women, SEC, revenue sharing <em>OR</em> <strong>(B):</strong> 3 lists, supremacy, rigidity, SC, dual govt, finance [5]. <strong>28:</strong> Independents can&apos;t promise national policy; Contest/Policy/Law/Govt functions; Multi-party fits India&apos;s diversity [4].</td><td>16</td></tr>
            <tr><td><strong>29–34</strong></td><td><strong>29:</strong> (A); <strong>30:</strong> (C); <strong>31:</strong> (A) ₹200 cr, tertiary; <strong>32:</strong> (B); <strong>33:</strong> (D) Inflation rate; <strong>34:</strong> (A).</td><td>6</td></tr>
            <tr><td><strong>35–38</strong></td><td><strong>35:</strong> Disguised unemployment; causes (surplus farm labour) + diversification, land consolidation, skill training [3]. <strong>36:</strong> Collective repayment guarantee, peer monitoring, savings discipline [3]. <strong>37:</strong> Fast transport/IT + fewer trade barriers integrate global markets [3]. <strong>38(A/B):</strong> Kerala leads (IMR 6, Lit 94%); literacy links to health; Haryana needs maternal/child care, Bihar needs literacy &amp; health access [5].</td><td>14</td></tr>
          </tbody>
        </table>
      </div>
    `,
  },
  {
    id: 'sqp-english',
    subjectId: 'english',
    subjectLabel: 'English Language & Literature (184)',
    code: '184',
    session: '2026–27 Official CBSE SQP & MS',
    timeAllowed: '3 Hours',
    maxMarks: 80,
    sourceTitle: 'Official CBSE Class X English (184) SQP & Marking Scheme',
    sourceUrl: 'https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html',
    officialPaperPdfUrl: '/assets/aistudio/EnglishL-SQP_211cdf7d.pdf',
    officialMsPdfUrl: '/assets/aistudio/EnglishL-MS_35c52518.pdf',
    aiBenchmarkPdfUrl: '/assets/aistudio/EnglishL-New-SQP_6137dde3.pdf',
    aiBenchmarkTitle: 'Competency Practice Paper — Set 02 (English L & L)',
    competencyBreakdown: '50% Competency · 20% MCQ · 30% Constructed',
    blueprintSections: [
      { label: 'Section A · Reading Skills (Discursive + Case)', marks: 20, questions: 'Q1–Q2' },
      { label: 'Section B · Grammar (10M) & Writing (10M)', marks: 20, questions: 'Q3–Q5' },
      { label: 'Section C · Literature Textbooks', marks: 40, questions: 'Q6–Q11' },
    ],
    verificationStatus: 'Verified 2026-27 Official SQP & MS',
    paperHtml: `
      <div class="boardmate-paper space-y-4">
        <div class="paper-masthead">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Official CBSE Academic Session 2026–27 · Sample Question Paper</div>
          <h2 class="text-lg font-bold mt-1">ENGLISH LANGUAGE &amp; LITERATURE — Code No. 184</h2>
          <div class="text-xs mt-1 font-medium text-slate-600 dark:text-slate-300">Time Allowed: 3 Hours &nbsp;|&nbsp; Maximum Marks: 80 &nbsp;|&nbsp; 11 Compulsory Questions</div>
        </div>
        <div class="paper-instructions">
          <strong>General Instructions:</strong> 11 compulsory questions across Section A (Reading 20M), Section B (Grammar &amp; Creative Writing 20M), and Section C (Literature Textbooks 40M). Adhere strictly to word limits.
        </div>

        <div class="paper-section-bar">SECTION A: READING SKILLS (20 Marks)</div>
        <p><strong>1. Discursive Passage (435 words) — Choosing Toys Wisely:</strong> <strong>[10]</strong></p>
        <div class="paper-source-box space-y-1.5">
          <p>(1) Rows upon rows of shiny plastic products dominate toy store shelves, yet choosing between conventional plastic toys and eco-friendly alternatives is far more meaningful than impulse buying.</p>
          <p>(2) Mass-produced plastic toys are cheap and eye-catching, yet often contain chemicals like BPA and lead — real risks affecting children who handle them daily.</p>
          <p>(3) Eco-friendly toys made of organic cotton, sustainable wood, and recycled materials are safe, engaging, and environmentally responsible.</p>
          <p>(4) Wooden building sets keep children engaged for hours with rich textures and tactile sensory challenges, demanding imagination that pre-programmed plastic gadgets cannot match.</p>
          <p>(5) Plastic toys break and end up in landfills; eco-friendly toys last for years as meaningful keepsakes passed along.</p>
          <p>(6) Ultimately, choosing between disposable trinkets and purposeful toys reflects our daily consumer values and the future we build.</p>
        </div>
        <p>I. What does &lsquo;rows upon rows of plastic products&rsquo; emphasise? [1] &emsp; II. &lsquo;These aren&apos;t just abstract risks&rsquo; refers to: (a) health hazards in mass-produced plastic toys ignored by consumers / (b) general safety worries. [1] &emsp; III. Example of recycled material: (A) Hand-spun clothes (B) Organic cotton (C) Plastic bottles processed into shoes (D) Treated wood. [1] &emsp; IV. What does comparing plastic vs eco-friendly toys reveal about consumer responsibility? [2] &emsp; V. True/False: Sensory richness of eco-friendly toys primarily enhances entertainment rather than cognitive development. [1] &emsp; VI. Analogy: <em>disposable trinkets : landfills ::</em> (a) eco-friendly toys : responsibility / (b) meaningful keepsakes : future generations. [1] &emsp; VII. Classify Facts (F) &amp; Opinions (O): (i) BPA &amp; lead used, (ii) affordable &amp; popular, (iii) survive longer, (iv) engage minds meaningfully, (v) mindful consumption. [1] &emsp; VIII. Author&apos;s purpose in asking rhetorical questions? [2]</p>

        <p><strong>2. Case-Based Factual Passage (253 words) — Rise of Audiobooks:</strong> <strong>[10]</strong></p>
        <div class="paper-source-box space-y-1.5">
          <p>(1) A 2023 report shows &lsquo;audio routines&rsquo; offer a hands-free, eyes-free experience; India&apos;s audiobook market is expanding rapidly with smartphone adoption and on-the-go consumption.</p>
          <p>(2) 50% listen 1–4 hrs/week and 33% 5–10 hrs/week; top scenarios: commute (63%), chores (54%), relaxing/sleep (44%). 56% prefer fiction over non-fiction.</p>
          <p>(3) 67% read more with audiobooks integrated into busy schedules.</p>
          <p>(4) Audiobooks offer a user-friendly format aiding people with physical/neurological or attention-span challenges.</p>
        </div>
        <p>I. &lsquo;Mainstay&rsquo; suggests audiobooks have ____ (overpowered / become a support in) people&apos;s lives. [1] &emsp; II. What does smartphone adoption + audiobooks show about consumer preference? [1] &emsp; III. A&amp;R: Travelling is most preferred (A); Listeners struggle with short attention spans during travel (R). [1] &emsp; IV. Mentioned in para 2 EXCEPT: (C) ~30% listen under 1 hr/week. [1] &emsp; V. Compare fiction (56%) vs non-fiction preference. [2] &emsp; VI. Works well for busy lifestyles because ____. [1] &emsp; VII. Phrase for easy &amp; comfortable format (para 4). [1] &emsp; VIII. Advantage for student with reading difficulties? [1] &emsp; IX. Why &lsquo;Rise of Audiobooks: Transforming Reading&rsquo; fits as title? [1]</p>

        <div class="paper-section-bar">SECTION B: WRITING SKILLS &amp; GRAMMAR (20 Marks)</div>
        <p><strong>3. GRAMMAR (Attempt ANY TEN of twelve tasks):</strong> <strong>[10 × 1 = 10]</strong><br/>
        (I) Your scholarship application ___ last week: (A) has been reviewed (B) was reviewed (C) has been reviewing (D) will be reviewed.<br/>
        (II) Report Doctor: &ldquo;You should reduce your sugar intake and exercise regularly.&rdquo;<br/>
        (III) Please note that ___ applicants are required to resubmit: (A) these (B) those (C) this (D) that.<br/>
        (IV) Report Isha: &ldquo;I was absent yesterday because I had to visit the dentist for my regular check-up.&rdquo;<br/>
        (V) Error/Correction: &ldquo;Neither the software developers nor the project manager were aware of the compatibility issues.&rdquo;<br/>
        (VI) All students ___ wear identification badges: (A) might (B) could (C) must (D) may.<br/>
        (VII) Error/Correction MCQ: &ldquo;What among these books have you read before?&rdquo; (A. What–Which | B. among–between | C. these–this | D. have–has).<br/>
        (VIII) Report Juhi: &ldquo;Are you prepared for the mathematics test next week?&rdquo;<br/>
        (IX) There was ___ food left: (A) few (B) least (C) any (D) little.<br/>
        (X) Error/Correction: &ldquo;Each of the participants in the Science Fair have been given a set of guidelines...&rdquo;<br/>
        (XI) If you practice regularly, you ___ (might/must) win next month.<br/>
        (XII) This hill station ___ (lose) its natural beauty since the last time I saw it.</p>

        <p><strong>4. FORMAL LETTER (120 words · Attempt ANY ONE):</strong> <strong>[5]</strong><br/>
        (A) Maya Nair (Green View Colony, Guwahati) to Secretary, RWA highlighting the need for establishing a neighbourhood community centre.<br/>
        <em>OR</em> (B) Nandan Banerjee to Editor raising concern over open burning of hospital and domestic waste, health impact, and scientific disposal.</p>

        <p><strong>5. ANALYTICAL PARAGRAPH (100–120 words · Attempt ANY ONE):</strong> <strong>[5]</strong><br/>
        (A) Student study desk organiser: multi-compartment slots, eco-friendly bamboo wood, adjustable shelves, compact design, anti-slip base, natural/oak finish, 5-yr guarantee.<br/>
        <em>OR</em> (B) Vikram (Class X) offered Debate Club Presidency (5–7 hrs/week). Evaluate using the SWOT matrix:</p>
        <table>
          <thead><tr><th>Strengths</th><th>Weaknesses</th><th>Opportunities</th><th>Threats</th></tr></thead>
          <tbody>
            <tr><td>Public speaking &amp; leadership; peer network; debate mentors</td><td>5–7 hrs/wk away from studies; managing conflicts; less time for other activities</td><td>State/national awards; inter-club events; strong university portfolio</td><td>Burnout risk; board exam clash &amp; score drop; member criticism</td></tr>
          </tbody>
        </table>

        <div class="paper-section-bar">SECTION C: LITERATURE TEXTBOOK (40 Marks)</div>
        <p><strong>6. Prose Extract (Attempt ANY ONE):</strong> <strong>[5]</strong><br/>
        (A) <em>The Proposal</em> — Natalya asks why Lomov is in evening dress; Lomov [excited] says he wants to hear her out [aside: It&apos;s awfully cold!], formally reciting family respect. (I) Natalya&apos;s attitude; (II) Ellipses (...) show; (III) Formal justification reason; (IV) Effect of stage directions [excited], [aside].<br/>
        <em>OR</em> (B) <em>Bholi</em> — &ldquo;Bh-Bh-Bho-Bholi&rdquo; encouraged by teacher (&ldquo;Put the fear out of your heart&rdquo;). (I) Physical symptoms show; (II) Internal monologue question aim; (III) Psychological obstacle elaboration; (IV) Mixed feelings (hope and hesitation / disobedience and doubt).</p>
        <p><strong>7. Poetry Extract (Attempt ANY ONE):</strong> <strong>[5]</strong><br/>
        (A) <em>Amanda!</em> — chocolate, acne, &ldquo;Will you please look at me...&rdquo;. (I) Speaker&apos;s concern; (II) Dynamic between speaker &amp; Amanda; (III) &lsquo;Will you please&rsquo; suggests; (IV) Repetition of name &amp; exclamation marks.<br/>
        <em>OR</em> (B) <em>The Trees</em> — glass breaking, trees stumbling forward, moon broken like a mirror. (I) &lsquo;Listen&rsquo; creates; (II) &lsquo;stumbling forward&rsquo;; (III) &lsquo;breaking&rsquo; as part of change; (IV) Progression of sensory imagery.</p>
        <p><strong>8. Short Answers — Any FOUR of five (40–50 words):</strong> <strong>[4 × 3 = 12]</strong><br/>
        (I) &lsquo;Cat metaphor&rsquo; in <em>Fog</em>; (II) Humour &amp; critique of attitudes in <em>Mijbil the Otter</em>; (III) Hailstorm as turning point in <em>A Letter to God</em>; (IV) Relevance of <em>Custard the Dragon</em> today; (V) Why tea legends are included in <em>Tea from Assam</em>.</p>
        <p><strong>9. Supplementary Short Answers — Any TWO of three (40–50 words):</strong> <strong>[2 × 3 = 6]</strong><br/>
        (I) Hari&apos;s initial vs final honest smile (<em>The Thief&apos;s Story</em>); (II) Irony exposing vanity in <em>The Necklace</em>; (III) Horace removing his gloves (<em>A Question of Trust</em>).</p>
        <p><strong>10. Long Answer — Any ONE (100–120 words):</strong> <strong>[6]</strong><br/>
        (A) Compare catalysts driving transformation in Valli (<em>Madam Rides the Bus</em>) and the young seagull (<em>His First Flight</em>). <em>OR</em> (B) How momentary events teach lasting lessons in <em>The Ball Poem</em> and <em>Dust of Snow</em>.</p>
        <p><strong>11. Supplementary Long Answer — Any ONE (100–120 words):</strong> <strong>[6]</strong><br/>
        (A) What does Ausable&apos;s fictional balcony symbolise in <em>The Midnight Visitor</em>? <em>OR</em> (B) Evaluate how Think-Tank&apos;s arrogance and absurd mistakes impact his leadership in <em>The Book that Saved the Earth</em>.</p>
      </div>
    `,
    markingSchemeHtml: `
      <div class="boardmate-paper space-y-3 text-sm">
        <div class="paper-section-bar">Official Marking Scheme — English L &amp; L (184)</div>
        <table>
          <thead><tr><th>Q.No.</th><th>CBSE Value Points &amp; Rubric</th><th>Marks</th></tr></thead>
          <tbody>
            <tr><td><strong>Q1 (Discursive)</strong></td><td>I. Overwhelming abundance of plastic toys; II. (a); III. C (bottles to shoes); IV. Consumers must prioritise health (BPA/lead) &amp; sustainability over price; V. False; VI. (b) meaningful keepsakes : future generations; VII. D [(i)F (ii)O (iii)F (iv)O (v)O]; VIII. Rhetorical questions provoke self-reflection and persuasion.</td><td>10</td></tr>
            <tr><td><strong>Q2 (Case-Based)</strong></td><td>I. become a support in people&apos;s lives; II. Preference for mobile digital on-the-go content; III. C (A true, R false); IV. C; V. 56% fiction shows narrative storytelling works better in audio; VI. eliminates need for dedicated reading time; VII. user-friendly format; VIII. removes text-decoding barriers; IX. covers popularity, 67% shift &amp; benefits.</td><td>10</td></tr>
            <tr><td><strong>Q3 (Grammar)</strong></td><td>I. B (was reviewed); II. The doctor advised/recommended the patient to reduce his/her/their sugar intake and exercise regularly; III. B (those); IV. she had been absent the previous day because she had had to visit the dentist for her regular check-up; V. Error: were | Correction: was; VI. C (must); VII. A (What–which); VIII. if she was prepared for the mathematics test the following week; IX. D (little); X. Error: have | Correction: has; XI. might; XII. has lost. (Max 10M)</td><td>10</td></tr>
            <tr><td><strong>Q4 (Letter)</strong></td><td>Format (1) · Content (2) · Organisation (1) · Accuracy (1). A: lack of community space, bonding, safety for children/elderly, RWA appeal. B: toxic fumes, asthma/infections, segregation bins, civic &amp; RWA action.</td><td>5</td></tr>
            <tr><td><strong>Q5 (Analytical)</strong></td><td>Content (2) · Organisation (2) · Accuracy (1). <em>No title/heading.</em> A: weigh sustainability, compartments, anti-slip safety, 5-yr value. B: balance leadership/awards vs 5–7 hr board clash; advise accepting only with strict time management.</td><td>5</td></tr>
            <tr><td><strong>Q6–Q7 (Extracts)</strong></td><td><strong>6(A):</strong> I.(a), II.C, III.anxious to propose formally, IV.[excited] &amp; [aside] expose inner anxiety/irony. <strong>OR 6(B):</strong> I.scared/anxious, II.C, III.compassion removes psychological stammer, IV.hope and hesitation. <strong>7(A):</strong> I.physical appearance, II.B, III.request, IV.repetition &amp; &ldquo;!&rdquo; create nagging tension. <strong>OR 7(B):</strong> I.urgency, II.C, III.fundamental/inevitable, IV.sound &rarr; struggle &rarr; moonlight immerses reader.</td><td>10</td></tr>
            <tr><td><strong>Q8–Q9 (Short)</strong></td><td>Content (2) · Expression (1) · Accuracy. Cite silent feline fog, Londoners&apos; guesses on Mijbil, storm testing Lencho, Custard&apos;s courage vs outward brag, cultural tea legends; Hari&apos;s genuine final smile, Matilda&apos;s fake necklace irony, Horace dropping guard.</td><td>18</td></tr>
            <tr><td><strong>Q10–Q11 (Long)</strong></td><td>Content (3) · Expression (2) · Accuracy (1). <strong>10:</strong> Instinctive starvation dive (Seagull) vs curious aspiration (Valli); sudden brief losses/joys trigger lasting maturity (<em>Ball Poem / Dust of Snow</em>). <strong>11:</strong> Fictional balcony proves narrative control over physical force (<em>Midnight Visitor</em>); Think-Tank&apos;s unchecked arrogance turns blunders into panic (<em>Mars</em>).</td><td>12</td></tr>
          </tbody>
        </table>
      </div>
    `,
  },
  {
    id: 'sqp-hindi-a',
    subjectId: 'hindi-a',
    subjectLabel: 'Hindi Course A (002)',
    code: '002',
    session: '2026–27 Official CBSE SQP & MS',
    timeAllowed: '3 Hours',
    maxMarks: 80,
    sourceTitle: 'Official CBSE Class X Hindi Course A (002) SQP & Marking Scheme (खंड क–घ)',
    sourceUrl: 'https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html',
    officialPaperPdfUrl: '/assets/aistudio/HindiCourseA-SQP_9a093d5f.pdf',
    officialMsPdfUrl: '/assets/aistudio/HindiCourseA-MS_86145aa2.pdf',
    aiBenchmarkPdfUrl: '/assets/aistudio/HindiCourseA-New-SQP_b5008715.pdf',
    aiBenchmarkTitle: 'दक्षता-आधारित अभ्यास प्रश्न-पत्र — सेट 02 (हिंदी पाठ्यक्रम अ)',
    competencyBreakdown: '50% दक्षता-आधारित · 20% बहुविकल्पीय · 30% वर्णनात्मक',
    blueprintSections: [
      { label: 'खंड क · अपठित बोध', marks: 14, questions: 'प्र. 1–2' },
      { label: 'खंड ख · व्यावहारिक व्याकरण', marks: 16, questions: 'प्र. 3–6' },
      { label: 'खंड ग · क्षितिज व कृतिका', marks: 30, questions: 'प्र. 7–11' },
      { label: 'खंड घ · रचनात्मक लेखन', marks: 20, questions: 'प्र. 12–15' },
    ],
    verificationStatus: 'Verified 2026-27 Official SQP & MS',
    paperHtml: `
      <div class="boardmate-paper space-y-4">
        <div class="paper-masthead">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">केंद्रीय माध्यमिक शिक्षा बोर्ड · शैक्षणिक सत्र 2026–27 · प्रतिदर्श प्रश्न पत्र</div>
          <h2 class="text-lg font-bold mt-1">हिंदी (पाठ्यक्रम – अ) | विषय कोड: 002 (कक्षा दसवीं)</h2>
          <div class="text-xs mt-1 font-medium text-slate-600 dark:text-slate-300">निर्धारित समय : 3 घंटे &nbsp;|&nbsp; अधिकतम अंक : 80 &nbsp;|&nbsp; कुल प्रश्न : 15</div>
        </div>
        <div class="paper-instructions space-y-1">
          <strong>सामान्य निर्देश :</strong> इस प्रश्न-पत्र में कुल 15 प्रश्न चार खंडों में हैं — खंड क (अपठित बोध 14 अंक), खंड ख (व्याकरण 16 अंक), खंड ग (क्षितिज व कृतिका 30 अंक), खंड घ (रचनात्मक लेखन 20 अंक)। सभी प्रश्न अनिवार्य हैं; आंतरिक विकल्पों व शब्द-सीमा का पालन करें।
        </div>

        <div class="paper-section-bar">खंड – क (अपठित बोध — 14 अंक)</div>
        <p><strong>प्रश्न 1. अपठित गद्यांश :</strong> <strong>[7]</strong></p>
        <div class="paper-source-box">
          &ldquo;एक छोटा कदम एक इंसान के लिए, लेकिन एक बड़ी छलाँग मानवता के लिए&rdquo; — यह शब्द नील आर्मस्ट्रांग ने चंद्रमा पर कहे थे। 27 जून 2025 को ग्रुप कैप्टन शुभांशु शुक्ला ने फाल्कन 9 रॉकेट से जाकर अंतर्राष्ट्रीय अंतरिक्ष स्टेशन (आईएसएस) पर 18 दिन बिताए और माइक्रोग्रैविटी में 20 से अधिक प्रयोग किए। 1969 में इसरो की स्थापना और 1984 में राकेश शर्मा की अंतरिक्ष यात्रा के बाद यह भारत को &lsquo;मानव अंतरिक्ष युग&rsquo; में ले जाने वाला ऐतिहासिक अध्याय है जिसने युवाओं में &lsquo;मैं भी कर सकता हूँ&rsquo; की भावना जगाई।
        </div>
        <p>(I) गद्यांश में किस विषय पर चर्चा है? (A) नील आर्मस्ट्रांग (B) भारत के स्वर्णिम अंतरिक्ष अध्याय पर (C) अंतरिक्ष के रहस्यों पर (D) शुभांशु और टीम पर [1]<br/>
        (II) कथन: &ldquo;एक छोटा कदम...&rdquo; | कारण: यह कदम विज्ञान, प्रौद्योगिकी और मानव अन्वेषण में प्रगति का प्रतीक है। (C) दोनों सही व कारण सही व्याख्या [1]<br/>
        (III) 27 जून 2025 का क्षण भारत के लिए महत्त्वपूर्ण क्यों? (i) आर्थिक आत्मनिर्भरता (ii) युवाओं की प्रेरणा (iii) अंतरिक्ष विज्ञान उपलब्धि (iv) अंतर्राष्ट्रीय वैज्ञानिक पहचान — (D) (ii), (iii) और (iv) सही [1]<br/>
        (IV) &lsquo;भारत अब मानव अंतरिक्ष युग में प्रवेश कर चुका है&rsquo; — गद्यांश के आधार पर पुष्टि कीजिए। [2]<br/>
        (V) बच्चों और युवाओं के मन में &lsquo;मैं भी कर सकता हूँ&rsquo; की भावना कैसे जागृत हुई? [2]</p>

        <p><strong>प्रश्न 2. अपठित काव्यांश (केदारनाथ अग्रवाल):</strong> <strong>[7]</strong></p>
        <div class="paper-source-box italic">
          ज़िंदगी को वह गढ़ेंगे जो शिलाएँ तोड़ते हैं, जो भगीरथ नीर की निर्भय शिराएँ मोड़ते हैं, यज्ञ को इस शक्ति-श्रम के श्रेष्ठतम मैं मानता हूँ !!<br/>
          ज़िंदगी को वे गढ़ेंगे जो खदानें खोदते हैं, लौह के सोए असुर को कर्म-रथ में जोतते हैं... जो प्रभंजन हाँकते हैं... जो प्रलय को रोकते हैं...<br/>
          मैं नया इंसान हूँ इस यज्ञ में सहयोग दूँगा | खूबसूरत ज़िंदगी की नौजवानी भोग लूँगा।
        </div>
        <p>(I) कविता का मुख्य भाव है: (A) शूरवीर (B) नौजवान (C) किसान-मज़दूर (D) मेहनती और दृढ़-निश्चयी लोगों का गुणगान [1]<br/>
        (II) &lsquo;मैं नए विचारों से प्रेरित... श्रम और मानवता से सहयोग दूँगा&rsquo; किस पंक्ति में व्यक्त? (B) मैं नया इंसान हूँ इस यज्ञ में सहयोग दूँगा [1]<br/>
        (III) कथन-कारण: कठिनाइयाँ तोड़ने वाले ही समाज गढ़ते हैं; महापुरुषों ने मेहनत से समाज रचा — (C) दोनों सही व सही व्याख्या [1]<br/>
        (IV) मानव जीवन का श्रेष्ठतम यज्ञ कवि ने किसे माना है और क्यों? [2]<br/>
        (V) यह कविता साहस और संघर्ष का प्रतीक कैसे है? उदाहरण सहित स्पष्ट कीजिए। [2]</p>

        <div class="paper-section-bar">खंड – ख (व्यावहारिक व्याकरण — 16 अंक)</div>
        <p><strong>प्रश्न 3. रचना के आधार पर वाक्य भेद (किन्हीं 4 के उत्तर):</strong> <strong>[4]</strong><br/>
        (I) चैत आया और टेसू के फूल दहकने लगे। (सरल वाक्य) &emsp; (II) उसके पास घड़ी तो थी, किन्तु ठीक नहीं थी। (मिश्र वाक्य)<br/>
        (III) जब बाबू जी रामायण का पाठ करते तब हम उनकी बगल में बैठे रहते। (संयुक्त वाक्य)<br/>
        (IV) घर में पतोहू रो रही है, जिसे गाँव की स्त्रियाँ चुप कराने की कोशिश कर रही हैं। (वाक्य का भेद)<br/>
        (V) <u>जब बाबू जी हमारी ओर देखते</u>, तब हम मुस्कराकर आइना नीचे रख देते। (रेखांकित उपवाक्य का भेद)</p>
        <p><strong>प्रश्न 4. वाच्य (किन्हीं 4 के उत्तर):</strong> <strong>[4]</strong><br/>
        (I) लेखिका के पिताजी रसोई को भटियारखाना कहते थे। (कर्मवाच्य) &emsp; (II) बालगोबिन भगत द्वारा पतोहू को मायके भेज दिया गया। (कर्तृवाच्य)<br/>
        (III) चोट लगने के कारण वह चल नहीं पाया। (भाववाच्य) &emsp; (IV) बच्चों द्वारा नेताजी को चश्मा पहनाया गया। (वाच्य भेद) &emsp; (V) आराम से सेकंड क्लास में जाने के लिए दाम अधिक लगते हैं। (वाच्य भेद)</p>
        <p><strong>प्रश्न 5. पद परिचय (किन्हीं 4 रेखांकित पदों का):</strong> <strong>[4]</strong><br/>
        (I) आज भी भारत में अनेक <u>अभिमन्यु</u> हैं। &emsp; (II) <u>यह</u> पुस्तक मेरी बड़ी बहन ने लिखी है। &emsp; (III) उनके बेटे और पतोहू को तो मैंने <u>देखा था</u>। &emsp; (IV) वर्षा के बाद <u>धीरे-धीरे</u> हरियाली बढ़ने लगी। &emsp; (V) <u>वाह!</u> भारत ने महिला क्रिकेट विश्व कप जीत लिया।</p>
        <p><strong>प्रश्न 6. अलंकार (किन्हीं 4 के उत्तर):</strong> <strong>[4]</strong><br/>
        (I) खड़-खड़ करताल बजा, <u>नाच रही बेसुध हवा</u>। &emsp; (II) सुख <u>स्वर्ग-सा जहाँ</u> है, वह देश कौन-सा है? &emsp; (III) <u>भूप सहस दस एकहिं बारा। लगे उठावन टरत न टारा॥</u> &emsp; (IV) रूपक अलंकार का एक काव्य उदाहरण लिखिए। &emsp; (V) उत्प्रेक्षा अलंकार का एक काव्य उदाहरण लिखिए।</p>

        <div class="paper-section-bar">खंड – ग (क्षितिज एवं कृतिका — 30 अंक)</div>
        <p><strong>प्रश्न 7. पठित गद्यांश (<em>संस्कृति</em>):</strong> एक संस्कृत व्यक्ति किसी नयी चीज़ की खोज करता है, पर उसकी संतान जिसे वह अनायास प्राप्त हुई, सभ्य तो हो सकती है, संस्कृत नहीं — जैसे न्यूटन बनाम आधुनिक भौतिक विज्ञान विद्यार्थी। <strong>[5]</strong><br/>
        (I) संतान को संज्ञा: (B) सभ्य मानव [1] &emsp; (II) संस्कृत व्यक्ति: (D) जो किसी नयी चीज़ की खोज करता हो [1] &emsp; (III) कथन-कारण: (C) दोनों सही व व्याख्या [1] &emsp; (IV) सही कथन: (D) (i) और (iii) [1] &emsp; (V) गुण: (A) (i) और (iv) [1]</p>
        <p><strong>प्रश्न 8. गद्य पाठों के आधार पर किन्हीं तीन प्रश्नों के उत्तर (25–30 शब्द):</strong> <strong>[3 × 2 = 6]</strong><br/>
        (I) &lsquo;बुढ़ापा आ गया था, किंतु टेक वही जवानीवाली&rsquo; (<em>बालगोबिन भगत</em>); (II) मन्नू भंडारी के जीवन में &lsquo;शीला अग्रवाल&rsquo; की भूमिका; (III) बिस्मिल्ला खाँ सच्चे अर्थों में भारत रत्न कैसे थे; (IV) यदि लेखक खीरा खा लेते तो क्या नवाब साहब भी खाते (<em>लखनवी अंदाज़</em>)?</p>
        <p><strong>प्रश्न 9. पठित काव्यांश (<em>अट नहीं रही है</em>):</strong> &ldquo;अट नहीं रही है आभा फागुन की तन सट नहीं रही है... आँख हटाता हूँ तो हट नहीं रही है... पाट-पाट शोभा-श्री पट नहीं रही है।&rdquo; <strong>[5]</strong><br/>
        (I) किस ऋतु का वर्णन: (C) फागुन वसंत ऋतु [1] &emsp; (II) परिवर्तन: (D) (i), (ii), (iii) [1] &emsp; (III) कथन-कारण: (C) [1] &emsp; (IV) कवि का प्रेम: (B) प्रकृति प्रेम [1] &emsp; (V) आँख न हटा पाना: (A) प्राकृतिक सौंदर्य की ओर से [1]</p>
        <p><strong>प्रश्न 10. कविताओं से किन्हीं तीन के उत्तर (25–30 शब्द):</strong> <strong>[3 × 2 = 6]</strong><br/>
        (I) &lsquo;सूरदास अब धीर धरहिं क्यौं?&rsquo; में गोपियों की व्यथा; (II) <em>आत्मकथ्य</em> में दूसरों की सुनकर मौन रहना क्यों श्रेयस्कर; (III) <em>यह दंतुरित मुसकान</em> में संवादहीन पर गहन संबंध; (IV) &lsquo;फिर से गाया जा सकता है गाया जा चुका राग&rsquo; (<em>संगतकार</em>)।</p>
        <p><strong>प्रश्न 11. पूरक पुस्तक &lsquo;कृतिका&rsquo; से किन्हीं दो के उत्तर (50–60 शब्द):</strong> <strong>[2 × 4 = 8]</strong><br/>
        (I) <em>माता का अँचल</em> में &lsquo;खेती के खेल&rsquo; से ग्रामीण सामाजिक-आर्थिक वास्तविकताएँ; (II) <em>साना-साना हाथ जोड़ि</em> में सीमा पर सैनिकों के जीवन पर लेखिका की टिप्पणी; (III) <em>मैं क्यों लिखता हूँ</em> में भीतरी विवशता व &lsquo;हिरोशिमा&rsquo; की चर्चा।</p>

        <div class="paper-section-bar">खंड – घ (रचनात्मक लेखन — 20 अंक)</div>
        <p><strong>प्रश्न 12. अनुच्छेद लेखन (120 शब्द · कोई एक):</strong> (i) प्रगति पथ पर अग्रसर भारत &emsp; (ii) भारतीय रसोई में बसता है सेहत का खजाना &emsp; (iii) पाश्चात्य सभ्यता की गिरफ्त में आती युवा पीढ़ी। <strong>[6]</strong></p>
        <p><strong>प्रश्न 13. पत्र लेखन (100 शब्द):</strong> (A) रेवा/रवि — संपादक को समाचार-पत्रों में विज्ञापनों की भरमार कम करने हेतु पत्र <em>अथवा</em> (B) छोटे भाई को उग्र स्वभाव छोड़ मधुर वाणी अपनाने की सीख देते हुए पत्र। <strong>[5]</strong></p>
        <p><strong>प्रश्न 14. (80 शब्द):</strong> (A) आभा/अभय — &lsquo;सामग्री लेखक (कंटेंट राइटर)&rsquo; पद हेतु स्ववृत्त (बायाडाटा) <em>अथवा</em> (B) कॉलोनी की नई सड़कें बनवाने हेतु नगर-पालिका अध्यक्ष को धन्यवाद ई-मेल। <strong>[5]</strong></p>
        <div class="hindi-box-format">
          <strong>प्रश्न 15 (40 शब्द) [4]:</strong> (A) ऑनलाइन धोखाधड़ी और साइबर क्राइम से सतर्कता हेतु पुलिस विभाग का आकर्षक <strong>विज्ञापन</strong> <em>अथवा</em> (B) प्राचार्य की ओर से आगामी बोर्ड परीक्षा के परीक्षार्थियों को <strong>शुभकामना-संदेश</strong>।
        </div>
      </div>
    `,
    markingSchemeHtml: `
      <div class="boardmate-paper space-y-3 text-sm">
        <div class="paper-section-bar">आधिकारिक अंक योजना — हिंदी (पाठ्यक्रम-अ, 002)</div>
        <table>
          <thead><tr><th>प्रश्न</th><th>अपेक्षित उत्तर संकेत एवं अंक विभाजन</th><th>अंक</th></tr></thead>
          <tbody>
            <tr><td><strong>1 (गद्यांश)</strong></td><td>(I) B; (II) C; (III) D; (IV) 1969 इसरो, 1984 राकेश शर्मा, 2025 शुभांशु का आईएसएस मिशन &lsquo;मानव अंतरिक्ष युग&rsquo; की शुरुआत [2]; (V) अभूतपूर्व सफलता से युवाओं को बड़े सपने देखने की प्रेरणा [2]।</td><td>7</td></tr>
            <tr><td><strong>2 (काव्यांश)</strong></td><td>(I) D; (II) B; (III) C; (IV) परिश्रम मानव जीवन का श्रेष्ठतम यज्ञ व सफलता का मूल [2]; (V) &ldquo;भगीरथ नीर की शिराएँ मोड़ते&rdquo;, &ldquo;लौह के असुर को कर्म-रथ में जोतते&rdquo; — संघर्ष के प्रतीक [2]।</td><td>7</td></tr>
            <tr><td><strong>3 (वाक्य भेद)</strong></td><td>(I) चैत आते ही टेसू के फूल दहकने लगे। (II) जो घड़ी उसके पास थी, वह ठीक नहीं थी। (III) बाबू जी रामायण का पाठ करते और हम उनकी बगल में बैठे रहते। (IV) मिश्र वाक्य; (V) क्रियाविशेषण उपवाक्य। (कोई 4)</td><td>4</td></tr>
            <tr><td><strong>4 (वाच्य)</strong></td><td>(I) लेखिका के पिताजी द्वारा रसोई को भटियारखाना कहा जाता था। (II) बालगोबिन भगत ने पतोहू को मायके भेज दिया। (III) चोट लगने के कारण उससे चला नहीं जा सका। (IV) कर्मवाच्य; (V) कर्तृवाच्य। (कोई 4)</td><td>4</td></tr>
            <tr><td><strong>5 (पद परिचय)</strong></td><td>(I) <strong>अभिमन्यु:</strong> जातिवाचक संज्ञा, पुल्लिंग, एकवचन, कर्ता; (II) <strong>यह:</strong> सार्वनामिक विशेषण, विशेष्य &lsquo;पुस्तक&rsquo;, स्त्रीलिंग; (III) <strong>देखा था:</strong> सकर्मक क्रिया, भूतकाल, कर्तृवाच्य; (IV) <strong>धीरे-धीरे:</strong> रीतिवाचक क्रियाविशेषण; (V) <strong>वाह:</strong> विस्मयादिबोधक अव्यय, प्रसन्नता सूचक।</td><td>4</td></tr>
            <tr><td><strong>6 (अलंकार)</strong></td><td>(I) मानवीकरण; (II) उपमा; (III) अतिशयोक्ति; (IV) रूपक का उपयुक्त उदाहरण; (V) उत्प्रेक्षा का उपयुक्त उदाहरण। (कोई 4)</td><td>4</td></tr>
            <tr><td><strong>7–8 (गद्य)</strong></td><td><strong>7:</strong> (I) B, (II) D, (III) C, (IV) D, (V) A [5]। <strong>8:</strong> (I) भगतजी का अडिग नित्य-नियम; (II) शीला अग्रवाल की वैचारिक व स्वतंत्रता-आंदोलन की प्रेरणा; (III) सादगी, सद्भावना व सुर साधना; (IV) नवाबी शान व संकोच से खीरा न खा सके [6]।</td><td>11</td></tr>
            <tr><td><strong>9–11 (काव्य व कृतिका)</strong></td><td><strong>9:</strong> (I) C, (II) D, (III) C, (IV) B, (V) A [5]। <strong>10:</strong> विरह-वेदना, सरल मौन में गरिमा, शिशु की दंतुरित मुसकान का जादू, संगतकार का आशावादी संबल [6]। <strong>11:</strong> खेती खेल में श्रम व भूमि विषमता; सीमा पर सैनिकों का बलिदान (&minus;15&deg;C); भीतरी विवशता व &lsquo;हिरोशिमा&rsquo; कविता [8]।</td><td>19</td></tr>
            <tr><td><strong>12–15 (लेखन)</strong></td><td><strong>12 अनुच्छेद:</strong> आरंभ 1 + विषयवस्तु 4 + शुद्धता 1 [6]; <strong>13 पत्र:</strong> प्रारूप 1 + विषयवस्तु 3 + शुद्धता 1 [5]; <strong>14 स्ववृत्त/ई-मेल:</strong> 1+3+1 [5]; <strong>15 विज्ञापन/संदेश:</strong> प्रस्तुति/प्रारूप 1 + विषयवस्तु 2 + शुद्धता 1 [4]।</td><td>20</td></tr>
          </tbody>
        </table>
      </div>
    `,
  },
];

export const PYQ_BANK: PyqQuestion[] = [
  {
    id: 'pyq-2026-m1',
    subjectId: 'maths-std',
    chapter: 'Real Numbers',
    topic: 'Fundamental Theorem of Arithmetic',
    year: 2026,
    source: 'CBSE SQP / Board Pattern (Code 041)',
    marks: 3,
    difficulty: 'Moderate',
    qType: 'SA',
    isCompetency: false,
    question: 'Prove that $2 + 3\\sqrt{3}$ is an irrational number, given that $\\sqrt{3}$ is irrational.',
    markingSchemePoints: [
      'Assume $2 + 3\\sqrt{3} = \\frac{a}{b}$ ($b \\ne 0$, integers) [1M]',
      'Rearrange to $\\sqrt{3} = \\frac{a - 2b}{3b}$ [1M]',
      'Since $\\frac{a-2b}{3b}$ is rational while $\\sqrt{3}$ is irrational, contradiction [1M]',
    ],
    solution: 'Let $2 + 3\\sqrt{3} = \\frac{a}{b}$. Then $\\sqrt{3} = \\frac{a-2b}{3b}$, which is rational since $a,b$ are integers, contradicting that $\\sqrt{3}$ is irrational.',
  },
  {
    id: 'pyq-2026-m2',
    subjectId: 'maths-std',
    chapter: 'Quadratic Equations',
    topic: 'Word Problem — Rectangular Lawn & Path',
    year: 2026,
    source: 'CBSE Official SQP 2026–27 Q32 (041)',
    marks: 5,
    difficulty: 'Hard',
    qType: 'LA',
    isCompetency: true,
    question: 'A rectangular park is $50\\text{ m} \\times 40\\text{ m}$ surrounding a swimming pool with a uniform grass strip of width $x\\text{ m}$ of area $1184\\text{ m}^2$. Frame a quadratic equation and find the dimensions of the swimming pool.',
    markingSchemePoints: [
      'Pool length $(50-2x)\\text{ m}$ and breadth $(40-2x)\\text{ m}$ [½M]',
      'Equation: $50 \\times 40 - (50-2x)(40-2x) = 1184 \\implies x^2 - 45x + 296 = 0$ [2M]',
      'Roots $x = 8, 37$; reject $x=37$ as pool size becomes negative [1½M]',
      'Pool dimensions: $34\\text{ m} \\times 24\\text{ m}$ [1M]',
    ],
    solution: '$(x-8)(x-37)=0 \\implies x=8\\text{ m}$. Length $= 50 - 16 = 34\\text{ m}$, Breadth $= 40 - 16 = 24\\text{ m}$.',
  },
  {
    id: 'pyq-2025-m3',
    subjectId: 'maths-std',
    chapter: 'Triangles',
    topic: 'Basic Proportionality Theorem',
    year: 2025,
    source: 'CBSE Board Examination 2025 (Set 30/2/1)',
    marks: 5,
    difficulty: 'Moderate',
    qType: 'LA',
    isCompetency: false,
    question: 'State and prove Basic Proportionality Theorem (Thales Theorem). In $\\triangle ABC$, $DE \\parallel BC$ with $AD = x$, $DB = x - 2$, $AE = x + 2$, $EC = x - 1$. Find $x$.',
    markingSchemePoints: [
      'Statement + Diagram + Given/To Prove [1.5M]',
      'Construction of perpendiculars & area ratios [2M]',
      'Solving $\\frac{x}{x-2} = \\frac{x+2}{x-1} \\implies x = 4$ [1.5M]',
    ],
    solution: 'By BPT, $\\frac{x}{x-2} = \\frac{x+2}{x-1} \\implies x(x-1) = (x+2)(x-2) \\implies x^2 - x = x^2 - 4 \\implies x = 4$.',
  },
  {
    id: 'pyq-2026-mb1',
    subjectId: 'maths-basic',
    chapter: 'Arithmetic Progressions',
    topic: 'nth Term of AP',
    year: 2026,
    source: 'CBSE Board Examination 2026 Maths Basic (Set 430/1/1)',
    marks: 2,
    difficulty: 'Easy',
    qType: 'VSA',
    isCompetency: false,
    question: 'Find the 15th term of the AP: $5, 9, 13, 17, \\dots$',
    markingSchemePoints: ['Identify $a = 5, d = 4$ [1M]', '$a_{15} = 5 + 14(4) = 61$ [1M]'],
    solution: 'Here $a=5$, $d=9-5=4$. Using $a_n = a + (n-1)d$, $a_{15} = 5 + 14 \\times 4 = 61$.',
  },
  {
    id: 'pyq-2026-s1',
    subjectId: 'science',
    chapter: 'Electricity',
    topic: 'Series-Parallel Resistor Circuit',
    year: 2026,
    source: 'CBSE Official SQP 2026–27 Q37 (086)',
    marks: 3,
    difficulty: 'Moderate',
    qType: 'SA',
    isCompetency: true,
    question: 'Across points $A$ and $B$, two $1\\,\\Omega$ resistors in series are connected in parallel with a $2\\,\\Omega$ resistor. This combination is in series with two parallel $3\\,\\Omega$ resistors and a $5\\,\\Omega$ resistor across a $15\\text{ V}$ battery. Find total current $I$ and $V_{AB}$.',
    markingSchemePoints: [
      '$R_{AB} = (1+1)\\parallel 2 = 1\\,\\Omega$; $R_{3\\parallel 3} = 1.5\\,\\Omega$ [1M]',
      'Total resistance $R_s = 5 + 1 + 1.5 = 7.5\\,\\Omega$, $I = 15 / 7.5 = 2\\text{ A}$ [1M]',
      'Potential drop $V_{AB} = I \\cdot R_{AB} = 2 \\times 1 = 2\\text{ V}$ [1M]',
    ],
    solution: 'Equivalent resistance is $7.5\\,\\Omega$, so current $I = 2\\text{ A}$ and $V_{AB} = 2\\text{ V}$.',
  },
  {
    id: 'pyq-2025-s2',
    subjectId: 'science',
    chapter: 'Carbon and its Compounds',
    topic: 'Esterification & Homologous Series',
    year: 2026,
    source: 'CBSE Official SQP 2026–27 Q26 (086)',
    marks: 3,
    difficulty: 'Hard',
    qType: 'SA',
    isCompetency: true,
    question: 'An organic compound $X$ ($\\text{C}_2\\text{H}_6\\text{O}$) is blended with petrol and used in tincture of iodine. (i) Draw its electron dot structure, (ii) name its next homologue, and (iii) write its reaction with ethanoic acid in presence of conc. $\\text{H}_2\\text{SO}_4$.',
    markingSchemePoints: [
      'Identify $X =$ Ethanol ($\\text{C}_2\\text{H}_5\\text{OH}$) + electron dot structure [1M]',
      'Next homologue: Propanol ($\\text{C}_3\\text{H}_7\\text{OH}$) [1M]',
      'Esterification equation forming ethyl ethanoate ($\\text{CH}_3\\text{COOC}_2\\text{H}_5 + \\text{H}_2\\text{O}$) [1M]',
    ],
    solution: '$X$ is ethanol; next homologue is propanol; with acetic acid and conc. $\\text{H}_2\\text{SO}_4$ it forms sweet-smelling ethyl ethanoate.',
  },
  {
    id: 'pyq-2026-sst1',
    subjectId: 'sst',
    chapter: 'Development',
    topic: 'IMR, Literacy Rate & Human Development',
    year: 2026,
    source: 'CBSE Official SQP 2026–27 Q38 (087)',
    marks: 5,
    difficulty: 'Moderate',
    qType: 'LA',
    isCompetency: true,
    question: 'Compare Kerala (Literacy 94%, IMR 6), Haryana (Literacy 77%, IMR 28), and Bihar (Literacy 62%, IMR 27). Why does Kerala show superior human development despite lower per-capita income than Haryana?',
    markingSchemePoints: [
      'Kerala leads on both public health (lowest IMR 6) and literacy (94%) [1M]',
      'Public distribution, affordable clinics, and accessible schooling drive outcomes [2M]',
      'Suggestions: Haryana must strengthen maternal/child care; Bihar needs both literacy & clinics [2M]',
    ],
    solution: 'Non-income public facilities—universal schooling, maternal healthcare, and PDS—give Kerala higher human development.',
  },
  {
    id: 'pyq-2025-eng1',
    subjectId: 'english',
    chapter: 'First Flight Prose & Poetry',
    topic: 'Valli vs Young Seagull — Catalysts of Change',
    year: 2026,
    source: 'CBSE Official SQP 2026–27 Q10 (184)',
    marks: 6,
    difficulty: 'Moderate',
    qType: 'LA',
    isCompetency: true,
    question: 'Valli (Madam Rides the Bus) and the young seagull (His First Flight) both undergo personal transformation. Compare and contrast how the catalysts in these stories drive change (100–120 words).',
    markingSchemePoints: [
      'Seagull catalyst: external biological necessity—starvation forces instinctual plunge [2M]',
      'Valli catalyst: internal curiosity, self-dignity, and yearning for independence [2M]',
      'Expression & textual coherence [2M]',
    ],
    solution: 'While acute hunger forces the young seagull to discover flight externally, Valli is driven internally by meticulous observation and courage.',
  },
  {
    id: 'pyq-2026-hin1',
    subjectId: 'hindi-a',
    chapter: 'कृतिका भाग-2 — माता का अँचल',
    topic: 'ग्रामीण जीवन एवं बाल मनोविज्ञान',
    year: 2026,
    source: 'CBSE Official SQP 2026–27 Q11(I) (002)',
    marks: 4,
    difficulty: 'Moderate',
    qType: 'SA',
    isCompetency: true,
    question: '‘माता का अँचल’ पाठ में वर्णित बच्चों के ‘खेती के खेल’ से ग्रामीण जीवन की किन सामाजिक-आर्थिक वास्तविकताओं का पता चलता है? (50–60 शब्द)',
    markingSchemePoints: [
      'घिरनी से कुआँ व कंकड़ से बीज बनाकर कृषि प्रक्रिया का बाल अनुकरण [1M]',
      '“ऊँच-नीच में बई कियारी...” लोकगीतों से भूमि-विषमता और सामूहिक श्रम का बोध [2M]',
      'भाषा शुद्धता व प्रस्तुति [1M]',
    ],
    solution: 'बच्चों के खेल में बुआई, सिंचाई, कटाई और ओसाई ग्रामीण कृषि-संस्कृति व सामूहिक श्रम का सजीव प्रतिबिंब हैं।',
  },
];
