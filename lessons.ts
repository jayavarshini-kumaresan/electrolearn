import type { LearningPath, LessonData } from '../types/electolearn';

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'path-foundations',
    title: 'Electrical Foundations',
    subtitle: 'Charge, current, voltage, resistance, and DC circuits from zero.',
    difficulty: 'Beginner',
    estimatedHours: 4,
    lessonIds: [
      'lesson-what-is-electricity',
      'lesson-current-flow',
      'lesson-voltage-potential',
      'lesson-series-parallel',
    ],
    description:
      'Start here if you are new to Electrical Engineering. Build clear intuition for how electrons move, what pushes them, and how basic circuits behave.',
  },
  {
    id: 'path-reactive-ac',
    title: 'Passive Dynamics & AC Systems',
    subtitle: 'Capacitors, inductors, magnetic fields, and alternating waveforms.',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    lessonIds: [
      'lesson-capacitor-charging',
      'lesson-inductor-magnetic',
      'lesson-ac-vs-dc',
    ],
    description:
      'Move beyond steady DC into time-varying signals, RC charging curves, magnetic energy storage, RMS values, and AC phase.',
  },
  {
    id: 'path-semiconductors',
    title: 'Semiconductors & Digital Logic',
    subtitle: 'Diodes, BJTs, switching, amplification, and logic gates.',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    lessonIds: [
      'lesson-diode-operation',
      'lesson-transistor-switch',
      'lesson-logic-gates',
    ],
    description:
      'Understand PN junctions, forward/reverse bias, how transistors switch and amplify signals, and how binary logic gates compute.',
  },
];

