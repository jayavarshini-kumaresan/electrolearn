import type { LawTheoremData } from '../types/electolearn';

export const LAWS_AND_THEOREMS: LawTheoremData[] = [
  {
    id: 'ohms-law',
    name: "Ohm's Law",
    category: 'Electrical Laws',
    shortIdea: 'Current through a metallic conductor is directly proportional to applied voltage at constant temperature.',
    keywords: ['ohm', 'voltage', 'current', 'resistance', 'v=ir', 'linear'],
    interactiveDemoType: 'ohms-law',
    statement:
      'At constant temperature and physical conditions, the electric current flowing through a conductor between two points is directly proportional to the potential difference across those points.',
    simpleExplanation:
      'If you push harder with higher voltage (V), more current (I) flows through the circuit. If you increase opposition (resistance R), less current can squeeze through.',
    formula: 'V = I × R   |   I = V / R   |   R = V / I',
    symbolMeanings: [
      { symbol: 'V', meaning: 'Potential difference / voltage across conductor', unit: 'Volt (V)' },
      { symbol: 'I', meaning: 'Electric current flowing through conductor', unit: 'Ampere (A)' },
      { symbol: 'R', meaning: 'Electrical resistance', unit: 'Ohm (Ω)' },
    ],
    diagramType: 'ohms',
    conditions: [
      'Temperature and mechanical strain of the conductor must remain constant.',
      'Applies only to linear, bilateral (ohmic) conductors—not diodes or transistors.',
    ],
    derivationSteps: [
      'Microscopically, drift velocity v_d of free electrons is proportional to electric field E = V / L.',
      'Current density J = n·e·v_d = σ·E, where conductivity σ = 1 / ρ.',
      'Integrating over cross-sectional area A and length L yields V = I · (ρL / A) = I · R.',
    ],
    solvedExample: {
      problem: 'A 12 V automotive lamp draws 1.5 A when connected to a car battery. Find the filament resistance.',
      given: ['V = 12 V', 'I = 1.5 A'],
      steps: ['Apply Ohm’s Law rearranged for R: R = V / I', 'R = 12 V / 1.5 A = 8 Ω'],
      answer: 'R = 8 Ω',
    },
    realWorldApplication:
      'Calculating the exact current-limiting resistor needed to protect an LED from burning out on a 5 V USB supply.',
    commonMistakes: [
      'Applying V = IR directly to a forward-biased diode without accounting for its 0.7 V nonlinear knee.',
      'Using total supply voltage V_s instead of the voltage drop across that specific resistor.',
    ],
    practice: [
      {
        id: 'ql-ohm-1',
        mode: 'Numerical Problems',
        topicId: 'ohms-law',
        topicTitle: "Ohm's Law",
        difficulty: 'Beginner',
        question: 'If a 470 Ω resistor carries a current of 20 mA, what is the voltage drop across it?',
        options: ['4.7 V', '9.4 V', '23.5 V', '0.094 V'],
        correctIndex: 1,
        explanation: 'V = I × R = 0.020 A × 470 Ω = 9.4 V.',
      },
    ],
  },
  {
    id: 'kcl',
    name: "Kirchhoff's Current Law (KCL)",
    category: 'Electrical Laws',
    shortIdea: 'Total current entering any electrical junction equals total current leaving that junction.',
    keywords: ['kcl', 'kirchhoff', 'current law', 'node', 'junction', 'conservation of charge'],
    interactiveDemoType: 'kcl',
    statement:
      'The algebraic sum of all currents meeting at any node (junction) in a lumped electrical circuit is equal to zero at every instant of time.',
    simpleExplanation:
      'Think of a water pipe T-junction: electric charge cannot vanish or pile up inside a wire joint. Every Ampere flowing into a node must flow out through the outgoing branches.',
    formula: 'Σ I_in = Σ I_out   (or  Σ I_k = 0)',
    symbolMeanings: [
      { symbol: 'I_in', meaning: 'Currents directed into the node', unit: 'Ampere (A)' },
      { symbol: 'I_out', meaning: 'Currents leaving the node', unit: 'Ampere (A)' },
    ],
    diagramType: 'kcl',
    conditions: [
      'Valid for both DC and AC instantaneous currents.',
      'Assumes lumped circuit nodes where no net charge accumulates at the junction.',
    ],
    derivationSteps: [
      'By conservation of electric charge, net charge entering a closed surface around a node equals rate of charge buildup dQ_node/dt.',
      'Because a conductor node has negligible capacitance, dQ_node/dt = 0, forcing Σ I_in − Σ I_out = 0.',
    ],
    solvedExample: {
      problem: 'Three wires meet at Node A. 5 A and 3 A flow IN, while one wire carries I₃ OUT. Find I₃.',
      given: ['I₁ = 5 A (in)', 'I₂ = 3 A (in)'],
      steps: ['Set Σ I_in = Σ I_out', '5 A + 3 A = I₃', 'I₃ = 8 A leaving Node A'],
      answer: 'I₃ = 8 A',
    },
    realWorldApplication:
      'Basis of Nodal Analysis used by circuit simulators (like SPICE) to solve multi-branch PCB power distribution networks.',
    commonMistakes: [
      'Mixing up sign conventions (inward vs outward) midway through writing the node equation.',
    ],
    practice: [
      {
        id: 'ql-kcl-1',
        mode: 'Numerical Problems',
        topicId: 'kcl',
        topicTitle: "Kirchhoff's Current Law",
        difficulty: 'Beginner',
        question: 'At a junction, 12 A enters through one wire and splits into two outgoing branches. One branch carries 4.5 A. What does the second branch carry?',
        options: ['16.5 A', '7.5 A', '4.5 A', '2.67 A'],
        correctIndex: 1,
        explanation: 'By KCL, I_in = I_1 + I_2 => 12 A = 4.5 A + I_2 => I_2 = 7.5 A.',
      },
    ],
  },
  {
    id: 'kvl',
    name: "Kirchhoff's Voltage Law (KVL)",
    category: 'Electrical Laws',
    shortIdea: 'The directed sum of all voltage rises and drops around any closed circuit loop is zero.',
    keywords: ['kvl', 'kirchhoff', 'voltage law', 'loop', 'mesh', 'conservation of energy'],
    interactiveDemoType: 'none',
    statement:
      'The algebraic sum of all branch voltages around any closed loop in a lumped circuit equals zero at all times.',
    simpleExplanation:
      'Imagine walking around a mountain loop and returning to your exact starting altitude: your net elevation change is zero. Similarly, all battery voltage rises in a loop must equal all resistor voltage drops.',
    formula: 'Σ V_loop = 0   (Σ V_rises = Σ V_drops)',
    symbolMeanings: [
      { symbol: 'V_rises', meaning: 'Source EMFs traversed from − to +', unit: 'Volt (V)' },
      { symbol: 'V_drops', meaning: 'Passive drops I·R traversed with current', unit: 'Volt (V)' },
    ],
    diagramType: 'kvl',
    conditions: [
      'Applies around any closed path (even loops containing open switches if open-terminal voltage is included).',
      'Rooted in conservation of energy for conservative electric fields.',
    ],
    derivationSteps: [
      'Moving a unit charge 1 C around a closed loop returns it to the starting potential V_start.',
      'Net work done around a closed conservative loop is zero, so Σ ΔV = 0.',
    ],
    solvedExample: {
      problem: 'A 9 V battery drives a 2.0 V LED and a series resistor R. What voltage must drop across R?',
      given: ['V_supply = 9 V', 'V_LED = 2.0 V'],
      steps: ['Write KVL around the loop: +9 V − V_LED − V_R = 0', 'V_R = 9 V − 2.0 V = 7.0 V'],
      answer: 'V_R = 7.0 V',
    },
    realWorldApplication:
      'Finding unknown voltage drops across series LEDs, transistor biasing loops, and Mesh Current Analysis.',
    commonMistakes: [
      'Forgetting to include the voltage across an open switch or current source when tracing a loop.',
    ],
    practice: [
      {
        id: 'ql-kvl-1',
        mode: 'Numerical Problems',
        topicId: 'kvl',
        topicTitle: "Kirchhoff's Voltage Law",
        difficulty: 'Beginner',
        question: 'A 12 V battery feeds two series resistors. If R₁ drops 4.5 V, what is the voltage across R₂?',
        options: ['16.5 V', '7.5 V', '4.5 V', '2.67 V'],
        correctIndex: 1,
        explanation: 'By KVL, V_s = V₁ + V₂ => 12 = 4.5 + V₂ => V₂ = 7.5 V.',
      },
    ],
  },
  {
    id: 'joules-law',
    name: "Joule's Law of Heating",
    category: 'Electrical Laws',
    shortIdea: 'Heat energy generated by current in a resistor grows with the square of current, resistance, and time.',
    keywords: ['joule', 'heating', 'power', 'i2r', 'thermal', 'watt'],
    interactiveDemoType: 'none',
    statement:
      'The thermal energy produced in a resistive conductor is proportional to the square of the current, the resistance, and the duration of current flow.',
    simpleExplanation:
      'Doubling the current through a wire makes it FOUR times hotter! That is why high-voltage transmission uses lower current to keep power lines cool.',
    formula: 'H = I² × R × t   |   P = I² × R',
    symbolMeanings: [
      { symbol: 'H', meaning: 'Heat energy dissipated', unit: 'Joule (J)' },
      { symbol: 'I', meaning: 'RMS or DC current', unit: 'Ampere (A)' },
      { symbol: 'R', meaning: 'Resistance', unit: 'Ohm (Ω)' },
      { symbol: 't', meaning: 'Time duration', unit: 'Second (s)' },
    ],
    diagramType: 'ohms',
    conditions: ['Valid for purely resistive dissipation using RMS values for AC.'],
    derivationSteps: [
      'Moving charge Q = I·t across drop V = I·R transfers energy W = Q·V = (I·t)(I·R) = I²Rt.',
    ],
    solvedExample: {
      problem: 'A 10 Ω heater carries 5 A for 60 seconds. How much heat energy is produced?',
      given: ['I = 5 A', 'R = 10 Ω', 't = 60 s'],
      steps: ['H = I² × R × t = 25 × 10 × 60 = 15,000 J (15 kJ)'],
      answer: 'H = 15 kJ',
    },
    realWorldApplication: 'Electric fuses melt deliberately via I²Rt heating during faults; water heaters and soldering irons use controlled I²R elements.',
    commonMistakes: ['Forgetting to square the current before multiplying by resistance.'],
    practice: [
      {
        id: 'ql-joul-1',
        mode: 'Formula Challenges',
        topicId: 'joules-law',
        topicTitle: "Joule's Law",
        difficulty: 'Beginner',
        question: 'If current through a fixed resistor triples, by what factor does its power dissipation I²R increase?',
        options: ['3×', '6×', '9×', '1/3×'],
        correctIndex: 2,
        explanation: 'Since P = I²R, tripling I multiplies power by 3² = 9×.',
      },
    ],
  },
  {
    id: 'faradays-law',
    name: "Faraday's Law of Electromagnetic Induction",
    category: 'Magnetic Laws',
    shortIdea: 'A changing magnetic flux linking a coil induces an electromotive force (EMF) proportional to the rate of change.',
    keywords: ['faraday', 'induction', 'emf', 'magnetic flux', 'generator', 'transformer'],
    interactiveDemoType: 'faraday',
    statement:
      'The magnitude of induced EMF in a closed circuit is directly proportional to the time rate of change of magnetic flux linkage through the circuit.',
    simpleExplanation:
      'Holding a magnet still next to a coil produces zero voltage. Moving the magnet or changing the magnetic field rapidly induces voltage across the coil!',
    formula: 'e = −N × (dΦ / dt)',
    symbolMeanings: [
      { symbol: 'e', meaning: 'Induced electromotive force', unit: 'Volt (V)' },
      { symbol: 'N', meaning: 'Number of coil turns', unit: 'turns' },
      { symbol: 'dΦ/dt', meaning: 'Rate of change of magnetic flux', unit: 'Wb/s' },
    ],
    diagramType: 'faraday',
    conditions: ['Requires relative motion or time-varying magnetic flux linkage.'],
    derivationSteps: [
      'Total flux linkage Ψ = N·Φ.',
      'Rate of change of flux linkage induces EMF e = −dΨ/dt = −N(dΦ/dt), where the minus sign encodes Lenz’s Law.',
    ],
    solvedExample: {
      problem: 'Magnetic flux through a 200-turn coil drops from 0.04 Wb to 0.01 Wb in 0.1 s. Find the induced EMF magnitude.',
      given: ['N = 200', 'ΔΦ = −0.03 Wb', 'Δt = 0.1 s'],
      steps: ['|e| = N × |ΔΦ / Δt| = 200 × (0.03 / 0.1) = 60 V'],
      answer: '|e| = 60 V',
    },
    realWorldApplication: 'Every power plant alternator, wind turbine generator, induction cooktop, and step-down transformer operates on Faraday’s Law.',
    commonMistakes: ['Thinking strong static magnetic flux induces voltage—only CHANGING flux induces EMF.'],
    practice: [
      {
        id: 'ql-far-1',
        mode: 'Topic-wise MCQs',
        topicId: 'faradays-law',
        topicTitle: "Faraday's Law",
        difficulty: 'Intermediate',
        question: 'When is the EMF induced in a coil equal to zero?',
        options: [
          'When magnetic flux is large and constant (dΦ/dt = 0)',
          'When a magnet moves quickly toward the coil',
          'When AC current flows in an adjacent coil',
          'When the coil has 500 turns and flux reverses',
        ],
        correctIndex: 0,
        explanation: 'Induced EMF depends on the RATE OF CHANGE dΦ/dt, not the static strength of flux.',
      },
    ],
  },
  {
    id: 'lenzs-law',
    name: "Lenz's Law",
    category: 'Magnetic Laws',
    shortIdea: 'Induced current always flows in a direction that opposes the magnetic flux change that created it.',
    keywords: ['lenz', 'polarity', 'back emf', 'opposition', 'energy conservation'],
    interactiveDemoType: 'none',
    statement:
      'The polarity of an induced EMF is such that it tends to produce a current whose magnetic field opposes the change in magnetic flux producing it.',
    simpleExplanation:
      'Nature resists sudden magnetic changes. Push a North pole into a coil, and the coil creates its own North pole to push back—otherwise you would get free energy!',
    formula: 'e = −N × (dΦ / dt)',
    symbolMeanings: [
      { symbol: '−', meaning: 'Opposition to flux change (conservation of energy)', unit: 'Polarity sign' },
    ],
    diagramType: 'faraday',
    conditions: ['Applies universally to all electromagnetic induction phenomena.'],
    derivationSteps: [
      'If induced current aided the flux change, kinetic energy and electrical energy would amplify endlessly from nothing, violating energy conservation.',
    ],
    solvedExample: {
      problem: 'A magnet’s North pole approaches a closed copper ring. What magnetic pole appears on the facing side of the ring?',
      given: ['Approaching North pole => increasing inward flux'],
      steps: ['Induced current generates a field opposing the incoming North pole, creating a repelling North pole on the facing side.'],
      answer: 'North pole (counter-clockwise current viewed from magnet)',
    },
    realWorldApplication: 'Eddy-current braking in high-speed trains and regenerative braking in electric vehicles.',
    commonMistakes: ['Thinking Lenz’s Law opposes the magnetic field itself rather than the CHANGE in flux.'],
    practice: [
      {
        id: 'ql-lenz-1',
        mode: 'Topic-wise MCQs',
        topicId: 'lenzs-law',
        topicTitle: "Lenz's Law",
        difficulty: 'Intermediate',
        question: 'Lenz’s Law is a direct consequence of which fundamental physics conservation law?',
        options: ['Conservation of Mass', 'Conservation of Energy', 'Ideal Gas Law', 'Ohm’s Law'],
        correctIndex: 1,
        explanation: 'Mechanical work must be done against the opposing magnetic force to generate electrical energy, upholding conservation of energy.',
      },
    ],
  },
  {
    id: 'shockley-diode',
    name: 'Shockley Diode Equation',
    category: 'Semiconductor Laws',
    shortIdea: 'Describes the exponential current-voltage curve of an ideal PN junction diode.',
    keywords: ['shockley', 'diode equation', 'thermal voltage', 'exponential', 'semiconductor'],
    interactiveDemoType: 'none',
    statement:
      'The current through a PN junction diode grows exponentially with forward bias voltage above the thermal voltage scale.',
    simpleExplanation:
      'Below ~0.5 V, a silicon diode barely conducts. Past 0.6 V, every small bump in voltage multiplies current rapidly.',
    formula: 'I_D = I_S × (e^(V_D / (n · V_T)) − 1)',
    symbolMeanings: [
      { symbol: 'I_S', meaning: 'Reverse saturation current (~10⁻¹² A)', unit: 'A' },
      { symbol: 'V_T', meaning: 'Thermal voltage kT/q (~25.85 mV at 300 K)', unit: 'V' },
      { symbol: 'n', meaning: 'Ideality factor (1 to 2)', unit: 'unitless' },
    ],
    diagramType: 'shockley',
    conditions: ['Valid before high-level injection or reverse breakdown voltage.'],
    derivationSteps: [
      'Boltzmann carrier statistics across a barrier of height (V_bi − V_D) yield an exponential minority-carrier injection density.',
    ],
    solvedExample: {
      problem: 'Why does diode current jump dramatically between 0.60 V and 0.72 V?',
      given: ['n·V_T ≈ 26 mV'],
      steps: ['Every +60 mV increase adds e^(60/26) ≈ 10× more current!'],
      answer: 'Current increases roughly tenfold per +60 mV (at n = 1).',
    },
    realWorldApplication: 'Logarithmic amplifiers, bandgap temperature sensors, and accurate SPICE semiconductor modeling.',
    commonMistakes: ['Neglecting series resistance when forward current exceeds tens of milliamps.'],
    practice: [
      {
        id: 'ql-shk-1',
        mode: 'Topic-wise MCQs',
        topicId: 'shockley-diode',
        topicTitle: 'Shockley Diode Equation',
        difficulty: 'Advanced',
        question: 'Approximately what is the thermal voltage V_T at room temperature (300 K)?',
        options: ['0.7 V', '25.85 mV', '5 V', '100 mV'],
        correctIndex: 1,
        explanation: 'V_T = kT/q ≈ 25.85 mV (commonly approximated as 26 mV) at 300 K.',
      },
    ],
  },
  {
    id: 'thevenin-theorem',
    name: "Thevenin's Theorem",
    category: 'Network Theorems',
    shortIdea: 'Replace any linear two-terminal network with a single voltage source V_th in series with one resistor R_th.',
    keywords: ['thevenin', 'equivalent', 'vth', 'rth', 'two terminal', 'load resistance'],
    interactiveDemoType: 'thevenin',
    statement:
      'Any linear bilateral two-terminal network containing independent/dependent sources and resistors can be replaced at terminals A–B by an equivalent voltage source V_th in series with an equivalent impedance R_th.',
    simpleExplanation:
      'Instead of re-solving a complicated 10-resistor circuit every time you swap the load resistor R_L, collapse the whole upstream network into one battery (V_th) and one series resistor (R_th)!',
    formula: 'V_th = V_oc   |   R_th = R_eq (sources deactivated)   |   I_L = V_th / (R_th + R_L)',
    symbolMeanings: [
      { symbol: 'V_th', meaning: 'Open-circuit voltage at terminals A–B with load removed', unit: 'Volt (V)' },
      { symbol: 'R_th', meaning: 'Equivalent resistance seen into A–B with independent sources zeroed', unit: 'Ohm (Ω)' },
      { symbol: 'R_L', meaning: 'Connected load resistance', unit: 'Ohm (Ω)' },
    ],
    diagramType: 'thevenin',
    conditions: [
      'Network must be linear (resistors, linear capacitors/inductors, linear sources).',
      'To find R_th: short independent voltage sources and open independent current sources.',
    ],
    derivationSteps: [
      'Remove the load R_L to measure open-circuit terminal voltage V_oc = V_th.',
      'Deactivate independent sources (V_s → 0 V short, I_s → 0 A open) and compute resistance looking back into A–B to get R_th.',
      'Reattach R_L across V_th in series with R_th to solve I_L = V_th / (R_th + R_L) instantly.',
    ],
    solvedExample: {
      problem: 'A 12 V source feeds R₁ = 1 kΩ in series with shunt R₂ = 1 kΩ across terminals A–B. Find V_th, R_th, and load current for R_L = 500 Ω.',
      given: ['V_s = 12 V', 'R₁ = 1000 Ω', 'R₂ = 1000 Ω', 'R_L = 500 Ω'],
      steps: [
        'Open-circuit divider voltage: V_th = 12 × (1000 / (1000 + 1000)) = 6 V.',
        'Short 12 V source: R₁ and R₂ are in parallel => R_th = (1000 × 1000) / 2000 = 500 Ω.',
        'Load current: I_L = 6 V / (500 + 500) Ω = 6 mA, and V_L = 3 V.',
      ],
      answer: 'V_th = 6 V, R_th = 500 Ω, I_L = 6 mA',
    },
    realWorldApplication:
      'Modeling battery internal resistance, sensor output impedance, and matching speakers/antennas for maximum power.',
    commonMistakes: [
      'Forgetting to remove the load resistor R_L before computing V_th and R_th.',
      'Opening a voltage source instead of shorting it when calculating R_th.',
    ],
    practice: [
      {
        id: 'ql-thv-1',
        mode: 'Topic-wise MCQs',
        topicId: 'thevenin-theorem',
        topicTitle: "Thevenin's Theorem",
        difficulty: 'Intermediate',
        question: 'When calculating Thevenin resistance R_th, how should independent voltage sources and independent current sources be deactivated?',
        options: [
          'Open voltage sources, short current sources',
          'Short voltage sources, open current sources',
          'Short both source types',
          'Leave all independent sources active',
        ],
        correctIndex: 1,
        explanation: 'A zero-volt source is a short circuit (0 V across it), and a zero-amp current source is an open circuit (0 A through it).',
      },
    ],
  },
  {
    id: 'norton-theorem',
    name: "Norton's Theorem",
    category: 'Network Theorems',
    shortIdea: 'Replace any linear two-terminal network with a single current source I_N in parallel with R_N.',
    keywords: ['norton', 'equivalent', 'short circuit current', 'rn', 'parallel'],
    interactiveDemoType: 'none',
    statement:
      'Any linear two-terminal network can be replaced by an equivalent current source I_N (equal to the short-circuit current at terminals A–B) in parallel with resistance R_N = R_th.',
    simpleExplanation:
      'Norton’s Theorem is the dual twin of Thevenin’s Theorem: instead of a battery plus series resistor, you get a constant current pump in parallel with the same resistor.',
    formula: 'I_N = I_sc = V_th / R_th   |   R_N = R_th',
    symbolMeanings: [
      { symbol: 'I_N', meaning: 'Short-circuit current between terminals A and B', unit: 'Ampere (A)' },
      { symbol: 'R_N', meaning: 'Norton parallel resistance (identical to R_th)', unit: 'Ohm (Ω)' },
    ],
    diagramType: 'norton',
    conditions: ['Linear bilateral network; R_N equals R_th when independent sources are deactivated.'],
    derivationSteps: [
      'Apply Source Transformation directly to the Thevenin equivalent (V_th in series with R_th).',
      'Short-circuiting A–B yields I_N = V_th / R_th in parallel with R_N = R_th.',
    ],
    solvedExample: {
      problem: 'Convert a Thevenin circuit with V_th = 10 V and R_th = 50 Ω into its Norton equivalent.',
      given: ['V_th = 10 V', 'R_th = 50 Ω'],
      steps: ['I_N = V_th / R_th = 10 / 50 = 0.2 A (200 mA)', 'R_N = R_th = 50 Ω in parallel'],
      answer: 'I_N = 200 mA || R_N = 50 Ω',
    },
    realWorldApplication: 'Analyzing parallel current-summing circuits and photodiode/solar-cell equivalent models.',
    commonMistakes: ['Putting R_N in series instead of parallel with the Norton current source.'],
    practice: [
      {
        id: 'ql-nor-1',
        mode: 'Numerical Problems',
        topicId: 'norton-theorem',
        topicTitle: "Norton's Theorem",
        difficulty: 'Intermediate',
        question: 'A network has V_th = 15 V and R_th = 30 Ω. What is its Norton short-circuit current I_N?',
        options: ['0.5 A', '2.0 A', '450 A', '15 A'],
        correctIndex: 0,
        explanation: 'I_N = V_th / R_th = 15 V / 30 Ω = 0.5 A.',
      },
    ],
  },
  {
    id: 'superposition-theorem',
    name: 'Superposition Theorem',
    category: 'Network Theorems',
    shortIdea: 'Solve a multi-source linear circuit by turning on one independent source at a time and summing responses.',
    keywords: ['superposition', 'linear', 'multiple sources', 'voltage', 'current'],
    interactiveDemoType: 'superposition',
    statement:
      'In any linear network containing multiple independent sources, the voltage across or current through any element equals the algebraic sum of the responses caused by each independent source acting alone.',
    simpleExplanation:
      'When two batteries push current in the same circuit, analyze Battery 1 alone (shorting Battery 2), then Battery 2 alone (shorting Battery 1), and add the two answers together!',
    formula: 'I_total = I_(source 1) + I_(source 2) + ...',
    symbolMeanings: [
      { symbol: 'I_total', meaning: 'Combined branch current with all sources active', unit: 'A' },
    ],
    diagramType: 'superposition',
    conditions: [
      'Works ONLY for linear quantities (voltage and current)—NEVER add individual power (P = I²R is nonlinear!).',
      'Dependent sources must stay active during every pass.',
    ],
    derivationSteps: [
      'Because linear KVL/KCL matrix equations satisfy A·x = b₁ + b₂, linearity guarantees x = A⁻¹b₁ + A⁻¹b₂ = x₁ + x₂.',
    ],
    solvedExample: {
      problem: 'Two sources contribute +4 mA and −1.5 mA respectively through R_L. Find total current and power if R_L = 1 kΩ.',
      given: ['I₁ = +4 mA', 'I₂ = −1.5 mA', 'R_L = 1000 Ω'],
      steps: [
        'Sum currents algebraically: I_total = 4 − 1.5 = +2.5 mA.',
        'Compute power from TOTAL current: P = (0.0025)² × 1000 = 6.25 mW.',
      ],
      answer: 'I_total = 2.5 mA, P = 6.25 mW',
    },
    realWorldApplication: 'Audio mixing consoles and analyzing DC offset + AC signal together in transistor amplifiers.',
    commonMistakes: ['Calculating P₁ + P₂ separately and adding them—power is quadratic (I²R), so Superposition does NOT apply to power!'],
    practice: [
      {
        id: 'ql-sup-1',
        mode: 'Topic-wise MCQs',
        topicId: 'superposition-theorem',
        topicTitle: 'Superposition Theorem',
        difficulty: 'Intermediate',
        question: 'Which quantity CANNOT be calculated directly by summing individual Superposition contributions?',
        options: ['Branch current', 'Node voltage', 'Resistors’ dissipated power (I²R)', 'Op-amp linear output voltage'],
        correctIndex: 2,
        explanation: 'Power P = I²R is nonlinear (quadratic). You must sum voltages/currents first, then calculate power from the total.',
      },
    ],
  },
  {
    id: 'max-power-transfer',
    name: 'Maximum Power Transfer Theorem',
    category: 'Network Theorems',
    shortIdea: 'A resistive load receives maximum power from a linear source when R_L equals R_th.',
    keywords: ['maximum power transfer', 'impedance matching', 'rth', 'efficiency', 'load'],
    interactiveDemoType: 'max-power',
    statement:
      'A resistive load connected to a DC linear network receives maximum possible power when the load resistance R_L equals the Thevenin equivalent resistance R_th of the source network.',
    simpleExplanation:
      'If R_L is too small, current is high but load voltage collapses. If R_L is too large, voltage is high but current drops. The sweet spot for peak watts is R_L = R_th!',
    formula: 'R_L = R_th   ⇒   P_max = V_th² / (4 × R_th)',
    symbolMeanings: [
      { symbol: 'P_max', meaning: 'Peak deliverable load power (at 50% efficiency)', unit: 'Watt (W)' },
      { symbol: 'R_th', meaning: 'Internal / Thevenin source resistance', unit: 'Ohm (Ω)' },
    ],
    diagramType: 'maxpower',
    conditions: ['Applies to variable load R_L driven by a fixed V_th and R_th (for AC, Z_L = Z_th*, complex conjugate).'],
    derivationSteps: [
      'P_L = I_L² R_L = [V_th / (R_th + R_L)]² × R_L.',
      'Differentiate dP_L/dR_L = 0 => (R_th + R_L) − 2R_L = 0 => R_L = R_th.',
      'Substituting R_L = R_th gives P_max = V_th² / (4R_th).',
    ],
    solvedExample: {
      problem: 'An amplifier output has V_th = 12 V and R_th = 8 Ω. Which speaker impedance extracts maximum power, and what is P_max?',
      given: ['V_th = 12 V', 'R_th = 8 Ω'],
      steps: [
        'Match R_L = R_th = 8 Ω.',
        'P_max = 12² / (4 × 8) = 144 / 32 = 4.5 W.',
      ],
      answer: 'R_L = 8 Ω, P_max = 4.5 W',
    },
    realWorldApplication: 'RF antenna impedance matching (50 Ω), audio speaker matching, and solar MPPT trackers.',
    commonMistakes: ['Assuming power grids aim for R_L = R_th—at R_L = R_th efficiency is only 50%, whereas power grids want >95% efficiency (R_L ≫ R_th).'],
    practice: [
      {
        id: 'ql-mpt-1',
        mode: 'Numerical Problems',
        topicId: 'max-power-transfer',
        topicTitle: 'Maximum Power Transfer Theorem',
        difficulty: 'Intermediate',
        question: 'At maximum power transfer (R_L = R_th) in a DC circuit, what is the power transfer efficiency?',
        options: ['25%', '50%', '75%', '100%'],
        correctIndex: 1,
        explanation: 'Because R_L = R_th, half the power is dissipated inside R_th and half in R_L, giving exactly 50% efficiency.',
      },
    ],
  },
  {
    id: 'source-transformation',
    name: 'Source Transformation & Star-Delta Principle',
    category: 'Network Principles',
    shortIdea: 'Convert a practical voltage source into an equivalent current source—and simplify 3-node Delta/Wye networks.',
    keywords: ['source transformation', 'star delta', 'wye delta', 'duality', 'reciprocity', 'millman'],
    interactiveDemoType: 'none',
    statement:
      'A practical voltage source (V_s in series with R) is externally equivalent to a practical current source (I_s = V_s / R in parallel with R).',
    simpleExplanation:
      'Just like exchanging coins for notes of equal total value, swapping series voltage sources for parallel current sources lets you merge parallel branches effortlessly.',
    formula: 'I_s = V_s / R   ⇔   V_s = I_s × R',
    symbolMeanings: [
      { symbol: 'V_s', meaning: 'Series source voltage', unit: 'Volt (V)' },
      { symbol: 'I_s', meaning: 'Parallel source current', unit: 'Ampere (A)' },
      { symbol: 'R', meaning: 'Internal resistance (same value in both)', unit: 'Ohm (Ω)' },
    ],
    diagramType: 'thevenin',
    conditions: ['Equivalence holds strictly at the external terminals (internal power dissipation differs).'],
    derivationSteps: [
      'Both circuits produce identical open-circuit voltage V_s = I_s·R and identical short-circuit current I_s = V_s/R.',
    ],
    solvedExample: {
      problem: 'Convert a 24 V source in series with 6 Ω into an equivalent current source.',
      given: ['V_s = 24 V', 'R = 6 Ω'],
      steps: ['I_s = 24 V / 6 Ω = 4 A in parallel with 6 Ω.'],
      answer: '4 A parallel with 6 Ω',
    },
    realWorldApplication: 'Collapsing multi-branch bridge circuits and 3-phase Star-Delta motor starter analysis.',
    commonMistakes: ['Changing the resistance value during source transformation—R stays identical!'],
    practice: [
      {
        id: 'ql-src-1',
        mode: 'Numerical Problems',
        topicId: 'source-transformation',
        topicTitle: 'Source Transformation',
        difficulty: 'Intermediate',
        question: 'A 3 A current source in parallel with a 4 Ω resistor transforms into what voltage source?',
        options: ['0.75 V in series with 4 Ω', '12 V in series with 4 Ω', '12 V in parallel with 4 Ω', '7 V in series with 4 Ω'],
        correctIndex: 1,
        explanation: 'V_s = I_s × R = 3 A × 4 Ω = 12 V placed in series with the same 4 Ω resistor.',
      },
    ],
  },
];
