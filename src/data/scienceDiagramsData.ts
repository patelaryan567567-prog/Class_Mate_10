export type ScienceDiscipline = 'biology' | 'physics' | 'chemistry';

export interface DiagramPart {
  id: string;
  label: string;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  anchor?: 'start' | 'middle' | 'end';
  role: string;
}

export interface DiagramMcq {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  isAiFresh?: boolean;
}

export interface ScienceDiagramDef {
  id: string;
  discipline: ScienceDiscipline;
  chapter: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  boardWeightHint: string;
  viewBox: string;
  parts: DiagramPart[];
  mcqs: DiagramMcq[];
}

export const SCIENCE_DIAGRAMS: ScienceDiagramDef[] = [
  // ===================== BIOLOGY (7 ACCURATE DIAGRAMS) =====================
  {
    id: 'bio-nephron',
    discipline: 'biology',
    chapter: 'Ch 5: Life Processes',
    title: 'Structure of a Nephron',
    shortTitle: 'Nephron',
    subtitle: 'Structural and functional unit of the human kidney (~1 million per kidney).',
    boardWeightHint: 'Frequently asked 3M/5M diagram + ultrafiltration steps.',
    viewBox: '0 0 460 260',
    parts: [
      { id: 'afferent', label: 'Afferent Arteriole', x: 58, y: 74, labelX: 12, labelY: 36, anchor: 'start', role: 'Wider branch of renal artery bringing oxygen-rich blood with urea into the glomerulus under high pressure.' },
      { id: 'glomerulus', label: 'Glomerulus', x: 96, y: 88, labelX: 12, labelY: 140, anchor: 'start', role: 'Coiled tuft of blood capillaries where ultrafiltration of water, glucose, salts, and urea occurs.' },
      { id: 'bowman', label: 'Bowman’s Capsule', x: 118, y: 112, labelX: 12, labelY: 176, anchor: 'start', role: 'Double-walled cup-shaped sac enclosing the glomerulus that collects the glomerular filtrate.' },
      { id: 'pct', label: 'Proximal Tubule (PCT)', x: 162, y: 86, labelX: 165, labelY: 36, anchor: 'middle', role: 'First coiled tubular region where selective reabsorption of glucose, amino acids, and major salts happens.' },
      { id: 'henle', label: 'Loop of Henle', x: 224, y: 210, labelX: 224, labelY: 244, anchor: 'middle', role: 'U-shaped hairpin loop responsible for concentrating urine by reabsorbing water and ions.' },
      { id: 'dct', label: 'Distal Tubule (DCT)', x: 294, y: 88, labelX: 300, labelY: 36, anchor: 'middle', role: 'Fine-tunes water and salt balance and secretes excess ions into the filtrate.' },
      { id: 'collecting', label: 'Collecting Duct', x: 374, y: 148, labelX: 448, labelY: 148, anchor: 'end', role: 'Receives urine from multiple nephrons and conveys it toward the renal pelvis and ureter.' },
      { id: 'efferent', label: 'Efferent Arteriole', x: 82, y: 54, labelX: 82, labelY: 20, anchor: 'middle', role: 'Narrower vessel exiting the glomerulus; maintains high filtration pressure inside the capillary tuft.' },
    ],
    mcqs: [
      {
        id: 'neph-1',
        question: 'Which part of the nephron carries out selective reabsorption of glucose and amino acids from the initial filtrate?',
        options: ['Glomerulus', 'Bowman’s capsule', 'Tubular part (PCT/Loop/DCT)', 'Renal artery'],
        correctIndex: 2,
        explanation: 'Ultrafiltration happens in the glomerulus/Bowman’s capsule; useful glucose, amino acids, salts, and water are selectively reabsorbed along the tubular part.',
      },
      {
        id: 'neph-2',
        question: 'Why is the afferent arteriole wider in diameter than the efferent arteriole in a nephron?',
        options: ['To cool down the blood', 'To create high hydrostatic pressure for ultrafiltration', 'To slow down urine flow in the ureter', 'To prevent glucose from entering the tubule'],
        correctIndex: 1,
        explanation: 'Incoming wider afferent arteriole and narrower outgoing efferent arteriole build pressure inside the glomerulus to force plasma filtrate into Bowman’s capsule.',
      },
      {
        id: 'neph-3',
        question: 'Which substance is normally completely absent from the urine of a healthy person?',
        options: ['Urea', 'Water', 'Glucose', 'Mineral salts'],
        correctIndex: 2,
        explanation: 'All glucose filtered into Bowman’s capsule is normally reabsorbed in the tubular part of the nephron.',
      },
    ],
  },
  {
    id: 'bio-stomata',
    discipline: 'biology',
    chapter: 'Ch 5: Life Processes',
    title: 'Open & Closed Stomatal Pore',
    shortTitle: 'Stomata',
    subtitle: 'Leaf epidermis pores regulated by turgidity of bean-shaped guard cells.',
    boardWeightHint: 'High-yield 1M–3M MCQ & diagram identification question.',
    viewBox: '0 0 460 230',
    parts: [
      { id: 'open-pore', label: 'Open Stomatal Pore', x: 118, y: 115, labelX: 118, labelY: 28, anchor: 'middle', role: 'Opens when guard cells absorb water and swell, enabling CO₂/O₂ exchange and transpiration.' },
      { id: 'guard-cell', label: 'Guard Cell (Turgid)', x: 84, y: 115, labelX: 16, labelY: 115, anchor: 'start', role: 'Bean-shaped cell with a thicker inner wall; controls opening and closing via water movement.' },
      { id: 'chloroplast', label: 'Chloroplast', x: 146, y: 88, labelX: 205, labelY: 56, anchor: 'start', role: 'Green organelles inside guard cells that perform photosynthesis (absent in ordinary epidermal cells).' },
      { id: 'epidermal', label: 'Epidermal Cell', x: 56, y: 164, labelX: 24, labelY: 206, anchor: 'start', role: 'Surrounding protective cells forming the leaf surface around the stomatal apparatus.' },
      { id: 'closed-pore', label: 'Closed Stomatal Pore', x: 342, y: 115, labelX: 342, labelY: 28, anchor: 'middle', role: 'Closes when guard cells lose water and shrink (flaccid), preventing excessive water loss.' },
      { id: 'nucleus', label: 'Nucleus of Guard Cell', x: 374, y: 136, labelX: 444, labelY: 196, anchor: 'end', role: 'Controls metabolic functions of each guard cell.' },
    ],
    mcqs: [
      {
        id: 'sto-1',
        question: 'In a drought-stressed plant at night, stomata remain closed because guard cells:',
        options: ['Absorb water and swell', 'Lose water and shrink', 'Store extra oxygen', 'Divide rapidly'],
        correctIndex: 1,
        explanation: 'When water flows out of guard cells, they become flaccid and shrink, pulling the inner walls together to close the stomatal pore.',
      },
      {
        id: 'sto-2',
        question: 'Which feature uniquely distinguishes guard cells from adjacent epidermal cells?',
        options: ['Absence of cell wall', 'Presence of chloroplasts', 'Presence of red pigment', 'Total lack of nucleus'],
        correctIndex: 1,
        explanation: 'Guard cells contain chloroplasts (and have thicker inner walls) unlike typical colourless epidermal cells.',
      },
      {
        id: 'sto-3',
        question: 'What happens to the stomatal pore when water enters the guard cells?',
        options: ['They swell outward and the pore opens', 'They collapse inward and seal the pore', 'They turn into xylem vessels', 'Nothing changes'],
        correctIndex: 0,
        explanation: 'Because the inner walls of guard cells are thicker and less elastic than outer walls, turgor pressure bows them outward, opening the pore.',
      },
    ],
  },
  {
    id: 'bio-heart',
    discipline: 'biology',
    chapter: 'Ch 5: Life Processes',
    title: 'Human Heart (Internal Structure)',
    shortTitle: 'Human Heart',
    subtitle: 'Four-chambered pump driving double circulation (oxygenated left, deoxygenated right).',
    boardWeightHint: 'Core 3M/5M board favourite — septum, left ventricle thickness & vessels.',
    viewBox: '0 0 460 270',
    parts: [
      { id: 'aorta', label: 'Aorta', x: 248, y: 42, labelX: 318, labelY: 24, anchor: 'start', role: 'Largest artery carrying oxygenated blood from the left ventricle to the entire body.' },
      { id: 'vena-cava', label: 'Vena Cava', x: 146, y: 58, labelX: 16, labelY: 42, anchor: 'start', role: 'Brings deoxygenated blood from the upper and lower body into the right atrium.' },
      { id: 'pulm-art', label: 'Pulmonary Artery', x: 196, y: 52, labelX: 16, labelY: 78, anchor: 'start', role: 'Carries deoxygenated blood from the right ventricle to the lungs for oxygenation.' },
      { id: 'pulm-vein', label: 'Pulmonary Vein', x: 314, y: 98, labelX: 444, labelY: 92, anchor: 'end', role: 'Only vein carrying oxygenated blood — from the lungs into the left atrium.' },
      { id: 'ra', label: 'Right Atrium', x: 158, y: 120, labelX: 16, labelY: 132, anchor: 'start', role: 'Upper right chamber receiving deoxygenated blood from the body via vena cava.' },
      { id: 'rv', label: 'Right Ventricle', x: 178, y: 196, labelX: 16, labelY: 208, anchor: 'start', role: 'Pumps deoxygenated blood to the nearby lungs via the pulmonary artery.' },
      { id: 'la', label: 'Left Atrium', x: 282, y: 120, labelX: 444, labelY: 136, anchor: 'end', role: 'Thin-walled upper left chamber receiving oxygenated blood from pulmonary veins.' },
      { id: 'lv', label: 'Left Ventricle', x: 266, y: 198, labelX: 444, labelY: 208, anchor: 'end', role: 'Thickest muscular wall — pumps oxygenated blood under high pressure to the whole body.' },
      { id: 'septum', label: 'Septum (Dividing Wall)', x: 224, y: 172, labelX: 224, labelY: 256, anchor: 'middle', role: 'Prevents mixing of oxygenated and deoxygenated blood inside the heart.' },
    ],
    mcqs: [
      {
        id: 'heart-1',
        question: 'Why is the muscular wall of the left ventricle noticeably thicker than that of the right ventricle?',
        options: ['It stores extra oxygen during sleep', 'It pumps blood under high pressure to the entire body', 'It receives blood directly from the lungs', 'It has more valves than the right side'],
        correctIndex: 1,
        explanation: 'The right ventricle pumps blood only to the nearby lungs, while the left ventricle must push oxygenated blood across the entire body.',
      },
      {
        id: 'heart-2',
        question: 'Which blood vessel carries oxygenated blood from the lungs back to the left atrium?',
        options: ['Pulmonary artery', 'Vena cava', 'Pulmonary vein', 'Aorta'],
        correctIndex: 2,
        explanation: 'The pulmonary vein is the exception among veins — it transports oxygen-rich blood from the lungs into the left atrium.',
      },
      {
        id: 'heart-3',
        question: 'What is the main advantage of having a complete septum separating the left and right sides of the human heart?',
        options: ['Allows slower breathing', 'Prevents mixing of oxygenated and deoxygenated blood for efficient energy supply', 'Eliminates the need for valves', 'Lowers blood pressure in arteries'],
        correctIndex: 1,
        explanation: 'Warm-blooded mammals and birds need high energy to maintain body temperature; separation ensures rich oxygen delivery to tissues.',
      },
    ],
  },
  {
    id: 'bio-neuron',
    discipline: 'biology',
    chapter: 'Ch 6: Control & Coordination',
    title: 'Structure of a Neuron (Nerve Cell)',
    shortTitle: 'Neuron',
    subtitle: 'Excitable cell transmitting electrical impulses from dendrite to nerve ending.',
    boardWeightHint: 'Classic 2M/3M CBSE diagram — impulse direction arrow is often graded!',
    viewBox: '0 0 460 220',
    parts: [
      { id: 'dendrite', label: 'Dendrites', x: 56, y: 66, labelX: 16, labelY: 28, anchor: 'start', role: 'Branched extensions that acquire information/stimuli from receptors or previous neurons.' },
      { id: 'cyton', label: 'Cell Body (Cyton)', x: 108, y: 112, labelX: 16, labelY: 186, anchor: 'start', role: 'Main soma containing cytoplasm and nucleus; converts received stimulus into an electrical impulse.' },
      { id: 'nucleus', label: 'Nucleus', x: 108, y: 112, labelX: 108, labelY: 36, anchor: 'middle', role: 'Central control organelle located inside the cyton.' },
      { id: 'axon', label: 'Axon', x: 244, y: 112, labelX: 244, labelY: 50, anchor: 'middle', role: 'Long fibre transmitting the electrical impulse away from the cell body toward the axon terminal.' },
      { id: 'myelin', label: 'Myelin Sheath', x: 286, y: 112, labelX: 286, labelY: 186, anchor: 'middle', role: 'Insulating fatty covering around the axon that speeds up electrical impulse transmission.' },
      { id: 'ending', label: 'Nerve Ending (Terminal)', x: 406, y: 112, labelX: 444, labelY: 34, anchor: 'end', role: 'Releases chemical neurotransmitters across the synapse to trigger the next neuron or muscle.' },
    ],
    mcqs: [
      {
        id: 'neu-1',
        question: 'Which sequence correctly shows the direction of an electrical impulse through a neuron?',
        options: ['Axon → Cell body → Dendrite → Nerve ending', 'Dendrite → Cell body → Axon → Nerve ending', 'Nerve ending → Axon → Cell body → Dendrite', 'Cell body → Dendrite → Nerve ending → Axon'],
        correctIndex: 1,
        explanation: 'Information is acquired at the dendritic tip, travels as an electrical impulse through the cell body and along the axon, and converts to chemical signals at the nerve ending.',
      },
      {
        id: 'neu-2',
        question: 'What happens at the synapse (gap) between the nerve ending of one neuron and the dendrite of the next?',
        options: ['Direct bone contact', 'Release of chemical signals to start an impulse in the next neuron', 'Mixing of red blood cells', 'Immediate breakdown of the axon'],
        correctIndex: 1,
        explanation: 'At the neuromuscular junction or synapse, the electrical signal triggers release of neurotransmitters that cross the gap chemically.',
      },
    ],
  },
  {
    id: 'bio-reflex-arc',
    discipline: 'biology',
    chapter: 'Ch 6: Control & Coordination',
    title: 'Reflex Arc Pathway',
    shortTitle: 'Reflex Arc',
    subtitle: 'Rapid, involuntary neural pathway coordinated directly inside the spinal cord.',
    boardWeightHint: 'Asked almost every alternate year (2M–3M).',
    viewBox: '0 0 460 250',
    parts: [
      { id: 'receptor', label: 'Receptor (Skin / Heat)', x: 64, y: 92, labelX: 14, labelY: 44, anchor: 'start', role: 'Detects external stimulus such as heat/pain and generates a nerve impulse.' },
      { id: 'sensory', label: 'Sensory Neuron', x: 184, y: 74, labelX: 184, labelY: 28, anchor: 'middle', role: 'Carries the stimulus impulse from the receptor organ to the spinal cord.' },
      { id: 'spinal', label: 'Spinal Cord (CNS)', x: 342, y: 120, labelX: 444, labelY: 44, anchor: 'end', role: 'Processes urgent reflex signals quickly without waiting for the brain’s conscious decision.' },
      { id: 'relay', label: 'Relay Neuron', x: 326, y: 118, labelX: 444, labelY: 120, anchor: 'end', role: 'Connects the sensory neuron to the motor neuron inside the grey matter of the spinal cord.' },
      { id: 'motor', label: 'Motor Neuron', x: 204, y: 162, labelX: 210, labelY: 224, anchor: 'middle', role: 'Carries the command impulse from the spinal cord back to the effector muscle.' },
      { id: 'effector', label: 'Effector (Arm Muscle)', x: 96, y: 178, labelX: 14, labelY: 224, anchor: 'start', role: 'Contracts immediately to withdraw the hand away from the hot stimulus.' },
    ],
    mcqs: [
      {
        id: 'ref-1',
        question: 'In a reflex arc, which neuron carries the signal from the spinal cord to the arm muscle?',
        options: ['Sensory neuron', 'Relay neuron', 'Motor neuron', 'Receptor cell'],
        correctIndex: 2,
        explanation: 'Motor neurons transmit response impulses away from the CNS (spinal cord) to effector muscles or glands.',
      },
      {
        id: 'ref-2',
        question: 'Why are reflex arcs formed in the spinal cord rather than waiting for the brain?',
        options: ['The brain cannot detect heat', 'Thinking involves complex neural networks that take too long in emergencies', 'The spinal cord is closer to the heart', 'Muscles ignore brain signals'],
        correctIndex: 1,
        explanation: 'Direct spinal cord routing produces a split-second protective withdrawal; the brain still receives the pain message slightly afterward.',
      },
    ],
  },
  {
    id: 'bio-flower',
    discipline: 'biology',
    chapter: 'Ch 7: How do Organisms Reproduce?',
    title: 'Longitudinal Section (LS) of a Flower',
    shortTitle: 'Flower LS',
    subtitle: 'Bisexual flower reproductive anatomy showing stamen (male) and pistil (female).',
    boardWeightHint: 'Top 3M/5M Reproduction diagram in Class 10 boards.',
    viewBox: '0 0 460 260',
    parts: [
      { id: 'stigma', label: 'Stigma', x: 230, y: 54, labelX: 230, labelY: 20, anchor: 'middle', role: 'Sticky top platform of the pistil/carpel that receives pollen grains during pollination.' },
      { id: 'style', label: 'Style', x: 230, y: 112, labelX: 342, labelY: 96, anchor: 'start', role: 'Slender middle tube through which the pollen tube grows downward toward the ovule.' },
      { id: 'ovary', label: 'Ovary (with Ovules)', x: 230, y: 178, labelX: 342, labelY: 186, anchor: 'start', role: 'Swollen basal part containing ovules; after fertilisation, ovary → fruit and ovule → seed.' },
      { id: 'anther', label: 'Anther', x: 148, y: 80, labelX: 16, labelY: 64, anchor: 'start', role: 'Bilobed male tip of stamen that produces yellowish pollen grains.' },
      { id: 'filament', label: 'Filament', x: 158, y: 138, labelX: 16, labelY: 132, anchor: 'start', role: 'Slender stalk supporting the anther so pollen can be easily dispersed.' },
      { id: 'petal', label: 'Petal (Corolla)', x: 304, y: 130, labelX: 444, labelY: 54, anchor: 'end', role: 'Brightly coloured leaf-like part attracting insects for pollination.' },
      { id: 'sepal', label: 'Sepal (Calyx)', x: 180, y: 214, labelX: 16, labelY: 214, anchor: 'start', role: 'Green outer whorl protecting the developing floral bud before blooming.' },
    ],
    mcqs: [
      {
        id: 'flw-1',
        question: 'After fertilisation in a flowering plant, which parts develop into the fruit and the seed respectively?',
        options: ['Petal and sepal', 'Ovary and ovule', 'Stigma and anther', 'Style and filament'],
        correctIndex: 1,
        explanation: 'Following fertilisation, the ovary ripens into the fruit while each fertilised ovule matures into a seed.',
      },
      {
        id: 'flw-2',
        question: 'Which set of parts makes up the female reproductive organ (pistil / carpel) of a flower?',
        options: ['Anther and filament', 'Stigma, style, and ovary', 'Petal and sepal', 'Pollen grain and anther'],
        correctIndex: 1,
        explanation: 'The pistil/carpel consists of the sticky stigma, elongated style, and basal ovary containing ovules.',
      },
    ],
  },
  {
    id: 'bio-excretory',
    discipline: 'biology',
    chapter: 'Ch 5: Life Processes',
    title: 'Human Excretory System',
    shortTitle: 'Excretory System',
    subtitle: 'Organs responsible for removing nitrogenous waste (urea) from blood as urine.',
    boardWeightHint: 'Directly featured in 2026–27 Set 03 SQP Q16 OR!',
    viewBox: '0 0 460 270',
    parts: [
      { id: 'kidney', label: 'Kidney (Left slightly higher)', x: 170, y: 86, labelX: 16, labelY: 84, anchor: 'start', role: 'Bean-shaped filtration organs housing ~1 million nephrons to remove urea and excess salts.' },
      { id: 'renal-art', label: 'Renal Artery (Red)', x: 204, y: 80, labelX: 444, labelY: 42, anchor: 'end', role: 'Brings oxygenated blood rich in nitrogenous waste (urea) into the kidneys.' },
      { id: 'renal-vein', label: 'Renal Vein (Blue)', x: 248, y: 98, labelX: 444, labelY: 86, anchor: 'end', role: 'Carries filtered deoxygenated blood away from the kidneys back to the vena cava.' },
      { id: 'ureter', label: 'Ureter', x: 188, y: 158, labelX: 16, labelY: 164, anchor: 'start', role: 'Pair of muscular tubes transporting urine from each kidney down to the urinary bladder.' },
      { id: 'bladder', label: 'Urinary Bladder', x: 230, y: 208, labelX: 444, labelY: 204, anchor: 'end', role: 'Elastic muscular sac that temporarily stores urine under nervous control.' },
      { id: 'urethra', label: 'Urethra', x: 230, y: 242, labelX: 230, labelY: 264, anchor: 'middle', role: 'Outlet passage through which urine is released outside the body.' },
    ],
    mcqs: [
      {
        id: 'exc-1',
        question: 'Which vessel brings oxygenated blood containing nitrogenous waste (urea) into the kidney?',
        options: ['Ureter', 'Renal artery', 'Renal vein', 'Pulmonary vein'],
        correctIndex: 1,
        explanation: 'The renal artery branches off the aorta to supply oxygen- and waste-rich blood to the kidney for filtration.',
      },
      {
        id: 'exc-2',
        question: 'Which organ stores urine temporarily before it is passed out through the urethra?',
        options: ['Kidney', 'Ureter', 'Urinary bladder', 'Bowman’s capsule'],
        correctIndex: 2,
        explanation: 'The urinary bladder is a muscular pouch that stores urine until voluntary nervous signals release it via the urethra.',
      },
    ],
  },

  // ===================== PHYSICS (3 ACCURATE DIAGRAMS) =====================
  {
    id: 'phy-eye',
    discipline: 'physics',
    chapter: 'Ch 10: Human Eye & Colourful World',
    title: 'Human Eye (Structure & Vision)',
    shortTitle: 'Human Eye',
    subtitle: 'Optical organ focusing light onto the retina using accommodation of the eye lens.',
    boardWeightHint: 'Core 2M–5M diagram + Myopia/Hypermetropia correction.',
    viewBox: '0 0 460 250',
    parts: [
      { id: 'cornea', label: 'Cornea', x: 112, y: 125, labelX: 16, labelY: 56, anchor: 'start', role: 'Transparent front bulge where most refraction of incoming light rays occurs.' },
      { id: 'iris', label: 'Iris', x: 138, y: 84, labelX: 16, labelY: 116, anchor: 'start', role: 'Dark muscular diaphragm controlling the size of the pupil opening.' },
      { id: 'pupil', label: 'Pupil', x: 140, y: 125, labelX: 16, labelY: 168, anchor: 'start', role: 'Aperture regulating the exact amount of light entering the eye.' },
      { id: 'lens', label: 'Crystalline Lens', x: 168, y: 125, labelX: 168, labelY: 22, anchor: 'middle', role: 'Flexible biconvex lens that fine-tunes focal length to form a sharp inverted real image on the retina.' },
      { id: 'ciliary', label: 'Ciliary Muscles', x: 168, y: 66, labelX: 280, labelY: 22, anchor: 'middle', role: 'Adjust curvature/thickness of the lens (power of accommodation) for near and distant objects.' },
      { id: 'retina', label: 'Retina', x: 316, y: 125, labelX: 444, labelY: 58, anchor: 'end', role: 'Delicate light-sensitive screen with rods & cones where real, inverted images are formed.' },
      { id: 'optic', label: 'Optic Nerve', x: 368, y: 130, labelX: 444, labelY: 192, anchor: 'end', role: 'Transmits electrical visual signals from the retina to the brain for upright perception.' },
    ],
    mcqs: [
      {
        id: 'eye-1',
        question: 'Where does the maximum refraction of light rays entering the human eye actually take place?',
        options: ['Retina', 'Outer surface of the cornea', 'Pupil', 'Optic nerve'],
        correctIndex: 1,
        explanation: 'Most refraction occurs at the air–cornea interface; the crystalline lens provides the fine focal adjustment.',
      },
      {
        id: 'eye-2',
        question: 'A student sitting on the last bench cannot read the blackboard clearly but reads her textbook easily. Which lens corrects this defect?',
        options: ['Convex lens (Hypermetropia)', 'Concave lens (Myopia)', 'Plane mirror', 'Cylindrical mirror'],
        correctIndex: 1,
        explanation: 'Inability to see distant objects clearly is Myopia (near-sightedness); a diverging concave lens brings the image back onto the retina.',
      },
      {
        id: 'eye-3',
        question: 'Which part changes the focal length of the eye lens when you shift focus from a distant tree to a book?',
        options: ['Iris', 'Cornea', 'Ciliary muscles', 'Retina'],
        correctIndex: 2,
        explanation: 'Ciliary muscles relax (making the lens thinner for far objects) or contract (making it thicker for near objects).',
      },
    ],
  },
  {
    id: 'phy-prism',
    discipline: 'physics',
    chapter: 'Ch 10: Human Eye & Colourful World',
    title: 'Dispersion of White Light Through Glass Prism',
    shortTitle: 'Glass Prism',
    subtitle: 'Splitting of white light into VIBGYOR spectrum due to wavelength-dependent bending.',
    boardWeightHint: 'Directly featured in 2026–27 Set 04 SQP Q36!',
    viewBox: '0 0 460 250',
    parts: [
      { id: 'incident', label: 'Incident White Ray', x: 108, y: 150, labelX: 16, labelY: 112, anchor: 'start', role: 'Narrow beam of sunlight/white light containing all seven component colours.' },
      { id: 'prism', label: 'Triangular Glass Prism', x: 205, y: 108, labelX: 205, labelY: 24, anchor: 'middle', role: 'Refracts light twice across two inclined surfaces; unlike a glass slab, emergent rays deviate.' },
      { id: 'red', label: 'Red Ray (Least Bent)', x: 356, y: 108, labelX: 444, labelY: 88, anchor: 'end', role: 'Longest wavelength (~700 nm), fastest speed in glass, therefore bends the LEAST.' },
      { id: 'violet', label: 'Violet Ray (Most Bent)', x: 356, y: 192, labelX: 444, labelY: 214, anchor: 'end', role: 'Shortest wavelength (~400 nm), slowest speed in glass, therefore bends the MOST.' },
      { id: 'deviation', label: 'Angle of Deviation (D)', x: 256, y: 118, labelX: 278, labelY: 56, anchor: 'start', role: 'Angle between the original direction of the incident ray and the emergent ray.' },
    ],
    mcqs: [
      {
        id: 'pri-1',
        question: 'Which colour bends the LEAST when white light passes through a glass prism?',
        options: ['Violet', 'Blue', 'Green', 'Red'],
        correctIndex: 3,
        explanation: 'Red light has the longest wavelength and travels fastest inside glass, so its refractive deviation is minimum.',
      },
      {
        id: 'pri-2',
        question: 'Why does a glass prism produce a visible spectrum while a rectangular glass slab does not?',
        options: ['Glass slab absorbs violet light', 'Prism has inclined faces causing angular separation, whereas slab faces are parallel', 'Prism contains fluorescent dye', 'Slabs do not refract light'],
        correctIndex: 1,
        explanation: 'In a rectangular slab with parallel sides, dispersed rays emerge parallel and recombine; inclined prism faces fan them apart.',
      },
    ],
  },
  {
    id: 'phy-solenoid',
    discipline: 'physics',
    chapter: 'Ch 12: Magnetic Effects of Electric Current',
    title: 'Magnetic Field of a Solenoid',
    shortTitle: 'Solenoid Field',
    subtitle: 'Helical current coil behaving like a bar magnet with uniform internal field lines.',
    boardWeightHint: 'Directly featured in 2026–27 Set 03 SQP Q38!',
    viewBox: '0 0 460 250',
    parts: [
      { id: 'uniform', label: 'Uniform Field Lines (Inside)', x: 230, y: 115, labelX: 230, labelY: 26, anchor: 'middle', role: 'Parallel, equidistant straight lines inside the solenoid mean the magnetic field is identical at every point.' },
      { id: 'north', label: 'North Pole (N)', x: 326, y: 115, labelX: 444, labelY: 74, anchor: 'end', role: 'End where field lines emerge outward into the surrounding space (anti-clockwise current face).' },
      { id: 'south', label: 'South Pole (S)', x: 134, y: 115, labelX: 16, labelY: 74, anchor: 'start', role: 'End where closed magnetic field loops re-enter the solenoid (clockwise current face).' },
      { id: 'coils', label: 'Insulated Copper Turns', x: 186, y: 146, labelX: 16, labelY: 196, anchor: 'start', role: 'Increasing the number of turns per unit length proportionally strengthens the magnetic field.' },
      { id: 'core', label: 'Soft Iron Core (Electromagnet)', x: 274, y: 140, labelX: 444, labelY: 196, anchor: 'end', role: 'Inserting a soft iron bar inside dramatically concentrates flux and creates a strong temporary electromagnet.' },
    ],
    mcqs: [
      {
        id: 'sol-1',
        question: 'What do the parallel, equidistant straight magnetic field lines inside a long current-carrying solenoid indicate?',
        options: ['Magnetic field is zero inside', 'Magnetic field is uniform (same at all points)', 'Only south pole exists', 'Current has stopped flowing'],
        correctIndex: 1,
        explanation: 'Equally spaced parallel lines signify constant magnetic field magnitude and direction inside the solenoid.',
      },
      {
        id: 'sol-2',
        question: 'Which core material placed inside a solenoid produces a strong temporary electromagnet?',
        options: ['Hard steel', 'Copper rod', 'Soft iron core', 'Plastic cylinder'],
        correctIndex: 2,
        explanation: 'Soft iron magnetises strongly with current and demagnetises quickly when switched off — ideal for electromagnets.',
      },
    ],
  },

  // ===================== CHEMISTRY (3 ACCURATE APPARATUS DIAGRAMS) =====================
  {
    id: 'chem-refining',
    discipline: 'chemistry',
    chapter: 'Ch 3: Metals & Non-Metals',
    title: 'Electrolytic Refining of Copper',
    shortTitle: 'Cu Refining',
    subtitle: 'Purifying impure blister copper using acidified CuSO₄ electrolyte and DC supply.',
    boardWeightHint: 'Directly asked in 2026–27 Set 04 SQP Q26 (3M)!',
    viewBox: '0 0 460 255',
    parts: [
      { id: 'anode', label: 'Anode (+): Impure Copper', x: 158, y: 132, labelX: 16, labelY: 96, anchor: 'start', role: 'Thick block of impure copper. Copper atoms oxidise into Cu²⁺ ions and dissolve into the solution.' },
      { id: 'cathode', label: 'Cathode (−): Pure Copper', x: 302, y: 132, labelX: 444, labelY: 96, anchor: 'end', role: 'Thin strip of pure copper. Cu²⁺ ions gain electrons and deposit here as pure metallic copper.' },
      { id: 'electrolyte', label: 'Acidified CuSO₄ Electrolyte', x: 230, y: 166, labelX: 444, labelY: 170, anchor: 'end', role: 'Blue aqueous solution of copper sulphate with a few drops of dil. H₂SO₄ to conduct ions cleanly.' },
      { id: 'mud', label: 'Anode Mud (Insoluble Impurities)', x: 158, y: 212, labelX: 16, labelY: 222, anchor: 'start', role: 'Insoluble noble impurities (gold, silver, platinum) settle directly beneath the anode.' },
      { id: 'battery', label: 'DC Battery & Switch', x: 230, y: 40, labelX: 230, labelY: 18, anchor: 'middle', role: 'Drives electron flow from anode (+) through external wire to cathode (−).' },
    ],
    mcqs: [
      {
        id: 'refc-1',
        question: 'In electrolytic refining of copper, which electrode gradually becomes THICKER as current passes?',
        options: ['Impure copper anode', 'Pure copper cathode', 'Anode mud', 'Glass tank wall'],
        correctIndex: 1,
        explanation: 'Pure copper from the electrolyte deposits onto the thin pure copper cathode, increasing its mass and thickness.',
      },
      {
        id: 'refc-2',
        question: 'Where do insoluble impurities such as gold and silver settle during electrolytic refining of copper?',
        options: ['Float on top of the electrolyte', 'Coat the cathode', 'Settle beneath the anode as anode mud', 'Escape as gas bubbles'],
        correctIndex: 2,
        explanation: 'Insoluble impurities do not dissolve into CuSO₄; they drop off the dissolving anode and form valuable anode mud.',
      },
    ],
  },
  {
    id: 'chem-h2-lab',
    discipline: 'chemistry',
    chapter: 'Ch 2: Acids, Bases & Salts',
    title: 'Reaction of Zinc + dil. H₂SO₄ (H₂ Pop Test)',
    shortTitle: 'H₂ Gas Lab',
    subtitle: 'Classic NCERT Activity 2.3 confirming hydrogen evolution using soap bubbles & candle.',
    boardWeightHint: 'Extremely common 3M observation & gas-test diagram.',
    viewBox: '0 0 460 250',
    parts: [
      { id: 'zn', label: 'Zinc Granules + dil. H₂SO₄', x: 102, y: 176, labelX: 16, labelY: 226, anchor: 'start', role: 'Zn + H₂SO₄ → ZnSO₄ + H₂↑ (single displacement, exothermic reaction).' },
      { id: 'delivery', label: 'Delivery Tube', x: 196, y: 76, labelX: 196, labelY: 28, anchor: 'middle', role: 'Guides colourless hydrogen gas bubbles from the reaction tube into the soap trough.' },
      { id: 'soap', label: 'Soap Solution Trough', x: 302, y: 190, labelX: 444, labelY: 226, anchor: 'end', role: 'Traps incoming H₂ gas in thin soap films so lighter-than-air bubbles float upward.' },
      { id: 'bubble', label: 'H₂-Filled Soap Bubbles', x: 300, y: 122, labelX: 444, labelY: 132, anchor: 'end', role: 'Lighter than air; confirms evolution of an insoluble gas rising swiftly.' },
      { id: 'candle', label: 'Burning Candle (Pop Sound)', x: 356, y: 78, labelX: 444, labelY: 44, anchor: 'end', role: 'Confirms hydrogen gas — H₂ burns explosively in air with a characteristic “pop” sound.' },
    ],
    mcqs: [
      {
        id: 'h2-1',
        question: 'Which observation confirms that the gas collected in the soap bubbles is hydrogen (H₂)?',
        options: ['It turns limewater milky', 'It burns with a characteristic “pop” sound', 'It smells like rotten eggs', 'It extinguishes the candle silently'],
        correctIndex: 1,
        explanation: 'Hydrogen gas is combustible and produces a distinct “pop” sound when ignited near a burning splint or candle.',
      },
      {
        id: 'h2-2',
        question: 'Why does the reaction test tube feel warm when zinc reacts with dilute sulphuric acid?',
        options: ['It is an endothermic reaction', 'It is an exothermic reaction releasing heat', 'Glass absorbs cold from water', 'Soap cools the surrounding air'],
        correctIndex: 1,
        explanation: 'Acid–metal single displacement reactions release thermal energy, raising the temperature of the flask.',
      },
    ],
  },
  {
    id: 'chem-steam',
    discipline: 'chemistry',
    chapter: 'Ch 3: Metals & Non-Metals',
    title: 'Action of Steam on Heated Metal',
    shortTitle: 'Steam + Metal',
    subtitle: 'NCERT Activity 3.10 for metals like Fe, Al, and Zn that react only with steam.',
    boardWeightHint: 'High-yield metals reactivity setup & balanced equation (3Fe + 4H₂O → Fe₃O₄ + 4H₂).',
    viewBox: '0 0 460 250',
    parts: [
      { id: 'wool', label: 'Glass Wool Soaked in Water', x: 86, y: 92, labelX: 16, labelY: 36, anchor: 'start', role: 'Gentle heating converts absorbed water into continuous dry steam.' },
      { id: 'metal', label: 'Metal Sample (Fe / Zn / Al)', x: 184, y: 96, labelX: 196, labelY: 36, anchor: 'middle', role: 'Reacts with passing steam to form metal oxide and hydrogen gas.' },
      { id: 'burner', label: 'Bunsen Burner', x: 184, y: 186, labelX: 184, labelY: 232, anchor: 'middle', role: 'Heats the metal red-hot so steam oxidises the metal surface rapidly.' },
      { id: 'tube', label: 'Delivery Tube', x: 294, y: 112, labelX: 300, labelY: 36, anchor: 'middle', role: 'Transfers evolved H₂ gas beneath the inverted gas jar in the water trough.' },
      { id: 'gasjar', label: 'Collected H₂ Gas (Downward Disp.)', x: 374, y: 84, labelX: 444, labelY: 168, anchor: 'end', role: 'H₂ is insoluble in water and pushes water downward as it collects at the top.' },
    ],
    mcqs: [
      {
        id: 'stm-1',
        question: 'Which balanced equation correctly represents the reaction of heated iron (Fe) with steam?',
        options: ['Fe + H₂O → FeO + H₂', '3Fe + 4H₂O → Fe₃O₄ + 4H₂', '2Fe + 2H₂O → 2FeOH + H₂', 'Fe + 2H₂O → Fe(OH)₂ + H₂'],
        correctIndex: 1,
        explanation: 'Iron reacts with steam (not cold or hot water) to produce magnetic iron oxide (Fe₃O₄) and hydrogen gas.',
      },
      {
        id: 'stm-2',
        question: 'Why is hydrogen gas collected over water in an inverted jar?',
        options: ['It dissolves completely in water', 'It is practically insoluble in water and lighter than air', 'It reacts violently with glass', 'It condenses into ice'],
        correctIndex: 1,
        explanation: 'Because H₂ is insoluble in water, it bubbles cleanly upward and collects by downward displacement of water.',
      },
    ],
  },
];
