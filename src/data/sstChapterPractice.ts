import type { MapLocationPin } from '../types/boardmate';

export interface SstChapterMcq {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  isMapQuestion?: boolean;
  isAiFresh?: boolean;
}

export interface SstChapterQa {
  q: string;
  a: string;
  marks: '2M' | '3M' | '5M';
  isAiFresh?: boolean;
}

export interface SstChapterPracticeData {
  mcqs: SstChapterMcq[];
  shortQas: SstChapterQa[];
  mapFilterLabel?: string;
  mapPinFilter?: (pin: MapLocationPin) => boolean;
}

export const SST_CHAPTER_PRACTICE: Record<string, SstChapterPracticeData> = {
  // HISTORY
  'sst-h1': {
    mcqs: [
      {
        id: 'h1-1',
        question: 'Who hosted the Congress of Vienna in 1815?',
        options: ['Giuseppe Mazzini', 'Duke Metternich', 'Otto von Bismarck', 'Napoleon Bonaparte'],
        correctIndex: 1,
        explanation: 'Austrian Chancellor Duke Metternich hosted the 1815 Congress of Vienna to restore monarchies and a conservative order in Europe.',
      },
      {
        id: 'h1-2',
        question: 'Which Italian revolutionary founded the secret society "Young Italy"?',
        options: ['Count Cavour', 'Victor Emmanuel II', 'Giuseppe Mazzini', 'Giuseppe Garibaldi'],
        correctIndex: 2,
        explanation: 'Giuseppe Mazzini founded Young Italy in Marseilles and Young Europe in Berne to promote a unified Italian republic.',
      },
      {
        id: 'h1-3',
        question: 'Which allegorical female figure represented the German nation?',
        options: ['Marianne', 'Germania', 'Britannia', 'Europa'],
        correctIndex: 1,
        explanation: 'Germania wore a crown of oak leaves (symbolising heroism) and represented the German nation; Marianne represented France.',
      },
    ],
    shortQas: [
      {
        q: 'Briefly explain the role of Otto von Bismarck in the unification of Germany (1864–1871).',
        a: 'As Chief Minister of Prussia, Bismarck used the Prussian army and bureaucracy in three wars over seven years against Denmark, Austria, and France. Prussia won all three, leading to the proclamation of King William I as German Emperor at Versailles in January 1871.',
        marks: '3M',
      },
      {
        q: 'Why did the Balkan region become a source of serious nationalist tension in Europe after 1871?',
        a: 'The Balkans had deep ethnic and geographical diversity under the declining Ottoman Empire. Spread of romantic nationalism made Slavic groups demand independence, while rival big powers (Russia, Germany, England, Austro-Hungary) competed for control, triggering WWI.',
        marks: '3M',
      },
    ],
  },
  'sst-h2': {
    mapFilterLabel: 'Nationalism in India (8 Pins)',
    mapPinFilter: (p) => p.category === 'History',
    mcqs: [
      {
        id: 'h2-1',
        question: 'Where did Mahatma Gandhi organise his first Satyagraha in India in 1917?',
        options: ['Kheda', 'Champaran', 'Ahmedabad', 'Amritsar'],
        correctIndex: 1,
        explanation: 'In 1917, Gandhiji travelled to Champaran (Bihar) to inspire peasants struggling against the oppressive Tinkathia indigo plantation system.',
      },
      {
        id: 'h2-2',
        question: 'The Poona Pact of September 1932 was signed between Mahatma Gandhi and:',
        options: ['Muhammad Ali Jinnah', 'Dr. B.R. Ambedkar', 'Lord Irwin', 'Jawaharlal Nehru'],
        correctIndex: 1,
        explanation: 'The Poona Pact gave the Depressed Classes reserved seats in provincial and central legislative councils, voted in by the general electorate.',
      },
      {
        id: 'h2-3',
        question: 'At which INC session was the demand for "Purna Swaraj" (Complete Independence) formalised in December 1929?',
        options: ['Calcutta', 'Nagpur', 'Lahore', 'Madras'],
        correctIndex: 2,
        explanation: 'Under the presidency of Jawaharlal Nehru in December 1929, the Lahore Session declared Purna Swaraj and fixed 26 January 1930 as Independence Day.',
      },
      {
        id: 'h2-map-1',
        question: 'On the India map, which coastal place in Gujarat is marked as the endpoint of Gandhiji’s 1930 Salt March?',
        options: ['Kheda', 'Dandi', 'Kandla', 'Ahmedabad'],
        correctIndex: 1,
        explanation: 'Dandi (south Gujarat coast) is where Gandhiji broke the Salt Law on 6 April 1930, launching the Civil Disobedience Movement.',
        isMapQuestion: true,
      },
      {
        id: 'h2-map-2',
        question: 'Identify the city in Maharashtra that hosted the December 1920 INC Session where Non-Cooperation was formally adopted:',
        options: ['Calcutta', 'Nagpur', 'Madras', 'Amritsar'],
        correctIndex: 1,
        explanation: 'The December 1920 annual session was held at Nagpur (Maharashtra); the special September 1920 session was held at Calcutta (West Bengal).',
        isMapQuestion: true,
      },
    ],
    shortQas: [
      {
        q: 'Why did Gandhiji choose salt as a powerful symbol during the Civil Disobedience Movement?',
        a: 'Salt was an essential item consumed by both rich and poor alike. The tax on salt and government monopoly revealed the most oppressive face of British rule, uniting all sections of Indian society in one nationwide protest.',
        marks: '3M',
      },
      {
        q: 'Why did the Non-Cooperation Movement gradually slow down in the cities?',
        a: 'Khadi cloth was more expensive than mill-made British cloth, so poor people could not boycott foreign cloth for long. Also, alternative Indian schools, colleges, and courts were slow to come up, forcing students and lawyers to return.',
        marks: '3M',
      },
    ],
    },
  'sst-h3': {
    mcqs: [
      {
        id: 'h3-1',
        question: 'Which crop introduced from the Americas saved millions of poor people in Ireland before the Great Famine of the 1840s?',
        options: ['Wheat', 'Potato', 'Coffee', 'Sugarcane'],
        correctIndex: 1,
        explanation: 'The humble potato came from the Americas and became Europe’s staple crop for the poor, improving nutrition and lifespan.',
      },
      {
        id: 'h3-2',
        question: 'What were the Silk Routes primarily famous for in the pre-modern world?',
        options: ['Only silk exports to Africa', 'Vibrant overland & maritime trade and cultural exchange', 'Only military invasions', 'European rail construction'],
        correctIndex: 1,
        explanation: 'Silk Routes linked Asia, Europe, and North Africa, carrying Chinese silk, Indian textiles and spices, gold/silver, as well as Buddhism, Christianity, and Islam.',
      },
      {
        id: 'h3-3',
        question: 'Which biological factor became the most powerful weapon in the Spanish conquest of America?',
        options: ['Gunpowder', 'Smallpox germs', 'Cannon balls', 'Steam ships'],
        correctIndex: 1,
        explanation: 'Due to long isolation, America’s original inhabitants had no immunity against European diseases like smallpox, which spread ahead of European armies.',
      },
    ],
    shortQas: [
      {
        q: 'State two examples showing that food offers long-distance cultural exchange in history.',
        a: 'Traders and travellers introduced new crops: noodles likely travelled west from China to become spaghetti, and potatoes, soya, groundnuts, maize, tomatoes, and chillies reached Europe and Asia after Columbus discovered the Americas.',
        marks: '2M',
      },
      {
        q: 'Why did the pre-modern world "shrink" greatly in the sixteenth century?',
        a: 'European sailors discovered a sea route to Asia and crossed the western ocean to America, connecting distant continents through direct maritime trade, precious metals (silver), crop exchange, and migration.',
        marks: '3M',
      },
    ],
  },
  'sst-h4': {
    mcqs: [
      {
        id: 'h4-1',
        question: 'Who developed the first-known mechanical printing press in Europe around 1448?',
        options: ['Martin Luther', 'Johann Gutenberg', 'Marco Polo', 'Erasmus'],
        correctIndex: 1,
        explanation: 'Johann Gutenberg developed the movable-type printing press in Strasbourg, Germany, printing about 180 copies of the Bible.',
      },
      {
        id: 'h4-2',
        question: 'The Vernacular Press Act of 1878 was modelled on:',
        options: ['French Civil Code', 'Irish Press Laws', 'Russian Censorship Act', 'American Bill of Rights'],
        correctIndex: 1,
        explanation: 'Modelled on the Irish Press Laws, the Vernacular Press Act gave the British government extensive rights to censor reports and editorials in the vernacular press.',
      },
      {
        id: 'h4-3',
        question: 'Who wrote the autobiography "Amar Jiban" (1876), the first full-length autobiography in Bengali?',
        options: ['Pandita Ramabai', 'Rashsundari Debi', 'Tarabai Shinde', 'Rokeya Sakhawat Hossein'],
        correctIndex: 1,
        explanation: 'Rashsundari Debi, a young married girl in a very orthodox household, learnt to read in secrecy in her kitchen and wrote Amar Jiban.',
      },
    ],
    shortQas: [
      {
        q: 'How did print culture create a new culture of religious debate in 16th-century Europe?',
        a: 'When Martin Luther wrote his Ninety-Five Theses (1517), printed copies spread rapidly across Europe, enabling ordinary people to read and question Church authority directly, triggering the Protestant Reformation.',
        marks: '3M',
      },
      {
        q: 'How did print help reformers in 19th-century India?',
        a: 'Print allowed intense public debates on widow immolation, monotheism, and caste discrimination. Newspapers like Sambad Kaumudi (Rammohun Roy) and books like Gulamgiri (Jyotiba Phule) spread reformist ideas widely among ordinary readers.',
        marks: '3M',
      },
    ],
  },

  // GEOGRAPHY
  'sst-g1': {
    mcqs: [
      {
        id: 'g1-1',
        question: 'Which soil is popularly known as "Regur soil" and is ideal for growing cotton?',
        options: ['Alluvial soil', 'Black soil', 'Laterite soil', 'Arid soil'],
        correctIndex: 1,
        explanation: 'Black soil (Regur soil) is rich in moisture-holding capacity and nutrients like calcium carbonate and potash, making it ideal for cotton.',
      },
      {
        id: 'g1-2',
        question: 'The Rio de Janeiro Earth Summit of 1992 adopted which declaration for sustainable development?',
        options: ['Kyoto Protocol', 'Agenda 21', 'Montreal Protocol', 'Paris Agreement'],
        correctIndex: 1,
        explanation: 'Agenda 21 was signed by world leaders at the 1992 UNCED Earth Summit to combat environmental damage, poverty, and disease through global cooperation.',
      },
      {
        id: 'g1-3',
        question: 'Which soil develops under high temperature and heavy rainfall due to intense leaching?',
        options: ['Alluvial soil', 'Laterite soil', 'Black soil', 'Mountain soil'],
        correctIndex: 1,
        explanation: 'Laterite soil forms in tropical and subtropical climates with alternate wet and dry seasons; after proper conservation, it supports tea, coffee, and cashew nuts.',
      },
    ],
    shortQas: [
      {
        q: 'Why is resource planning essential in a diverse country like India?',
        a: 'Resources are unevenly distributed: Jharkhand, Chhattisgarh, and MP are rich in minerals and coal, while Rajasthan has solar/wind energy but lacks water, and Ladakh is culturally rich but deficient in water and infrastructure.',
        marks: '3M',
      },
      {
        q: 'State three effective methods to control soil erosion in hilly and arid regions.',
        a: 'In hilly slopes: contour ploughing and terrace farming slow down water runoff. In arid/coastal areas: planting rows of trees (shelter belts) and strip cropping break wind force and stabilise sand dunes.',
        marks: '3M',
      },
    ],
  },
  'sst-g2': {
    mcqs: [
      {
        id: 'g2-1',
        question: 'In which year was "Project Tiger" launched in India?',
        options: ['1972', '1973', '1980', '1991'],
        correctIndex: 1,
        explanation: 'Project Tiger was launched in 1973 to save the endangered tiger population and preserve biodiversity across national parks.',
      },
      {
        id: 'g2-2',
        question: 'Which forests are regarded as the most valuable for conservation of forest and wildlife resources?',
        options: ['Unclassed forests', 'Reserved forests', 'Protected forests', 'Private plantations'],
        correctIndex: 1,
        explanation: 'More than half of India’s total forest land is declared Reserved Forests, which enjoy the highest level of legal protection.',
      },
      {
        id: 'g2-3',
        question: 'The "Chipko Movement" in the Himalayas is famous for:',
        options: ['Promoting chemical pesticides', 'Resisting deforestation through community action', 'Building large concrete dams', 'Mining limestone'],
        correctIndex: 1,
        explanation: 'The Chipko Movement successfully resisted deforestation in several areas and showed that community afforestation with indigenous species can succeed.',
      },
    ],
    shortQas: [
      {
        q: 'Differentiate briefly between Reserved, Protected, and Unclassed forests.',
        a: 'Reserved forests (>50% area) are most valuable for conservation; Protected forests (~1/3 area) are shielded from further depletion; Unclassed forests belong to both government and private/community owners.',
        marks: '3M',
      },
      {
        q: 'What is Joint Forest Management (JFM)?',
        a: 'Started formally in Odisha in 1988, JFM involves local village communities in protecting and restoring degraded forest land in return for non-timber forest produce and a share in timber.',
        marks: '2M',
      },
    ],
  },
  'sst-g3': {
    mapFilterLabel: 'Major Dams (8 Pins)',
    mapPinFilter: (p) => p.subType === 'Major Dam',
    mcqs: [
      {
        id: 'g3-1',
        question: 'On which river is the Hirakud Dam built?',
        options: ['Satluj', 'Mahanadi', 'Krishna', 'Narmada'],
        correctIndex: 1,
        explanation: 'Hirakud Dam in Odisha is built across the Mahanadi River and is the longest earthen dam in India.',
      },
      {
        id: 'g3-2',
        question: 'In which Indian state is the 200-year-old "Bamboo Drip Irrigation" system practised?',
        options: ['Rajasthan', 'Meghalaya', 'Tamil Nadu', 'Kerala'],
        correctIndex: 1,
        explanation: 'In Meghalaya, farmers tap stream and spring water using split bamboo pipes to deliver water drop by drop directly to plant roots.',
      },
      {
        id: 'g3-3',
        question: 'Which is the first state in India to make rooftop rainwater harvesting compulsory for all houses?',
        options: ['Gujarat', 'Tamil Nadu', 'Rajasthan', 'Karnataka'],
        correctIndex: 1,
        explanation: 'Tamil Nadu made rooftop rainwater harvesting structures mandatory for every house, with legal provisions to punish defaulters.',
      },
      {
        id: 'g3-map-1',
        question: 'On the outline map of India, Salal Dam is located on the Chenab River in which State / UT?',
        options: ['Himachal Pradesh', 'Uttarakhand', 'Jammu & Kashmir', 'Punjab'],
        correctIndex: 2,
        explanation: 'Salal Dam is a hydroelectric project built on the Chenab River in Reasi district, Jammu & Kashmir.',
        isMapQuestion: true,
      },
      {
        id: 'g3-map-2',
        question: 'Which major dam shown on the India map is built on the Bhagirathi River in Uttarakhand?',
        options: ['Bhakra Nangal', 'Tehri Dam', 'Rana Pratap Sagar', 'Sardar Sarovar'],
        correctIndex: 1,
        explanation: 'Tehri Dam in Uttarakhand is the highest dam in India, situated on the Bhagirathi River.',
        isMapQuestion: true,
      },
    ],
    shortQas: [
      {
        q: 'Why did Jawaharlal Nehru call multipurpose river dams the "temples of modern India"?',
        a: 'They integrated agricultural development and rapid industrialisation by providing irrigation, hydroelectric power, flood control, inland navigation, and water supply simultaneously.',
        marks: '2M',
      },
      {
        q: 'State two ecological or social disadvantages of large multipurpose dams.',
        a: 'Regulating and damming rivers causes excessive sedimentation and harms aquatic habitats/migration. Large reservoirs submerge existing vegetation and soil and displace thousands of local communities.',
        marks: '3M',
      },
    ],
  },
  'sst-g4': {
    mcqs: [
      {
        id: 'g4-1',
        question: 'Which of the following is a Rabi (winter) crop in India?',
        options: ['Paddy (Rice)', 'Wheat', 'Maize', 'Cotton'],
        correctIndex: 1,
        explanation: 'Wheat, barley, peas, gram, and mustard are Rabi crops sown in October–December and harvested in April–June.',
      },
      {
        id: 'g4-2',
        question: 'Which leguminous crop helps restore soil fertility by fixing nitrogen from the air?',
        options: ['Jowar', 'Pulses (Dal)', 'Sugarcane', 'Rubber'],
        correctIndex: 1,
        explanation: 'Pulses (except arhar) are leguminous crops that fix atmospheric nitrogen, so they are grown in rotation with other crops.',
      },
      {
        id: 'g4-3',
        question: 'Slash-and-burn agriculture in North-Eastern states (Assam, Meghalaya, Mizoram) is known as:',
        options: ['Milpa', 'Jhumming', 'Roca', 'Ladang'],
        correctIndex: 1,
        explanation: 'Primitive subsistence farming is called Jhumming in North-East India, Bewar/Dahiya in MP, and Milpa in Mexico.',
      },
    ],
    shortQas: [
      {
        q: 'State the ideal geographical conditions required for growing Rice (Paddy).',
        a: 'Rice is a Kharif crop requiring high temperature (above 25°C), high humidity, and annual rainfall above 100 cm. In areas of lower rainfall, it grows with assured canal/tubewell irrigation.',
        marks: '2M',
      },
      {
        q: 'Differentiate between Intensive Subsistence Farming and Commercial Farming.',
        a: 'Intensive subsistence uses small landholdings, high labour, and biochemical inputs to feed the family in densely populated regions. Commercial farming uses large fields, HYV seeds, chemical fertilisers, and machinery mainly for market sale.',
        marks: '3M',
      },
    ],
  },
  'sst-g5': {
    mapFilterLabel: 'Nuclear Plants (4 Pins)',
    mapPinFilter: (p) => p.subType === 'Nuclear Power Station',
    mcqs: [
      {
        id: 'g5-1',
        question: 'Which mineral is the main raw material for aluminium and is mined heavily at Panchpatmali (Odisha)?',
        options: ['Iron ore', 'Bauxite', 'Mica', 'Limestone'],
        correctIndex: 1,
        explanation: 'Bauxite is a clay-like substance from which alumina and later aluminium are extracted; Odisha is India’s largest producer.',
      },
      {
        id: 'g5-2',
        question: 'Which energy source is classified as both conventional AND non-renewable?',
        options: ['Solar energy', 'Coal', 'Tidal energy', 'Wind power'],
        correctIndex: 1,
        explanation: 'Coal, petroleum, and natural gas are conventional fossil fuels that take millions of years to form and cannot be quickly replenished.',
      },
      {
        id: 'g5-3',
        question: 'India’s oldest commercial nuclear power station is located at:',
        options: ['Kalpakkam', 'Tarapur', 'Kudankulam', 'Narora'],
        correctIndex: 1,
        explanation: 'Tarapur Atomic Power Station in Maharashtra on the Konkan coast is India’s first commercial nuclear plant.',
        isMapQuestion: true,
      },
      {
        id: 'g5-map-2',
        question: 'On the India map, which nuclear power station is located in Uttar Pradesh along the Ganga bank?',
        options: ['Kakrapara', 'Narora', 'Kalpakkam', 'Tarapur'],
        correctIndex: 1,
        explanation: 'Narora Nuclear Power Station lies in Bulandshahr district, western Uttar Pradesh. Kakrapara is in Gujarat and Kalpakkam is in Tamil Nadu.',
        isMapQuestion: true,
      },
    ],
    shortQas: [
      {
        q: 'Why is conservation of mineral resources urgent today?',
        a: 'Minerals are finite, non-renewable, and take millions of years to form. Rapid extraction raises mining costs and degrades ore quality, so recycling metals, using substitutes, and improving technology are essential.',
        marks: '3M',
      },
      {
        q: 'Why do solar and wind energy have a bright future in India?',
        a: 'As a tropical country, India receives abundant sunlight year-round and has long coastal/arid wind corridors. They are renewable, clean, reduce fossil-fuel imports, and cut rural dependence on firewood.',
        marks: '2M',
      },
    ],
  },
  'sst-g6': {
    mapFilterLabel: 'Steel, Textile & Tech (5 Pins)',
    mapPinFilter: (p) =>
      p.subType === 'Iron & Steel Plant' ||
      p.subType === 'Software Technology Park' ||
      p.subType === 'Cotton Textile & Major Port',
    mcqs: [
      {
        id: 'g6-1',
        question: 'Which city is popularly known as the "Electronic Capital of India"?',
        options: ['Kanpur', 'Bengaluru', 'Kochi', 'Jaipur'],
        correctIndex: 1,
        explanation: 'Bengaluru in Karnataka is the leading Software Technology Park and Electronic Capital of India.',
      },
      {
        id: 'g6-2',
        question: 'Which public sector steel plant in Tamil Nadu is famous for stainless and alloy steel?',
        options: ['Bokaro', 'Bhilai', 'Salem', 'Durgapur'],
        correctIndex: 2,
        explanation: 'Salem Steel Plant in Tamil Nadu specialises in stainless and alloy steel (frequently featured in CBSE map work).',
        isMapQuestion: true,
      },
      {
        id: 'g6-3',
        question: 'Which of the following is an agro-based industry?',
        options: ['Iron & Steel', 'Cotton Textile', 'Aluminium Smelting', 'Cement'],
        correctIndex: 1,
        explanation: 'Cotton textile, jute, silk, sugar, and edible oil industries depend on agricultural raw materials.',
      },
      {
        id: 'g6-map-1',
        question: 'On the India map, Bhilai Steel Plant is located in which mineral-rich state?',
        options: ['Jharkhand', 'Chhattisgarh', 'Odisha', 'Karnataka'],
        correctIndex: 1,
        explanation: 'Bhilai Steel Plant is located in Durg district, Chhattisgarh, while Bokaro Steel Plant is in Jharkhand.',
        isMapQuestion: true,
      },
    ],
    shortQas: [
      {
        q: 'Why is the Chota Nagpur plateau region home to the maximum concentration of iron and steel industries?',
        a: 'It offers low-cost iron ore, high-grade raw materials in proximity, cheap labour from neighbouring states, and vast growth potential in the home market.',
        marks: '3M',
      },
      {
        q: 'State two steps industries can take to reduce freshwater pollution.',
        a: 'Minimising water use by reusing and recycling in successive stages, harvesting rainwater, and treating hot water and effluents (primary, secondary, tertiary) before releasing them into rivers.',
        marks: '2M',
      },
    ],
  },
  'sst-g7': {
    mapFilterLabel: 'Sea Ports & Airport (6 Pins)',
    mapPinFilter: (p) =>
      p.subType === 'Major Sea Port' ||
      p.subType === 'International Airport' ||
      p.subType === 'Cotton Textile & Major Port',
    mcqs: [
      {
        id: 'g7-1',
        question: 'Which is the deepest landlocked and well-protected sea port on India’s east coast?',
        options: ['Kandla', 'Visakhapatnam', 'Kochi', 'Mumbai'],
        correctIndex: 1,
        explanation: 'Visakhapatnam in Andhra Pradesh is the deepest landlocked and well-protected port, originally developed for iron ore exports.',
        isMapQuestion: true,
      },
      {
        id: 'g7-2',
        question: 'Which tidal port was developed first after Independence to ease pressure on Mumbai port?',
        options: ['Kandla (Deendayal)', 'Marmagao', 'Kochi', 'Tuticorin'],
        correctIndex: 0,
        explanation: 'Kandla in Kachchh (Gujarat) was the first port developed soon after Independence following the loss of Karachi port.',
        isMapQuestion: true,
      },
      {
        id: 'g7-3',
        question: 'Meenambakkam International Airport serves which major Indian city?',
        options: ['Bengaluru', 'Kochi', 'Chennai', 'Hyderabad'],
        correctIndex: 2,
        explanation: 'Meenambakkam (Chennai International Airport) is the key international aviation gateway of Tamil Nadu.',
        isMapQuestion: true,
      },
      {
        id: 'g7-map-4',
        question: 'Which subsidiary riverine port in West Bengal was developed to decongest Kolkata port?',
        options: ['Paradip', 'Haldia', 'Kochi', 'Visakhapatnam'],
        correctIndex: 1,
        explanation: 'Haldia Port sits near the Hooghly estuary in West Bengal as a subsidiary port to Kolkata.',
        isMapQuestion: true,
      },
    ],
    shortQas: [
      {
        q: 'Why is Kochi port geographically special?',
        a: 'Located in Kerala in the extreme south-west, Kochi lies at the entrance of a lagoon with a natural harbour.',
        marks: '2M',
      },
      {
        q: 'Remembering the 5 board ports & airport for this chapter:',
        a: 'West Coast: Kandla (Gujarat), Mumbai (Maharashtra), Kochi (Kerala). East Coast: Visakhapatnam (Andhra Pradesh), Meenambakkam / Chennai (Tamil Nadu).',
        marks: '2M',
      },
    ],
  },

  // POLITICAL SCIENCE
  'sst-p1': {
    mcqs: [
      {
        id: 'p1-1',
        question: 'Which country followed the policy of Majoritarianism through the Sinhala Only Act of 1956?',
        options: ['Belgium', 'Sri Lanka', 'Switzerland', 'India'],
        correctIndex: 1,
        explanation: 'Sri Lanka passed an Act in 1956 recognising Sinhala as the only official language, alienating Sri Lankan Tamils and leading to civil war.',
      },
      {
        id: 'p1-2',
        question: 'In Belgium, which government handles cultural, educational, and language-related issues?',
        options: ['Military junta', 'Community Government', 'Supreme Court', 'Municipal Council'],
        correctIndex: 1,
        explanation: 'Belgium’s Community Government is elected by Dutch, French, and German-speaking communities separately to preserve harmony.',
      },
      {
        id: 'p1-3',
        question: 'Sharing of power among legislature, executive, and judiciary is known as:',
        options: ['Vertical division', 'Horizontal distribution', 'Coalition sharing', 'Unitary rule'],
        correctIndex: 1,
        explanation: 'Horizontal power-sharing keeps all three organs at the same level, creating a system of checks and balances.',
      },
    ],
    shortQas: [
      {
        q: 'Differentiate between Prudential and Moral reasons for power-sharing.',
        a: 'Prudential reasons stress better outcomes (reducing social conflict and ensuring political stability). Moral reasons stress that power-sharing is the very spirit of democracy because people have a right to be consulted.',
        marks: '3M',
      },
    ],
  },
  'sst-p2': {
    mcqs: [
      {
        id: 'p2-1',
        question: 'Subjects like Police, Trade, Commerce, and Agriculture belong to which list in India?',
        options: ['Union List', 'State List', 'Concurrent List', 'Residuary Subjects'],
        correctIndex: 1,
        explanation: 'The State List contains subjects of state and local importance where State Governments alone can normally make laws.',
      },
      {
        id: 'p2-2',
        question: 'Which body acts as an umpire to settle constitutional disputes between Union and State governments?',
        options: ['Election Commission', 'Supreme Court of India', 'NITI Aayog', 'Finance Commission'],
        correctIndex: 1,
        explanation: 'The Supreme Court and High Courts have the power to interpret the Constitution and settle centre-state disputes.',
      },
      {
        id: 'p2-3',
        question: 'India is an example of which type of federation?',
        options: ['Coming together federation', 'Holding together federation', 'Confederation', 'Unitary state'],
        correctIndex: 1,
        explanation: 'In holding together federations (India, Spain, Belgium), a large country divides power between constituent states and the central government.',
      },
    ],
    shortQas: [
      {
        q: 'Mention three key steps taken by the 1992 Constitutional Amendment to strengthen Decentralisation.',
        a: 'Regular local elections became mandatory; seats were reserved for SCs, STs, OBCs and at least one-third for women; State Election Commissions were created; and states must share some powers and revenue with local bodies.',
        marks: '3M',
      },
    ],
  },
  'sst-p3': {
    mcqs: [
      {
        id: 'p3-1',
        question: 'The Nari Shakti Vandan Adhiniyam (2023) provides what share of reserved seats for women in Lok Sabha and State Assemblies?',
        options: ['25%', '33% (one-third)', '50%', '15%'],
        correctIndex: 1,
        explanation: 'The Act reserves one-third (33%) of seats for women in the Lok Sabha, State Legislative Assemblies, and Delhi Assembly.',
      },
      {
        id: 'p3-2',
        question: 'Which constitutional provision makes India a secular state?',
        options: ['Official national religion', 'No official religion & freedom to profess any faith', 'Mandatory religious tax', 'Ban on minority schools'],
        correctIndex: 1,
        explanation: 'India has no official religion, guarantees freedom to profess, practise and propagate any religion, and prohibits discrimination on religious grounds.',
      },
      {
        id: 'p3-3',
        question: 'A person who believes in equal rights and opportunities for women and men is called a:',
        options: ['Communalist', 'Feminist', 'Casteist', 'Autocrat'],
        correctIndex: 1,
        explanation: 'Feminist movements demand equality in personal, family, political, and professional life for women and men.',
      },
    ],
    shortQas: [
      {
        q: 'How does communalism pose a threat to Indian democracy?',
        a: 'Communal politics sees followers of one religion as superior or incompatible with others, risking majoritarian dominance, stereotypes, and violent riots—which weakens secular unity and equal citizenship.',
        marks: '3M',
      },
    ],
  },
  'sst-p4': {
    mcqs: [
      {
        id: 'p4-1',
        question: 'What is meant by "defection" in Indian politics?',
        options: ['Voting secretly', 'Changing party allegiance after winning an election', 'Forming a coalition before polls', 'Campaigning door to door'],
        correctIndex: 1,
        explanation: 'Defection occurs when an elected representative leaves the party on whose ticket they were elected to join another party, often for reward.',
      },
      {
        id: 'p4-2',
        question: 'To be recognised as a National Party by the Election Commission, a party must win at least 6% of total votes in Lok Sabha/4 State Assembly polls and win:',
        options: ['2 Lok Sabha seats', '4 Lok Sabha seats', '10 Lok Sabha seats', '15 Lok Sabha seats'],
        correctIndex: 1,
        explanation: 'A National Party secures at least 6% valid votes in Lok Sabha or four states’ Assembly elections and wins at least 4 seats in the Lok Sabha.',
      },
      {
        id: 'p4-3',
        question: 'Which country has a classic Two-Party System?',
        options: ['India', 'China', 'USA / UK', 'Pakistan'],
        correctIndex: 2,
        explanation: 'Both the USA and the UK operate two-party systems where power usually alternates between two main political parties.',
      },
    ],
    shortQas: [
      {
        q: 'Suggest three effective reforms to improve political parties in India.',
        a: 'Strictly enforce the anti-defection law; require mandatory affidavits disclosing criminal cases and property details; mandate internal organisational elections; and consider state funding of elections to curb money power.',
        marks: '3M',
      },
    ],
  },
  'sst-p5': {
    mcqs: [
      {
        id: 'p5-1',
        question: 'What makes a democratic government "legitimate"?',
        options: ['It rules by military force', 'It is the people’s own elected government', 'It bans opposition parties', 'It avoids public debate'],
        correctIndex: 1,
        explanation: 'Even if slow or less efficient, a democratic government enjoys overwhelming popular support because it is elected by the citizens themselves.',
      },
      {
        id: 'p5-2',
        question: 'Transparency in a democratic government means citizens have the right to:',
        options: ['Examine the process of decision-making', 'Ignore all laws', 'Appoint judges directly', 'Print currency'],
        correctIndex: 0,
        explanation: 'Decisions follow proper norms and procedures, and laws like the Right to Information (RTI) let citizens verify how decisions were made.',
      },
      {
        id: 'p5-3',
        question: 'Why does democratic decision-making often take longer than dictatorship?',
        options: ['Leaders refuse to meet', 'It relies on deliberation and negotiation', 'Courts forbid voting', 'Media shuts down'],
        correctIndex: 1,
        explanation: 'Democracies follow consultation and procedures, making decisions slower to pass—but more widely accepted and effective.',
      },
    ],
    shortQas: [
      {
        q: 'How does democracy uphold the dignity and freedom of citizens?',
        a: 'It legally recognises equal status for women and historically disadvantaged castes, giving them the moral and legal right to challenge discrimination—something non-democratic regimes cannot guarantee.',
        marks: '3M',
      },
    ],
  },

  // ECONOMICS
  'sst-e1': {
    mcqs: [
      {
        id: 'e1-1',
        question: 'Which organisation publishes the Human Development Report (HDI) comparing health, education, and per capita income?',
        options: ['World Bank', 'UNDP', 'IMF', 'WTO'],
        correctIndex: 1,
        explanation: 'The United Nations Development Programme (UNDP) compares countries using education, health status, and per capita income—not income alone.',
      },
      {
        id: 'e1-2',
        question: 'What does Sustainable Development require regarding groundwater and crude oil?',
        options: ['Rapid extraction today', 'Wise use without compromising future generations', 'Stopping all farming', 'Ignoring pollution costs'],
        correctIndex: 1,
        explanation: 'Sustainable development balances present economic needs with preserving renewable and non-renewable resources for the future.',
      },
      {
        id: 'e1-3',
        question: 'Body Mass Index (BMI) is calculated by dividing weight (kg) by:',
        options: ['Height in cm', 'Square of height in metres', 'Age in years', 'Half of height in metres'],
        correctIndex: 1,
        explanation: 'BMI = Weight (kg) / [Height (m)]². A BMI below 18.5 suggests undernourishment in adults.',
      },
    ],
    shortQas: [
      {
        q: 'Why is "Per Capita Income" alone not a completely satisfactory indicator of development?',
        a: 'Average income hides income inequality and ignores vital non-material goals such as public healthcare, clean air, literacy, infant mortality rate, and personal security.',
        marks: '3M',
      },
    ],
  },
  'sst-e2': {
    mcqs: [
      {
        id: 'e2-1',
        question: 'When calculating GDP, only the value of FINAL goods and services is counted to avoid:',
        options: ['Tax evasion', 'Double counting', 'Deflation', 'Inflation'],
        correctIndex: 1,
        explanation: 'Final goods already include the value of intermediate goods (like wheat and flour inside a biscuit), preventing double counting.',
      },
      {
        id: 'e2-2',
        question: 'How many days of guaranteed wage employment per year does MGNREGA (2005) promise rural households?',
        options: ['50 days', '100 days', '150 days', '200 days'],
        correctIndex: 1,
        explanation: 'Under the Right to Work (MGNREGA 2005), eligible rural households are guaranteed 100 days of employment in a year, or unemployment allowance.',
      },
      {
        id: 'e2-3',
        question: 'Which sector is the largest contributor to India’s GDP today?',
        options: ['Primary sector', 'Secondary sector', 'Tertiary sector', 'Unorganised sector only'],
        correctIndex: 2,
        explanation: 'Since 1973, the tertiary (service) sector has grown fastest due to rising basic services, IT, transport, banking, and trade.',
      },
    ],
    shortQas: [
      {
        q: 'Distinguish between the Organised and Unorganised sectors.',
        a: 'Organised sector jobs are registered with the government, offer fixed hours, paid leave, job security, and provident fund. Unorganised jobs are small/scattered with low wages, no job security, and irregular hours.',
        marks: '3M',
      },
    ],
  },
  'sst-e3': {
    mcqs: [
      {
        id: 'e3-1',
        question: 'Why is money preferred over the barter system?',
        options: ['It eliminates double coincidence of wants', 'It makes goods free', 'It ends inflation', 'It stops banks from charging interest'],
        correctIndex: 0,
        explanation: 'By acting as an intermediate medium of exchange, money removes the need for both parties to want exactly what the other offers.',
      },
      {
        id: 'e3-2',
        question: 'Deposits in bank accounts that can be withdrawn on demand via cheque or ATM are called:',
        options: ['Fixed deposits', 'Demand deposits', 'Collateral', 'Recurring bonds'],
        correctIndex: 1,
        explanation: 'Since demand deposits can be withdrawn whenever required and settled via cheque without cash, they serve as modern money.',
      },
      {
        id: 'e3-3',
        question: 'What is the main source of income for commercial banks?',
        options: ['Printing currency notes', 'Difference between interest charged on loans and paid on deposits', 'Collecting income tax', 'Selling farm land'],
        correctIndex: 1,
        explanation: 'Banks charge a higher interest rate on loans to borrowers than the interest rate they offer to depositors.',
      },
    ],
    shortQas: [
      {
        q: 'Explain the role of Self-Help Groups (SHGs) in empowering rural women.',
        a: 'SHGs pool small savings of 15–20 women to give timely loans at reasonable interest without collateral. They help women become self-reliant and also discuss social issues like health, nutrition, and domestic violence.',
        marks: '3M',
      },
    ],
  },
  'sst-e4': {
    mcqs: [
      {
        id: 'e4-1',
        question: 'Removal of trade barriers and restrictions set by the government is known as:',
        options: ['Nationalisation', 'Liberalisation', 'Privatisation', 'Rationing'],
        correctIndex: 1,
        explanation: 'Liberalisation reduces tariffs, quotas, and restrictions on imports/exports, allowing businesses to compete freely across borders.',
      },
      {
        id: 'e4-2',
        question: 'Which two factors have most rapidly enabled globalisation over recent decades?',
        options: ['Technology (IT & transport) and Liberalisation', 'Barter trade and tariffs', 'Manual typing and bullock carts', 'Closed borders and quotas'],
        correctIndex: 0,
        explanation: 'Containerisation, air freight, internet/telecommunications, and liberalisation of trade/investment barriers rapidly interconnected global markets.',
      },
      {
        id: 'e4-3',
        question: 'Which international organisation aims to liberalise international trade and set rules among member countries?',
        options: ['World Bank', 'WTO', 'UNICEF', 'WHO'],
        correctIndex: 1,
        explanation: 'The World Trade Organisation (WTO) establishes global trade rules and mediates trade disputes among member nations.',
      },
    ],
    shortQas: [
      {
        q: 'How has improvement in information technology and transport accelerated globalisation?',
        a: 'Containers cut port handling costs and speed up shipping; cheaper air transport moved goods faster; and satellites, internet, and mobile networks let MNCs coordinate design, customer care, and payments worldwide in real time.',
        marks: '3M',
      },
    ],
  },
};