export const LESSONS: LessonData[] = [
  {
    id: 'lesson-what-is-electricity',
    pathId: 'path-foundations',
    order: 1,
    title: 'What is Electricity & Electric Charge?',
    difficulty: 'Beginner',
    durationMinutes: 12,
    category: 'Electrical Fundamentals',
    keywords: ['electricity', 'charge', 'electron', 'proton', 'atom', 'coulomb', 'free electrons'],
    introduction:
      'Every smartphone, electric motor, and power grid relies on one physical property of matter: electric charge. Before analyzing circuits, we must understand what sits inside a copper wire.',
    definition:
      'Electricity is the set of physical phenomena associated with the presence and motion of matter that carries electric charge (Q, measured in Coulombs).',
    explanation: [
      'All matter is made of atoms containing a central nucleus (positively charged protons and neutral neutrons) surrounded by negatively charged electrons.',
      'In metals such as copper and aluminum, the outermost electrons are loosely held. Thermal energy at room temperature frees them to drift among atoms—these are called free electrons.',
      'Insulators such as glass, rubber, and PVC hold their outer electrons tightly, leaving almost no free charge carriers to move when an electric field is applied.',
      'When charges are separated, they exert forces on each other: like charges repel, and opposite charges attract.',
    ],
    animationKind: 'current-flow',
    animationCaption: 'Interactive atomic lattice and free-electron drift when an electric field is applied.',
    formulas: [
      {
        expression: 'Q = n × e',
        units: 'Coulomb (C)',
        description: 'Total charge equals number of electrons n times elementary charge e (1.602 × 10⁻¹⁹ C).',
      },
      {
        expression: '1 C ≈ 6.24 × 10¹⁸ electrons',
        units: 'Coulomb (C)',
        description: 'One Coulomb represents roughly 6.24 quintillion elementary charges.',
      },
    ],
    realWorldExamples: [
      'Copper house wiring uses loosely bound valence electrons to carry energy with very low resistance.',
      'Rubber glove insulation blocks free charge movement to protect electrical technicians.',
    ],
    practicalApplications: [
      'Selecting copper vs aluminum conductors in power distribution cables.',
      'Electrostatic discharge (ESD) wrist straps that safely equalize charge on electronics benches.',
    ],
    commonDoubts: [
      {
        question: 'Do electrons travel at the speed of light inside a wire?',
        answer:
          'No. Individual electrons drift slowly (fractions of a millimeter per second), while the electromagnetic energy wave propagates near the speed of light.',
      },
      {
        question: 'Is a copper wire negatively charged when current flows?',
        answer:
          'No. A current-carrying wire stays electrically neutral overall because each electron entering from one end is balanced by one leaving the other.',
      },
    ],
    relatedLessonIds: ['lesson-current-flow', 'lesson-voltage-potential'],
    quiz: [
      {
        id: 'q-elec-1',
        mode: 'Topic-wise MCQs',
        topicId: 'lesson-what-is-electricity',
        topicTitle: 'What is Electricity & Electric Charge?',
        difficulty: 'Beginner',
        question: 'What is the SI unit of electric charge (Q)?',
        options: ['Ampere (A)', 'Coulomb (C)', 'Volt (V)', 'Joule (J)'],
        correctIndex: 1,
        explanation: 'Electric charge Q is measured in Coulombs (C), named after Charles-Augustin de Coulomb.',
      },
      {
        id: 'q-elec-2',
        mode: 'Topic-wise MCQs',
        topicId: 'lesson-what-is-electricity',
        topicTitle: 'What is Electricity & Electric Charge?',
        difficulty: 'Beginner',
        question: 'Why are metals like copper good electrical conductors?',
        options: [
          'They contain extra protons that move freely',
          'Their outer valence electrons are loosely bound and free to move',
          'They have zero atomic mass',
          'They generate voltage internally without a source',
        ],
        correctIndex: 1,
        explanation: 'Metallic bonding creates a sea of delocalized free electrons that move easily under an electric field.',
      },
    ],
  },
  {
    id: 'lesson-current-flow',
    pathId: 'path-foundations',
    order: 2,
    title: 'Electric Current & Conventional Flow',
    difficulty: 'Beginner',
    durationMinutes: 15,
    category: 'Electrical Fundamentals',
    keywords: ['current', 'ampere', 'conventional current', 'electron flow', 'drift velocity', 'ohms law'],
    introduction:
      'Charge sitting still is static electricity. Charge moving continuously through a closed path is electric current—the lifeblood of every circuit.',
    definition:
      'Electric current (I) is the rate of flow of electric charge past a point in a circuit, measured in Amperes (A), where 1 A = 1 Coulomb per second.',
    explanation: [
      'Imagine counting water molecules passing a mark inside a pipe every second. Similarly, 1 Ampere means 1 Coulomb of charge crosses a wire cross-section each second.',
      'Historically, engineers defined conventional current as flowing from the positive (+) terminal to the negative (−) terminal before electrons were discovered.',
      'In metallic conductors, actual electrons (negatively charged) move from negative (−) to positive (+). All standard circuit equations and schematic arrows use conventional current.',
      'A continuous current requires a closed conducting loop and an energy source (such as a battery) to maintain potential difference.',
    ],
    animationKind: 'current-flow',
    animationCaption: 'Adjust circuit voltage and resistance to observe charge carrier speed and current magnitude in real time.',
    formulas: [
      {
        expression: 'I = Q / t',
        units: 'Ampere (A) = C/s',
        description: 'Average current equals total charge Q divided by time t.',
      },
      {
        expression: 'I = V / R',
        units: 'Ampere (A)',
        description: "Ohm's Law connects circuit current directly to voltage V and resistance R.",
      },
    ],
    realWorldExamples: [
      'A standard 5 mm indicator LED typically operates at 10 mA to 20 mA (0.01 A – 0.02 A).',
      'An electric kettle draws roughly 8 A to 10 A from a 230 V wall outlet.',
    ],
    practicalApplications: [
      'Sizing wire gauges and PCB trace widths so copper does not overheat.',
      'Selecting fuse and MCB current ratings to protect equipment from overcurrent.',
    ],
    commonDoubts: [
      {
        question: 'Does current get "used up" as it passes through a resistor or bulb?',
        answer:
          'No! Current entering a resistor equals current leaving it (conservation of charge). Energy is converted to heat or light, so voltage drops—not current.',
      },
    ],
    relatedLessonIds: ['lesson-what-is-electricity', 'lesson-voltage-potential', 'lesson-series-parallel'],
    quiz: [
      {
        id: 'q-curr-1',
        mode: 'Numerical Problems',
        topicId: 'lesson-current-flow',
        topicTitle: 'Electric Current & Conventional Flow',
        difficulty: 'Beginner',
        question: 'If 24 Coulombs of charge pass through a wire in 6 seconds, what is the electric current?',
        options: ['0.25 A', '4 A', '18 A', '144 A'],
        correctIndex: 1,
        explanation: 'Using I = Q / t, I = 24 C / 6 s = 4 A.',
      },
    ],
  },
  {
    id: 'lesson-voltage-potential',
    pathId: 'path-foundations',
    order: 3,
    title: 'Voltage, Potential Difference & Ground',
    difficulty: 'Beginner',
    durationMinutes: 14,
    category: 'Electrical Fundamentals',
    keywords: ['voltage', 'potential difference', 'emf', 'volt', 'ground', 'reference node'],
    introduction:
      'Why do charges move through a resistor instead of standing still? They respond to an electrical push called potential difference, or voltage.',
    definition:
      'Voltage (V) is the work done per unit charge to move a positive test charge between two points in an electric field, measured in Volts (1 V = 1 J/C).',
    explanation: [
      'Voltage is always measured BETWEEN two points—just like height difference between two floors of a building. A single point only has a voltage relative to a chosen 0 V reference node (Ground).',
      'Electromotive force (EMF, E) is the open-circuit energy per unit charge supplied by a battery or generator, while terminal voltage V is what remains available to the external circuit.',
      'Higher potential difference creates a stronger electric field inside the conductor, pushing more current through a fixed resistance.',
    ],
    animationKind: 'voltage-potential',
    animationCaption: 'Interactive potential elevation model showing energy per Coulomb across source and load.',
    formulas: [
      {
        expression: 'V = W / Q',
        units: 'Volt (V) = J/C',
        description: 'One Volt equals one Joule of energy transferred per Coulomb of charge.',
      },
      {
        expression: 'P = V × I',
        units: 'Watt (W)',
        description: 'Power delivered equals voltage drop multiplied by current.',
      },
    ],
    realWorldExamples: [
      'A fresh AA alkaline cell provides 1.5 V between its positive cap and negative flat base.',
      'USB-C standard power delivery starts at 5 V and negotiates up to 20 V for laptops.',
    ],
    practicalApplications: [
      'Using a digital multimeter in parallel across a component to inspect voltage drops.',
      'Establishing a clean 0 V ground plane in PCB design for stable signal integrity.',
    ],
    commonDoubts: [
      {
        question: 'Can a circuit have voltage without any current flowing?',
        answer:
          'Yes! An unplugged battery or an open wall switch still has full voltage across its terminals, even though current is zero.',
      },
    ],
    relatedLessonIds: ['lesson-current-flow', 'lesson-series-parallel'],
    quiz: [
      {
        id: 'q-volt-1',
        mode: 'Topic-wise MCQs',
        topicId: 'lesson-voltage-potential',
        topicTitle: 'Voltage, Potential Difference & Ground',
        difficulty: 'Beginner',
        question: 'How must a voltmeter be connected to measure the voltage across a resistor?',
        options: [
          'In series with the resistor',
          'In parallel across the two terminals of the resistor',
          'Only to the negative battery terminal',
          'With the power supply switched off',
        ],
        correctIndex: 1,
        explanation: 'Voltage is a potential difference between two points, so a voltmeter is always connected in parallel across the component.',
      },
    ],
  },
  {
    id: 'lesson-series-parallel',
    pathId: 'path-foundations',
    order: 4,
    title: 'Series & Parallel Circuits',
    difficulty: 'Beginner',
    durationMinutes: 18,
    category: 'Circuit Analysis',
    keywords: ['series', 'parallel', 'equivalent resistance', 'voltage divider', 'current divider'],
    introduction:
      'Real circuits rarely contain just one resistor. Components connect in series chains, parallel branches, or combinations of both.',
    definition:
      'In a series circuit, components share a single path so current is identical through each. In a parallel circuit, components share the same two nodes so voltage across each is identical.',
    explanation: [
      'Series rule: Adding resistors in series forces charges to pass through every obstacle one after another, so total resistance increases: R_T = R₁ + R₂ + ...',
      'Parallel rule: Adding resistors in parallel opens extra lanes for current to flow, so total equivalent resistance drops below the smallest individual branch resistor.',
      'Household sockets are wired in parallel so every appliance receives full mains voltage and keeps running if another device is switched off.',
    ],
    animationKind: 'resistor-behavior',
    animationCaption: 'Compare electron flow and current splitting in series vs parallel resistance paths.',
    formulas: [
      {
        expression: 'R_series = R₁ + R₂',
        units: 'Ohm (Ω)',
        description: 'Same current I flows through both; supply voltage divides proportionally.',
      },
      {
        expression: 'R_parallel = (R₁ × R₂) / (R₁ + R₂)',
        units: 'Ohm (Ω)',
        description: 'Same voltage V across both; total current equals I₁ + I₂.',
      },
    ],
    realWorldExamples: [
      'Old holiday string lights wired in series go completely dark if one bulb burns open.',
      'Car headlights are wired in parallel so one failed lamp does not turn off the other.',
    ],
    practicalApplications: [
      'Designing resistive voltage dividers for microcontroller analog sensor inputs.',
      'Combining standard resistor values in parallel to handle higher power dissipation.',
    ],
    commonDoubts: [
      {
        question: 'Why does adding a parallel resistor decrease total resistance?',
        answer:
          'Because the battery sees an additional conducting pathway, total current drawn from the source increases for the same voltage, meaning effective resistance (V/I_total) is lower.',
      },
    ],
    relatedLessonIds: ['lesson-current-flow', 'lesson-capacitor-charging'],
    quiz: [
      {
        id: 'q-sp-1',
        mode: 'Numerical Problems',
        topicId: 'lesson-series-parallel',
        topicTitle: 'Series & Parallel Circuits',
        difficulty: 'Beginner',
        question: 'Two 100 Ω resistors are connected in parallel. What is their equivalent resistance?',
        options: ['200 Ω', '100 Ω', '50 Ω', '25 Ω'],
        correctIndex: 2,
        explanation: 'For two equal resistors in parallel, R_eq = R / 2 = 100 Ω / 2 = 50 Ω.',
      },
    ],
  },
  {
    id: 'lesson-capacitor-charging',
    pathId: 'path-reactive-ac',
    order: 5,
    title: 'Capacitors: Charging, Discharging & Energy Storage',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    category: 'Circuit Analysis',
    keywords: ['capacitor', 'charging', 'discharging', 'time constant', 'tau', 'rc circuit', 'farad'],
    introduction:
      'Unlike resistors that immediately burn electrical energy as heat, capacitors store energy inside an electric field and release it on demand.',
    definition:
      'A capacitor is a passive two-terminal component made of two conductive plates separated by an insulating dielectric that stores electrostatic energy proportional to C·V².',
    explanation: [
      'When connected across a DC battery through a resistor R, electrons accumulate on one plate and leave the opposite plate, building a voltage V_C across the dielectric.',
      'At t = 0 (un-charged), the capacitor acts almost like a short circuit, drawing maximum initial current V_s / R. As V_C rises toward V_s, current decays exponentially.',
      'After one time constant τ = R × C, the capacitor charges to 63.2% of the supply voltage; after 5τ, it is over 99.3% fully charged.',
      'When the source is removed and a discharge path closes, the stored charge drives current in the opposite direction until V_C decays to zero.',
    ],
    animationKind: 'capacitor-rc',
    animationCaption: 'Interactive RC charging & discharging visualizer: adjust R and C to watch plate charge buildup and τ curve.',
    formulas: [
      {
        expression: 'Q = C × V',
        units: 'Coulomb (C)',
        description: 'Charge stored on the plates is proportional to capacitance C and voltage V.',
      },
      {
        expression: 'v_C(t) = V_s (1 − e^(−t / RC))',
        units: 'Volt (V)',
        description: 'Exponential charging voltage curve governed by time constant τ = RC.',
      },
      {
        expression: 'W = ½ × C × V²',
        units: 'Joule (J)',
        description: 'Energy stored in the electric field between the plates.',
      },
    ],
    realWorldExamples: [
      'Camera flashes charge a large electrolytic capacitor slowly from a battery, then dump it rapidly into the flash tube.',
      'Power supply smoothing capacitors bridge the dips after rectification to provide clean DC.',
    ],
    practicalApplications: [
      'RC timing delays in 555 timers and microcontroller reset circuits.',
      'Decoupling capacitors placed right next to IC power pins to suppress high-frequency voltage noise.',
    ],
    commonDoubts: [
      {
        question: 'Can current pass straight through the insulating dielectric of a capacitor?',
        answer:
          'No physical electrons cross the dielectric in an ideal capacitor. Instead, charging one plate repels electrons off the opposite plate, creating displacement current in the external wires.',
      },
    ],
    relatedLessonIds: ['lesson-inductor-magnetic', 'lesson-ac-vs-dc'],
    quiz: [
      {
        id: 'q-cap-1',
        mode: 'Numerical Problems',
        topicId: 'lesson-capacitor-charging',
        topicTitle: 'Capacitors: Charging, Discharging & Energy Storage',
        difficulty: 'Intermediate',
        question: 'A 10 kΩ resistor is in series with a 100 µF capacitor. What is the RC time constant τ?',
        options: ['0.1 s', '1.0 s', '10 s', '100 ms'],
        correctIndex: 1,
        explanation: 'τ = R × C = 10,000 Ω × 100 × 10⁻⁶ F = 1.0 second.',
      },
    ],
  },
  {
    id: 'lesson-inductor-magnetic',
    pathId: 'path-reactive-ac',
    order: 6,
    title: 'Inductors & Magnetic Field Formation',
    difficulty: 'Intermediate',
    durationMinutes: 18,
    category: 'Electrical Machines',
    keywords: ['inductor', 'inductance', 'henry', 'magnetic field', 'flux', 'lenz', 'back emf'],
    introduction:
      'While a capacitor resists sudden changes in voltage, an inductor resists sudden changes in current by storing energy in a magnetic field.',
    definition:
      'An inductor is a coil of wire (often wound around a magnetic core) whose inductance L (in Henries) opposes any change in current through induced back-EMF.',
    explanation: [
      'Whenever current flows through a coil, Ampere’s Law tells us a magnetic field builds up around the windings.',
      'If current tries to increase suddenly, the expanding magnetic flux induces an opposing voltage V = L (di/dt) that slows the current rise.',
      'If you suddenly open a switch carrying current through an inductor, the collapsing magnetic field tries to keep current flowing—producing a high voltage spike unless a freewheeling diode is added.',
    ],
    animationKind: 'inductor-magnetic',
    animationCaption: 'Observe magnetic flux rings expanding and collapsing around coil windings as current changes.',
    formulas: [
      {
        expression: 'v_L(t) = L × (di / dt)',
        units: 'Volt (V)',
        description: 'Voltage across an ideal inductor depends on how fast current changes.',
      },
      {
        expression: 'W = ½ × L × I²',
        units: 'Joule (J)',
        description: 'Magnetic energy stored inside the coil and core.',
      },
    ],
    realWorldExamples: [
      'Buck and Boost converters inside phone chargers rely on inductors to step DC voltage efficiently.',
      'Fluorescent lamp ballasts and ignition coils use inductive voltage kicks.',
    ],
    practicalApplications: [
      'DC-DC switch-mode power supplies (SMPS).',
      'Common-mode chokes filtering EMI noise on USB and mains power lines.',
    ],
    commonDoubts: [
      {
        question: 'What does an ideal inductor look like in steady-state DC?',
        answer:
          'Once DC current stops changing (di/dt = 0), V_L = 0 V, so an ideal inductor behaves like a short circuit (zero resistance wire) at steady DC.',
      },
    ],
    relatedLessonIds: ['lesson-capacitor-charging', 'lesson-ac-vs-dc'],
    quiz: [
      {
        id: 'q-ind-1',
        mode: 'Topic-wise MCQs',
        topicId: 'lesson-inductor-magnetic',
        topicTitle: 'Inductors & Magnetic Field Formation',
        difficulty: 'Intermediate',
        question: 'In what physical form does an inductor store energy?',
        options: ['Electrostatic field', 'Magnetic field', 'Chemical potential', 'Mechanical spring'],
        correctIndex: 1,
        explanation: 'An inductor stores energy ½LI² inside the magnetic field produced by its winding current.',
      },
    ],
  },
  {
    id: 'lesson-ac-vs-dc',
    pathId: 'path-reactive-ac',
    order: 7,
    title: 'AC vs DC, Waveforms & RMS Value',
    difficulty: 'Intermediate',
    durationMinutes: 18,
    category: 'Electrical Fundamentals',
    keywords: ['ac', 'dc', 'sinusoidal', 'rms', 'peak', 'frequency', 'hertz', 'phase'],
    introduction:
      'Batteries deliver steady Direct Current (DC), while wall outlets supply Alternating Current (AC) that reverses direction dozens of times every second.',
    definition:
      'Direct Current (DC) flows in one constant polarity, whereas Alternating Current (AC) reverses polarity periodically—most commonly as a sinusoidal waveform.',
    explanation: [
      'A sinusoidal AC voltage is described by v(t) = V_peak × sin(2πft + φ), where f is frequency in Hertz (50 Hz or 60 Hz for mains grids) and T = 1/f is the period.',
      'Because AC swings symmetrically positive and negative, its simple mathematical average over a full cycle is zero! Engineers therefore use RMS (Root Mean Square) value.',
      'The RMS value of an AC waveform equals the steady DC voltage that delivers the exact same heating power to a resistor: V_rms = V_peak / √2 ≈ 0.707 × V_peak.',
    ],
    animationKind: 'ac-sine',
    animationCaption: 'Interactive oscilloscope comparing DC level with AC sine frequency, peak amplitude, and RMS equivalence.',
    formulas: [
      {
        expression: 'V_rms = V_peak / √2 ≈ 0.707 × V_peak',
        units: 'Volt (V)',
        description: 'Effective DC-equivalent heating value of a pure sine wave.',
      },
      {
        expression: 'f = 1 / T',
        units: 'Hertz (Hz)',
        description: 'Relationship between frequency and cycle time period.',
      },
    ],
    realWorldExamples: [
      'A 230 V RMS AC outlet actually swings up to ±325 V peak every cycle.',
      'A 120 V RMS AC outlet swings to ±170 V peak at 60 Hz.',
    ],
    practicalApplications: [
      'Using transformers on AC grids to step voltage up for long-distance transmission with low I²R losses.',
      'Converting AC mains to regulated DC inside laptop and phone adapters.',
    ],
    commonDoubts: [
      {
        question: 'Why is 230 V AC called 230 V if its peak is 325 V?',
        answer:
          '230 V is the RMS value—meaning it heats a resistive element at the exact same rate as a steady 230 V DC battery.',
      },
    ],
    relatedLessonIds: ['lesson-capacitor-charging', 'lesson-diode-operation'],
    quiz: [
      {
        id: 'q-ac-1',
        mode: 'Numerical Problems',
        topicId: 'lesson-ac-vs-dc',
        topicTitle: 'AC vs DC, Waveforms & RMS Value',
        difficulty: 'Intermediate',
        question: 'What is the time period T of a 50 Hz AC mains waveform?',
        options: ['50 ms', '20 ms', '16.67 ms', '2 ms'],
        correctIndex: 1,
        explanation: 'T = 1 / f = 1 / 50 Hz = 0.02 s = 20 milliseconds.',
      },
    ],
  },
  {
    id: 'lesson-diode-operation',
    pathId: 'path-semiconductors',
    order: 8,
    title: 'PN Junction Diodes: Forward & Reverse Bias',
    difficulty: 'Intermediate',
    durationMinutes: 18,
    category: 'Semiconductor Devices',
    keywords: ['diode', 'pn junction', 'depletion region', 'forward bias', 'reverse bias', 'rectifier'],
    introduction:
      'A resistor conducts equally in either direction. A diode acts like a one-way electronic check valve for electric current.',
    definition:
      'A PN junction diode joins P-type (hole-rich) and N-type (electron-rich) semiconductor regions, allowing current to flow easily in forward bias above ~0.7 V while blocking it in reverse bias.',
    explanation: [
      'Where P-type and N-type silicon meet, electrons and holes diffuse and recombine, forming a thin insulating depletion region with a ~0.7 V built-in barrier.',
      'Forward bias (+ on Anode/P, − on Cathode/N): External voltage pushes majority carriers toward the junction, shrinking the depletion zone until current flows sharply above 0.7 V.',
      'Reverse bias (− on Anode/P, + on Cathode/N): Carriers are pulled away from the junction, widening the depletion barrier and blocking current except for tiny microamp leakage.',
    ],
    animationKind: 'diode-bias',
    animationCaption: 'Toggle Forward vs Reverse Bias to inspect depletion layer width and carrier movement.',
    formulas: [
      {
        expression: 'I_D = I_S (e^(V_D / (n V_T)) − 1)',
        units: 'Ampere (A)',
        description: 'Shockley diode equation relating diode current to junction voltage.',
      },
    ],
    realWorldExamples: [
      'Bridge rectifiers convert AC transformer output into pulsating DC.',
      'Reverse-polarity protection diodes save electronics when a battery is inserted backwards.',
    ],
    practicalApplications: [
      'AC-to-DC power supplies and battery chargers.',
      'Flyback/freewheeling diodes protecting transistors from relay coil voltage spikes.',
    ],
    commonDoubts: [
      {
        question: 'Does a silicon diode turn ON at exactly 0.0 V?',
        answer:
          'No. A standard silicon PN diode needs roughly 0.6 V to 0.7 V forward bias to overcome its internal depletion barrier.',
      },
    ],
    relatedLessonIds: ['lesson-transistor-switch', 'lesson-ac-vs-dc'],
    quiz: [
      {
        id: 'q-dio-1',
        mode: 'Topic-wise MCQs',
        topicId: 'lesson-diode-operation',
        topicTitle: 'PN Junction Diodes: Forward & Reverse Bias',
        difficulty: 'Intermediate',
        question: 'What happens to the depletion region width when a PN junction diode is reverse-biased?',
        options: [
          'It disappears completely',
          'It becomes wider and blocks majority carrier flow',
          'It turns into pure metal',
          'It emits light automatically',
        ],
        correctIndex: 1,
        explanation: 'Reverse bias pulls holes and electrons away from the junction, widening the depletion barrier.',
      },
    ],
  },
  {
    id: 'lesson-transistor-switch',
    pathId: 'path-semiconductors',
    order: 9,
    title: 'BJT Transistors: Switching & Amplification',
    difficulty: 'Intermediate',
    durationMinutes: 22,
    category: 'Semiconductor Devices',
    keywords: ['transistor', 'bjt', 'npn', 'pnp', 'emitter', 'base', 'collector', 'amplification', 'switch'],
    introduction:
      'The transistor is the single most transformative invention of the 20th century—allowing a tiny control signal to switch or amplify much larger currents.',
    definition:
      'A Bipolar Junction Transistor (BJT) is a three-terminal semiconductor device (Emitter, Base, Collector) where a small base current I_B controls a much larger collector current I_C = β × I_B.',
    explanation: [
      'An NPN transistor sandwiches a thin, lightly doped P-type Base between an heavily doped N-type Emitter and a larger N-type Collector.',
      'Cut-off region (Switch OFF): When V_BE < 0.65 V, no base current flows and the Collector–Emitter path remains open.',
      'Active region (Amplifier): With Base-Emitter forward-biased (~0.7 V) and Collector positive, small changes in I_B produce proportionally larger changes in I_C (gain β typically 50–300).',
      'Saturation region (Switch ON): Driving sufficient base current pulls V_CE down near ~0.2 V, acting like a closed switch for loads like LEDs, motors, or relays.',
    ],
    animationKind: 'transistor-npn',
    animationCaption: 'Adjust Base drive current to transition the NPN transistor between Cut-off, Active Amplification, and Saturation.',
    formulas: [
      {
        expression: 'I_E = I_B + I_C',
        units: 'Ampere (A)',
        description: 'Emitter current equals sum of Base and Collector currents.',
      },
      {
        expression: 'I_C = β × I_B',
        units: 'Ampere (A)',
        description: 'DC current gain β (h_FE) links small base current to larger collector current in active mode.',
      },
    ],
    realWorldExamples: [
      'A 5 mA microcontroller GPIO pin switches a 200 mA relay coil through an NPN transistor.',
      'Audio preamplifiers boost millivolt microphone signals using BJTs biased in the active region.',
    ],
    practicalApplications: [
      'Relay & DC motor driver stages.',
      'Analog signal amplification and voltage regulator pass elements.',
    ],
    commonDoubts: [
      {
        question: 'Why must we always place a resistor in series with the BJT Base pin?',
        answer:
          'Because the Base–Emitter junction behaves like a forward-biased diode (~0.7 V). Without a base resistor, excessive current would destroy the junction.',
      },
    ],
    relatedLessonIds: ['lesson-diode-operation', 'lesson-logic-gates'],
    quiz: [
      {
        id: 'q-bjt-1',
        mode: 'Numerical Problems',
        topicId: 'lesson-transistor-switch',
        topicTitle: 'BJT Transistors: Switching & Amplification',
        difficulty: 'Intermediate',
        question: 'An NPN transistor has current gain β = 120 and base current I_B = 0.5 mA in the active region. What is the collector current I_C?',
        options: ['12 mA', '60 mA', '120 mA', '240 mA'],
        correctIndex: 1,
        explanation: 'I_C = β × I_B = 120 × 0.5 mA = 60 mA.',
      },
    ],
  },
  {
    id: 'lesson-logic-gates',
    pathId: 'path-semiconductors',
    order: 10,
    title: 'Digital Logic Gates & Truth Tables',
    difficulty: 'Beginner',
    durationMinutes: 15,
    category: 'Digital Electronics',
    keywords: ['logic gate', 'and', 'or', 'not', 'nand', 'nor', 'xor', 'truth table', 'boolean'],
    introduction:
      'Digital computers process everything as binary voltage levels—HIGH (1, e.g., 5 V) and LOW (0, 0 V)—using building blocks called logic gates.',
    definition:
      'A logic gate is an electronic circuit implementing a Boolean algebraic function on one or more binary inputs to produce a single binary output.',
    explanation: [
      'AND gate (Y = A · B): Output is HIGH (1) only when BOTH inputs A and B are HIGH.',
      'OR gate (Y = A + B): Output is HIGH (1) if AT LEAST ONE input is HIGH.',
      'NOT gate (Y = Ā): Inverts the input—HIGH becomes LOW and LOW becomes HIGH.',
      'NAND and NOR are called universal gates because any digital circuit (even an entire microprocessor) can be constructed using only NAND or only NOR gates.',
    ],
    animationKind: 'logic-gate',
    animationCaption: 'Interactive logic gate tester: flip inputs A and B to verify truth table outputs live.',
    formulas: [
      {
        expression: 'Y = A · B (AND)   |   Y = A + B (OR)   |   Y = A ⊕ B (XOR)',
        units: 'Boolean {0, 1}',
        description: 'Standard Boolean algebra operators.',
      },
      {
        expression: '!(A · B) = !A + !B',
        units: "De Morgan's Law",
        description: 'NAND is equivalent to an OR gate with inverted inputs.',
      },
    ],
    realWorldExamples: [
      'A microwave door interlock uses an AND gate: Start Button AND Door Closed = Magnetron ON.',
      'Half-adders inside CPUs use XOR and AND gates to add binary bits.',
    ],
    practicalApplications: [
      '74HC-series TTL/CMOS logic ICs on digital breadboards.',
      'Combinational decoders, multiplexers, and finite state machines.',
    ],
    commonDoubts: [
      {
        question: 'What is the difference between OR and XOR gates?',
        answer:
          'OR outputs 1 when both inputs are 1 (1 OR 1 = 1). Exclusive-OR (XOR) outputs 1 only when the two inputs are DIFFERENT (1 XOR 1 = 0).',
      },
    ],
    relatedLessonIds: ['lesson-transistor-switch'],
    quiz: [
      {
        id: 'q-log-1',
        mode: 'Topic-wise MCQs',
        topicId: 'lesson-logic-gates',
        topicTitle: 'Digital Logic Gates & Truth Tables',
        difficulty: 'Beginner',
        question: 'Which two logic gates are known as Universal Gates?',
        options: ['AND and OR', 'XOR and XNOR', 'NAND and NOR', 'NOT and AND'],
        correctIndex: 2,
        explanation: 'Every Boolean function—AND, OR, NOT, XOR—can be built purely from NAND gates or purely from NOR gates.',
      },
    ],
  },
];
