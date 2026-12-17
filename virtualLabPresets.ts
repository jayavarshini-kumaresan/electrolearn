import type { GuidedExperiment } from '../types/electolearn';

export const VIRTUAL_LAB_EXPERIMENTS: GuidedExperiment[] = [
  {
    id: 'exp-led-switch',
    title: '1. Switched LED & Current Limiter',
    difficulty: 'Beginner',
    objective: 'Wire a slide switch, 220 Ω current-limiting resistor, and cyan LED in series across a 5 V rail, then measure current and brightness.',
    steps: [
      'Observe the red wire feeding +5 V from the top rail into column 2 (A-2).',
      'Click the Slide Switch (SW1) to toggle it between OPEN (OFF) and CLOSED (ON).',
      'Adjust the R1 resistor value slider from 220 Ω to 1000 Ω or 50 Ω and watch LED brightness and mA current respond live.',
    ],
    expectedBehavior: 'With SW1 closed at 5 V and R1 = 220 Ω, LED current is ~12.8 mA (Lit). Dropping R1 below 80 Ω triggers an Overcurrent warning (> 35 mA).',
    supplyVoltage: 5,
    components: [
      {
        id: 'sw-1',
        type: 'slide-switch',
        label: 'SW1',
        value: 0,
        closed: true,
        rotation: 0,
        terminals: [
          { label: 'IN', holeId: 'E-2' },
          { label: 'OUT', holeId: 'E-5' },
        ],
      },
      {
        id: 'r-1',
        type: 'resistor',
        label: 'R1',
        value: 220,
        rotation: 0,
        terminals: [
          { label: '1', holeId: 'D-5' },
          { label: '2', holeId: 'D-10' },
        ],
      },
      {
        id: 'led-1',
        type: 'led',
        label: 'LED1',
        value: 2.0,
        color: 'cyan',
        rotation: 0,
        terminals: [
          { label: 'A (+)', holeId: 'C-10' },
          { label: 'K (−)', holeId: 'C-14' },
        ],
      },
    ],
    wires: [
      { id: 'w-1', fromHole: 'top-pos-2', toHole: 'A-2', color: 'red' },
      { id: 'w-2', fromHole: 'A-14', toHole: 'top-neg-14', color: 'slate' },
    ],
  },
  {
    id: 'exp-rc-charge',
    title: '2. Capacitor RC Charging & Discharging',
    difficulty: 'Intermediate',
    objective: 'Observe how a 470 µF capacitor charges through R1 (1 kΩ) when SW1 is closed, and discharges through LED1 + R2 when SW1 opens.',
    steps: [
      'Watch the Capacitor Voltage readout climb gradually when SW1 is Closed.',
      'Click SW1 to Open the supply path and observe the capacitor sustaining the LED briefly while discharging.',
      'Try changing the supply voltage between 5 V and 12 V to see stored charge respond.',
    ],
    expectedBehavior: 'Capacitor voltage rises exponentially toward 5 V with time constant τ = R·C, then discharges smoothly through the LED load when disconnected.',
    supplyVoltage: 6,
    components: [
      {
        id: 'sw-rc',
        type: 'slide-switch',
        label: 'SW1',
        value: 0,
        closed: true,
        rotation: 0,
        terminals: [
          { label: 'IN', holeId: 'E-2' },
          { label: 'OUT', holeId: 'E-5' },
        ],
      },
      {
        id: 'r-chg',
        type: 'resistor',
        label: 'R_chg',
        value: 470,
        rotation: 0,
        terminals: [
          { label: '1', holeId: 'D-5' },
          { label: '2', holeId: 'D-10' },
        ],
      },
      {
        id: 'cap-1',
        type: 'capacitor',
        label: 'C1',
        value: 470,
        rotation: 0,
        terminals: [
          { label: '+', holeId: 'E-10' },
          { label: '−', holeId: 'E-14' },
        ],
      },
      {
        id: 'r-load',
        type: 'resistor',
        label: 'R_load',
        value: 330,
        rotation: 0,
        terminals: [
          { label: '1', holeId: 'B-10' },
          { label: '2', holeId: 'B-18' },
        ],
      },
      {
        id: 'led-rc',
        type: 'led',
        label: 'LED1',
        value: 2.0,
        color: 'amber',
        rotation: 0,
        terminals: [
          { label: 'A (+)', holeId: 'C-18' },
          { label: 'K (−)', holeId: 'C-22' },
        ],
      },
    ],
    wires: [
      { id: 'w-rc-1', fromHole: 'top-pos-2', toHole: 'A-2', color: 'red' },
      { id: 'w-rc-2', fromHole: 'A-14', toHole: 'top-neg-14', color: 'slate' },
      { id: 'w-rc-3', fromHole: 'A-22', toHole: 'top-neg-22', color: 'slate' },
    ],
  },
  {
    id: 'exp-npn-switch',
    title: '3. NPN Transistor Electronic Switch',
    difficulty: 'Intermediate',
    objective: 'Use a low-current Base signal (controlled by Push Button BTN1 + 2.2 kΩ R_base) to switch a DC Motor and LED on the Collector.',
    steps: [
      'Initially BTN1 is Open: notice V_BE = 0 V, transistor is in Cut-off (OFF), and the LED/Motor stay off.',
      'Click BTN1 to press/latch the base trigger ON: small Base current saturates Q1, driving the LED and Collector loop!',
    ],
    expectedBehavior: 'Toggling BTN1 transitions Q1 cleanly between Cut-off (OFF) and Active/Saturation (ON).',
    supplyVoltage: 9,
    components: [
      {
        id: 'btn-base',
        type: 'push-button',
        label: 'BTN1',
        value: 0,
        closed: false,
        rotation: 0,
        terminals: [
          { label: '1', holeId: 'E-2' },
          { label: '2', holeId: 'E-5' },
        ],
      },
      {
        id: 'r-base',
        type: 'resistor',
        label: 'R_base',
        value: 2200,
        rotation: 0,
        terminals: [
          { label: '1', holeId: 'D-5' },
          { label: '2', holeId: 'D-12' },
        ],
      },
      {
        id: 'q-1',
        type: 'transistor-npn',
        label: 'Q1 (NPN)',
        value: 100,
        rotation: 0,
        terminals: [
          { label: 'E', holeId: 'E-11' },
          { label: 'B', holeId: 'E-12' },
          { label: 'C', holeId: 'E-13' },
        ],
      },
      {
        id: 'led-col',
        type: 'led',
        label: 'LED1',
        value: 2.0,
        color: 'emerald',
        rotation: 0,
        terminals: [
          { label: 'A (+)', holeId: 'C-17' },
          { label: 'K (−)', holeId: 'C-13' },
        ],
      },
      {
        id: 'r-col',
        type: 'resistor',
        label: 'R_col',
        value: 330,
        rotation: 0,
        terminals: [
          { label: '1', holeId: 'B-21' },
          { label: '2', holeId: 'B-17' },
        ],
      },
    ],
    wires: [
      { id: 'w-npn-1', fromHole: 'top-pos-2', toHole: 'A-2', color: 'red' },
      { id: 'w-npn-2', fromHole: 'top-pos-21', toHole: 'A-21', color: 'red' },
      { id: 'w-npn-3', fromHole: 'A-11', toHole: 'top-neg-11', color: 'slate' },
    ],
  },
  {
    id: 'exp-motor-pot',
    title: '4. DC Motor & Potentiometer Control',
    difficulty: 'Beginner',
    objective: 'Connect a DC Motor across a 9 V supply controlled by a slide switch and observe motor RPM and current draw.',
    steps: [
      'Adjust supply voltage from 3 V to 12 V and watch DC Motor RPM respond proportionally.',
      'Toggle SW1 to test motor start/stop behavior.',
    ],
    expectedBehavior: 'Motor spins faster as voltage rises and stops immediately when SW1 opens.',
    supplyVoltage: 9,
    components: [
      {
        id: 'sw-m',
        type: 'slide-switch',
        label: 'SW1',
        value: 0,
        closed: true,
        rotation: 0,
        terminals: [
          { label: 'IN', holeId: 'E-3' },
          { label: 'OUT', holeId: 'E-6' },
        ],
      },
      {
        id: 'r-m',
        type: 'resistor',
        label: 'R_ser',
        value: 22,
        rotation: 0,
        terminals: [
          { label: '1', holeId: 'D-6' },
          { label: '2', holeId: 'D-11' },
        ],
      },
      {
        id: 'mot-1',
        type: 'dc-motor',
        label: 'M1',
        value: 24,
        rotation: 0,
        terminals: [
          { label: '+', holeId: 'C-11' },
          { label: '−', holeId: 'C-16' },
        ],
      },
    ],
    wires: [
      { id: 'w-m1', fromHole: 'top-pos-3', toHole: 'A-3', color: 'red' },
      { id: 'w-m2', fromHole: 'A-16', toHole: 'top-neg-16', color: 'slate' },
    ],
  },
];
