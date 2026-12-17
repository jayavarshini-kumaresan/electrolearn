import type { ProjectData } from '../types/electolearn';

export const PROJECTS_DATA: ProjectData[] = [
  {
    id: 'proj-led-limiter',
    title: 'Current-Limited LED Indicator & Switch Circuit',
    difficulty: 'Beginner',
    estimatedTime: '20 min',
    introduction:
      'Build the foundational breadboard circuit every electronics engineer masters first: safely powering an LED with a calculated current-limiting resistor and mechanical switch.',
    componentsRequired: [
      '1× 5 V DC Power Supply or 9 V Battery',
      '1× 220 Ω Resistor (or 470 Ω for 9 V)',
      '1× 5 mm Cyan or Red LED',
      '1× Slide Switch or Push Button',
      'Jumper Wires & Solderless Breadboard',
    ],
    circuitOverview: '5 V (+) → Slide Switch → 220 Ω Resistor → LED Anode (+) → LED Cathode (−) → Ground (−)',
    workingPrinciple:
      'When the switch closes, 5 V pushes current through the 220 Ω resistor and forward-biased LED (~2.0 V drop). The resistor absorbs the remaining 3.0 V so current stays safely at 3.0 / 220 ≈ 13.6 mA.',
    buildingSteps: [
      'Connect the 5 V supply positive (+) and ground (−) leads to the top red and blue breadboard power rails.',
      'Insert the slide switch across columns 2 and 5 on row E.',
      'Bridge the 220 Ω resistor from column 5 (row D) to column 9 (row D).',
      'Insert the LED Anode (long leg) in column 9 (row C) and Cathode (short leg) in column 13 (row C).',
      'Run a jumper wire from top +V rail to A-2, and from A-13 to top GND rail.',
    ],
    expectedOutput: 'Toggling the switch ON illuminates the LED cleanly at ~13 mA; toggling OFF extinguishes it immediately.',
    applications: ['Power-on board indicators', 'Continuity testers', 'Microcontroller GPIO test rigs'],
    commonMistakes: [
      'Reversing LED Anode and Cathode legs so the diode reverse-biases and stays dark.',
      'Forgetting the series resistor, causing overcurrent failure.',
    ],
    extensionChallenges: [
      'Swap the 220 Ω resistor for 1 kΩ and measure the drop in LED brightness and current.',
      'Add a second LED in parallel with its own dedicated 220 Ω resistor.',
    ],
    virtualLabPresetId: 'exp-led-switch',
  },
  {
    id: 'proj-rc-flasher',
    title: 'Capacitor Charge & Discharge Energy Buffer',
    difficulty: 'Beginner',
    estimatedTime: '30 min',
    introduction:
      'Observe electrostatic energy storage firsthand by charging an electrolytic capacitor through a resistor and watching it keep an LED glowing even after power disconnects.',
    componentsRequired: [
      '1× 5 V DC Supply',
      '1× 470 µF Electrolytic Capacitor',
      '1× 220 Ω Resistor & 1× 1 kΩ Resistor',
      '1× Slide Switch',
      '1× LED',
    ],
    circuitOverview: '5 V (+) → Switch → 220 Ω → Parallel [470 µF Capacitor || (1 kΩ + LED)] → GND',
    workingPrinciple:
      'With the switch closed, current charges the 470 µF capacitor up to ~5 V while powering the LED. Opening the switch isolates the battery, and the capacitor discharges exponentially through the 1 kΩ + LED branch over τ = R·C.',
    buildingSteps: [
      'Observe capacitor polarity: connect the striped negative lead (−) to the ground column and positive lead (+) to the resistor node.',
      'Place the 220 Ω charging resistor from the switch output to the capacitor positive column.',
      'Connect the LED and 1 kΩ resistor in parallel across the capacitor to Ground.',
      'Close the switch for 3 seconds to charge, then open the switch and watch the LED fade smoothly.',
    ],
    expectedOutput: 'The LED lights immediately when the switch closes and fades out gradually over ~1–2 seconds after opening.',
    applications: ['Power-loss backup hold-up circuits', 'Soft fade-out cabin dome lights', 'Audio decoupling stages'],
    commonMistakes: ['Installing the electrolytic capacitor backwards across the supply rail.'],
    extensionChallenges: ['Double the capacitance to 1000 µF and time how much longer the LED stays lit.'],
    virtualLabPresetId: 'exp-rc-charge',
  },
  {
    id: 'proj-npn-driver',
    title: 'NPN Transistor Low-Side Switch Driver',
    difficulty: 'Intermediate',
    estimatedTime: '35 min',
    introduction:
      'Use a tiny base trigger current through a 10 kΩ resistor to switch a high-current LED or DC motor load cleanly using an NPN Bipolar Junction Transistor.',
    componentsRequired: [
      '1× 9 V Supply',
      '1× NPN Transistor (2N2222 / BC547)',
      '1× 10 kΩ Base Resistor & 1× 330 Ω Collector Resistor',
      '1× Push Button & 1× LED (or DC Motor)',
    ],
    circuitOverview: 'Collector path: 9 V → 330 Ω → LED → Collector; Emitter → GND. Base path: 9 V → Push Button → 10 kΩ → Base.',
    workingPrinciple:
      'Pressing the push button feeds ~0.8 mA into the Base (V_BE ≈ 0.7 V). With β ≈ 100, the Collector–Emitter channel saturates ON, sinking ~20 mA through the LED to Ground.',
    buildingSteps: [
      'Place the NPN transistor across three consecutive columns (Emitter, Base, Collector).',
      'Connect Emitter directly to the GND rail.',
      'Wire 330 Ω and the LED from +9 V down to the Collector column.',
      'Wire the push button and 10 kΩ resistor from +9 V to the Base column.',
    ],
    expectedOutput: 'With button released, Collector current is 0 mA (LED OFF). Pressing the button saturates the NPN switch and turns the LED fully ON.',
    applications: ['Microcontroller relay/motor drivers', 'Automatic dark/light sensor switches', 'Logic-level shifting'],
    commonMistakes: ['Connecting the Base directly to +9 V without the 10 kΩ current-limiting resistor.'],
    extensionChallenges: ['Replace the push button with a potentiometer voltage divider to find the exact 0.65 V cut-off threshold.'],
    virtualLabPresetId: 'exp-npn-switch',
  },
  {
    id: 'proj-bridge-rectifier',
    title: 'Full-Wave Bridge Rectifier & Regulated 5 V Supply',
    difficulty: 'Intermediate',
    estimatedTime: '45 min',
    introduction:
      'Design the classic linear AC-to-DC conversion stage: four 1N4007 diodes in a bridge, a bulk smoothing capacitor, and a 7805 voltage regulator.',
    componentsRequired: [
      '1× 12 V AC Step-Down Transformer',
      '4× 1N4007 Rectifier Diodes',
      '1× 1000 µF Electrolytic Filter Capacitor',
      '1× LM7805 5 V Regulator IC & 100 nF Ceramic Capacitor',
    ],
    circuitOverview: '12 V AC → 4-Diode Bridge → 1000 µF Bulk Filter → LM7805 → Regulated 5.0 V DC Output',
    workingPrinciple:
      'During both positive and negative AC half-cycles, two diodes conduct in pairs so output polarity stays positive. The 1000 µF capacitor fills the valleys between peaks, and the 7805 holds output rock-steady at 5.0 V.',
    buildingSteps: [
      'Arrange four 1N4007 diodes in a diamond bridge orientation, double-checking cathode bands.',
      'Connect the 1000 µF capacitor across the DC output rails of the bridge.',
      'Feed the smoothed ~15 V DC into LM7805 Pin 1 (IN), connect Pin 2 to GND, and attach 100 nF across Pin 3 (OUT) and GND.',
    ],
    expectedOutput: 'Stable 5.00 V DC output with < 10 mV ripple under load.',
    applications: ['Benchtop breadboard power supplies', 'Embedded sensor hubs', 'Industrial control rails'],
    commonMistakes: ['Reversing one diode in the bridge (creates a direct short across the transformer secondary).'],
    extensionChallenges: ['Add a heatsink to the LM7805 and measure temperature rise at 500 mA load.'],
  },
  {
    id: 'proj-opamp-comparator',
    title: 'Op-Amp Automatic Light-Sensing Switch',
    difficulty: 'Advanced',
    estimatedTime: '50 min',
    introduction:
      'Combine an LDR voltage divider, precision potentiometer reference, and an Op-Amp comparator driving a transistor relay stage for automatic night lighting.',
    componentsRequired: [
      '1× LM358 Dual Op-Amp IC',
      '1× Light Dependent Resistor (LDR)',
      '1× 10 kΩ Potentiometer & 1× 10 kΩ Fixed Resistor',
      '1× NPN Transistor + 1N4007 Flyback Diode + LED/Relay Load',
    ],
    circuitOverview: 'LDR Divider → Op-Amp Non-Inverting (+) | Potentiometer → Inverting (−) → 1 kΩ → NPN Base → Load',
    workingPrinciple:
      'As ambient light dims, LDR resistance climbs, raising voltage at the Op-Amp (+) input above the potentiometer threshold on (−). The Op-Amp swings HIGH, saturating the NPN driver.',
    buildingSteps: [
      'Build the LDR + 10 kΩ resistor divider feeding LM358 Pin 3 (+).',
      'Wire the 10 kΩ potentiometer wiper to LM358 Pin 2 (−) to adjust trigger darkness.',
      'Connect LM358 Pin 1 (OUT) through a 1 kΩ resistor to the NPN transistor Base.',
    ],
    expectedOutput: 'Covering the LDR with your hand snaps the output LED/load cleanly ON; uncovering turns it OFF.',
    applications: ['Streetlight dusk-to-dawn controllers', 'Solar garden lamps', 'Optical object counters'],
    commonMistakes: ['Omitting a small hysteresis feedback resistor, causing chatter near the light threshold.'],
    extensionChallenges: ['Add a 100 kΩ positive feedback resistor from Output to (+) to turn the comparator into a clean Schmitt Trigger.'],
  },
];
