import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateBreadboardCircuit } from './circuitSolver';
import { searchElectoLearn } from './searchEngine';
import { calculateQuizAccuracy, computeStreaksFromActivity, solveTheveninCircuit } from './theveninMath';
import type { BreadboardWire, PlacedComponent } from '../types/electolearn';

test('Thevenin equivalent calculates Vth, Rth, and maximum power transfer accurately', () => {
  // Vs = 12V, R1 = 1000 ohm, R2 = 1000 ohm => Vth = 6V, Rth = 500 ohm
  const matched = solveTheveninCircuit({ vs: 12, r1: 1000, r2: 1000, rLoad: 500 });
  assert.equal(matched.vTh, 6);
  assert.equal(matched.rTh, 500);
  assert.equal(matched.vLoad, 3);
  assert.equal(matched.iLoadMa, 6);
  assert.equal(matched.pLoadMw, 18);
  assert.equal(matched.isMaxPowerMatched, true);

  const unmatched = solveTheveninCircuit({ vs: 12, r1: 1000, r2: 1000, rLoad: 1500 });
  assert.equal(unmatched.isMaxPowerMatched, false);
  assert.ok(unmatched.pLoadMw < matched.pLoadMw);
});

test('Breadboard circuit solver lights LED when connected in series with resistor across 5V rail', () => {
  const components: PlacedComponent[] = [
    {
      id: 'r1',
      type: 'resistor',
      label: 'R1',
      value: 220,
      rotation: 0,
      terminals: [
        { label: '1', holeId: 'E-2' },
        { label: '2', holeId: 'E-6' },
      ],
    },
    {
      id: 'led1',
      type: 'led',
      label: 'LED1',
      value: 2.0,
      color: 'cyan',
      rotation: 0,
      terminals: [
        { label: 'Anode', holeId: 'D-6' },
        { label: 'Cathode', holeId: 'D-10' },
      ],
    },
  ];
  const wires: BreadboardWire[] = [
    { id: 'w1', fromHole: 'top-pos-2', toHole: 'A-2', color: 'red' },
    { id: 'w2', fromHole: 'A-10', toHole: 'top-neg-10', color: 'slate' },
  ];

  const sim = simulateBreadboardCircuit(components, wires, { supplyVoltage: 5 });
  assert.equal(sim.hasClosedLoop, true);
  assert.equal(sim.isShortCircuit, false);
  assert.equal(sim.componentMeasurements['led1'].isLit, true);
  // I = (5 - 2) / (220 + 15) ≈ 12.77 mA
  assert.ok(sim.componentMeasurements['led1'].currentMa > 10 && sim.componentMeasurements['led1'].currentMa < 15);
});

test('Breadboard circuit solver blocks current when switch is open and conducts when closed', () => {
  const baseComponents: PlacedComponent[] = [
    {
      id: 'sw1',
      type: 'slide-switch',
      label: 'SW1',
      value: 0,
      closed: false,
      rotation: 0,
      terminals: [
        { label: 'IN', holeId: 'E-2' },
        { label: 'OUT', holeId: 'E-5' },
      ],
    },
    {
      id: 'r1',
      type: 'resistor',
      label: 'R1',
      value: 330,
      rotation: 0,
      terminals: [
        { label: '1', holeId: 'D-5' },
        { label: '2', holeId: 'D-9' },
      ],
    },
  ];
  const wires: BreadboardWire[] = [
    { id: 'w1', fromHole: 'top-pos-2', toHole: 'A-2', color: 'red' },
    { id: 'w2', fromHole: 'A-9', toHole: 'top-neg-9', color: 'slate' },
  ];

  const openSim = simulateBreadboardCircuit(baseComponents, wires, { supplyVoltage: 9 });
  assert.equal(openSim.hasClosedLoop, false);

  const closedComponents = baseComponents.map((c) => (c.id === 'sw1' ? { ...c, closed: true } : c));
  const closedSim = simulateBreadboardCircuit(closedComponents, wires, { supplyVoltage: 9 });
  assert.equal(closedSim.hasClosedLoop, true);
  assert.ok(closedSim.componentMeasurements['r1'].currentMa > 25);
});

test('Streak calculation tracks consecutive active days and resets on gap', () => {
  const streaks = computeStreaksFromActivity(
    {
      '2026-12-10': { dateKey: '2026-12-10', minutes: 15, actionsCount: 2 },
      '2026-12-15': { dateKey: '2026-12-15', minutes: 20, actionsCount: 3 },
      '2026-12-16': { dateKey: '2026-12-16', minutes: 30, actionsCount: 4 },
      '2026-12-17': { dateKey: '2026-12-17', minutes: 10, actionsCount: 1 },
    },
    '2026-12-17',
  );
  assert.equal(streaks.currentStreak, 3);
  assert.equal(streaks.longestStreak, 3);
  assert.equal(streaks.activeDaysCount, 4);
  assert.equal(calculateQuizAccuracy(4, 5), 80);
});

test('Search engine matches natural questions across lessons, components, and formulas', () => {
  const capResults = searchElectoLearn('What is a capacitor?');
  assert.ok(capResults.length >= 3);
  assert.ok(capResults.some((r) => r.group === 'Components' && r.targetId === 'capacitor'));
  assert.ok(capResults.some((r) => r.group === 'Lessons' && r.targetId === 'lesson-capacitor-charging'));

  const transResults = searchElectoLearn('How does a transistor work?');
  assert.ok(transResults.some((r) => r.group === 'Components' && r.targetId === 'npn-transistor'));
});
