import type {
  BreadboardWire,
  CircuitComponentMeasurement,
  CircuitSimulationResult,
  PlacedComponent,
} from '../types/electolearn';

/**
 * Generates canonical internal net IDs for a standard 30-column solderless breadboard.
 * - Top rails: `top-pos-1..30` all share `rail-top-pos`; `top-neg-1..30` share `rail-top-neg`.
 * - Bottom rails: `bot-pos-1..30` share `rail-bot-pos`; `bot-neg-1..30` share `rail-bot-neg`.
 * - Top terminal strips: rows `A`..`E`, cols `1`..`30` -> each column shares `strip-top-{col}`.
 * - Bottom terminal strips: rows `F`..`J`, cols `1`..`30` -> each column shares `strip-bot-{col}`.
 */
export function getBreadboardBaseNet(holeId: string): string {
  if (holeId.startsWith('top-pos-')) return 'rail-top-pos';
  if (holeId.startsWith('top-neg-')) return 'rail-top-neg';
  if (holeId.startsWith('bot-pos-')) return 'rail-bot-pos';
  if (holeId.startsWith('bot-neg-')) return 'rail-bot-neg';

  const match = /^([A-J])-(\d{1,2})$/.exec(holeId);
  if (match) {
    const row = match[1];
    const col = match[2];
    if ('ABCDE'.includes(row)) return `strip-top-${col}`;
    return `strip-bot-${col}`;
  }
  return holeId;
}

class UnionFind {
  private parent = new Map<string, string>();

  find(x: string): string {
    if (!this.parent.has(x)) {
      this.parent.set(x, x);
      return x;
    }
    const p = this.parent.get(x)!;
    if (p === x) return x;
    const root = this.find(p);
    this.parent.set(x, root);
    return root;
  }

  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) {
      this.parent.set(rb, ra);
    }
  }
}

/**
 * Solves a linear system A * x = b using Gaussian elimination with partial pivoting.
 */
function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  if (n === 0) return [];
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(M[r][col]);
      if (val > maxVal) {
        maxVal = val;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-12) return null;
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const pivot = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot;
      if (Math.abs(factor) < 1e-15) continue;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = M[r][n];
    for (let c = r + 1; c < n; c++) {
      sum -= M[r][c] * x[c];
    }
    x[r] = sum / M[r][r];
  }
  return x;
}

export interface SimulationOptions {
  supplyVoltage: number;
  capacitorVoltages?: Record<string, number>;
  dtSeconds?: number;
}

/**
 * Deterministic educational Modified Nodal Analysis (MNA) circuit solver for the ElectoLearn Virtual Breadboard.
 * Supports:
 * - DC power rails (+V / GND) & battery packs
 * - Resistors, Potentiometers (3-terminal voltage divider), Inductors (DC steady resistance), Switches & Push buttons
 * - Silicon Diodes (~0.7V drop) and LEDs (~2.0V forward drop, brightness & overcurrent detection)
 * - NPN Transistors (E, B, C) active/saturation switching model
 * - Capacitors (transient RC integration using backward-Euler companion model)
 * - DC & Vibration Motors (modeled with internal armature resistance + RPM proportional to terminal voltage)
 */
export function simulateBreadboardCircuit(
  components: PlacedComponent[],
  wires: BreadboardWire[],
  options: SimulationOptions,
): CircuitSimulationResult {
  const uf = new UnionFind();
  const warnings: string[] = [];

  // Pre-seed main rails
  uf.find('rail-top-pos');
  uf.find('rail-top-neg');
  uf.find('rail-bot-pos');
  uf.find('rail-bot-neg');

  // Union wires
  for (const wire of wires) {
    const n1 = getBreadboardBaseNet(wire.fromHole);
    const n2 = getBreadboardBaseNet(wire.toHole);
    uf.union(n1, n2);
  }

  // Union closed switches & push buttons
  for (const comp of components) {
    if ((comp.type === 'slide-switch' || comp.type === 'push-button') && comp.closed) {
      if (comp.terminals.length >= 2) {
        uf.union(
          getBreadboardBaseNet(comp.terminals[0].holeId),
          getBreadboardBaseNet(comp.terminals[1].holeId),
        );
      }
    }
  }

  // Map every referenced hole to its electrical root net
  const holeToNet: Record<string, string> = {};
  const allHoles = new Set<string>([
    'top-pos-1',
    'top-neg-1',
    'bot-pos-1',
    'bot-neg-1',
  ]);
  for (const w of wires) {
    allHoles.add(w.fromHole);
    allHoles.add(w.toHole);
  }
  for (const c of components) {
    for (const t of c.terminals) {
      allHoles.add(t.holeId);
    }
  }

  const netRoots = new Set<string>();
  for (const hole of allHoles) {
    const root = uf.find(getBreadboardBaseNet(hole));
    holeToNet[hole] = root;
    netRoots.add(root);
  }

  // Ground reference is top negative rail (or bottom negative rail if top isn't used)
  const gndNet = uf.find('rail-top-neg');
  const posRailNet = uf.find('rail-top-pos');

  // Detect direct short across supply rail
  if (gndNet === posRailNet && options.supplyVoltage > 0) {
    warnings.push('Short circuit detected directly between +V and GND rails.');
  }

  // Collect independent voltage sources: main bench supply + any placed battery components
  interface VoltageSource {
    posNet: string;
    negNet: string;
    voltage: number;
  }
  const voltageSources: VoltageSource[] = [];
  if (options.supplyVoltage > 0) {
    voltageSources.push({
      posNet: posRailNet,
      negNet: gndNet,
      voltage: options.supplyVoltage,
    });
  }
  for (const comp of components) {
    if (comp.type === 'battery' && comp.terminals.length >= 2) {
      const pNet = holeToNet[comp.terminals[0].holeId];
      const nNet = holeToNet[comp.terminals[1].holeId];
      if (pNet === nNet && comp.value > 0) {
        warnings.push(`${comp.label} terminals are shorted on the same breadboard row.`);
      } else {
        voltageSources.push({ posNet: pNet, negNet: nNet, voltage: comp.value });
      }
    }
  }

  // Build list of non-ground nodes
  const nonGroundNets = Array.from(netRoots).filter((n) => n !== gndNet);
  const netIndex = new Map<string, number>();
  nonGroundNets.forEach((n, idx) => netIndex.set(n, idx));

  const N = nonGroundNets.length;
  const M = voltageSources.length;
  const dim = N + M;

  // Iterative solver (up to 12 passes for nonlinear diodes, LEDs, and NPN transistors)
  let prevVoltages = new Array<number>(N).fill(0);
  let lastSolution: number[] | null = null;
  const dt = Math.max(0.01, options.dtSeconds ?? 0.05);

  for (let iter = 0; iter < 12; iter++) {
    const G: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0));
    const rhs: number[] = new Array<number>(dim).fill(0);

    // Tiny conductance to ground on every node to prevent singular floating subcircuits
    for (let i = 0; i < N; i++) {
      G[i][i] += 1e-9;
    }

    const addConductance = (n1: string, n2: string, g: number) => {
      const i1 = netIndex.get(n1);
      const i2 = netIndex.get(n2);
      if (i1 !== undefined) G[i1][i1] += g;
      if (i2 !== undefined) G[i2][i2] += g;
      if (i1 !== undefined && i2 !== undefined) {
        G[i1][i2] -= g;
        G[i2][i1] -= g;
      }
    };

    const addCurrentSource = (fromNet: string, toNet: string, current: number) => {
      // Current leaves `fromNet` and enters `toNet`
      const iFrom = netIndex.get(fromNet);
      const iTo = netIndex.get(toNet);
      if (iFrom !== undefined) rhs[iFrom] -= current;
      if (iTo !== undefined) rhs[iTo] += current;
    };

    const getNetV = (net: string): number => {
      if (net === gndNet) return 0;
      const idx = netIndex.get(net);
      return idx !== undefined ? prevVoltages[idx] : 0;
    };

    // Stamp voltage sources
    voltageSources.forEach((vs, sIdx) => {
      const row = N + sIdx;
      const iPos = netIndex.get(vs.posNet);
      const iNeg = netIndex.get(vs.negNet);
      if (iPos !== undefined) {
        G[iPos][row] += 1;
        G[row][iPos] += 1;
      }
      if (iNeg !== undefined) {
        G[iNeg][row] -= 1;
        G[row][iNeg] -= 1;
      }
      // Small series internal resistance (0.05 ohm) on voltage source to keep matrix nonsingular even on shorts
      G[row][row] -= 0.05;
      rhs[row] = vs.voltage;
    });

    // Stamp passive & active components
    for (const comp of components) {
      if (comp.terminals.length < 2) continue;
      const n0 = holeToNet[comp.terminals[0].holeId];
      const n1 = holeToNet[comp.terminals[1].holeId];

      if (comp.type === 'resistor') {
        const r = Math.max(1, comp.value);
        addConductance(n0, n1, 1 / r);
      } else if (comp.type === 'inductor') {
        // Low DC winding resistance
        addConductance(n0, n1, 1 / 2);
      } else if (comp.type === 'dc-motor') {
        addConductance(n0, n1, 1 / 24);
      } else if (comp.type === 'vibration-motor') {
        addConductance(n0, n1, 1 / 35);
      } else if (comp.type === 'potentiometer' && comp.terminals.length >= 3) {
        const nWiper = holeToNet[comp.terminals[1].holeId];
        const nEnd = holeToNet[comp.terminals[2].holeId];
        const totalR = Math.max(100, comp.value);
        const rawRatio = comp.wiperRatio ?? (comp.closed === undefined ? 0.5 : Number(comp.closed));
        const ratio = Math.min(0.98, Math.max(0.02, rawRatio));
        const r1 = totalR * ratio;
        const r2 = totalR * (1 - ratio);
        addConductance(n0, nWiper, 1 / r1);
        addConductance(nWiper, nEnd, 1 / r2);
      } else if (comp.type === 'capacitor') {
        // Backward-Euler companion model: G_eq = C / dt, I_eq = G_eq * V_prev
        const cFarads = Math.max(1e-6, comp.value * 1e-6);
        const gEq = cFarads / dt;
        const vPrev = options.capacitorVoltages?.[comp.id] ?? 0;
        addConductance(n0, n1, gEq);
        // Norton equivalent current source from n1 to n0
        addCurrentSource(n1, n0, gEq * vPrev);
      } else if (comp.type === 'diode' || comp.type === 'led') {
        const vf = comp.type === 'led' ? 2.0 : 0.7;
        const rOn = comp.type === 'led' ? 15 : 8;
        const vAnode = getNetV(n0);
        const vCathode = getNetV(n1);
        const vd = vAnode - vCathode;
        if (vd >= vf - 0.15) {
          const gOn = 1 / rOn;
          addConductance(n0, n1, gOn);
          // I_anode_to_cathode = (V_anode - V_cathode - Vf) * gOn
          // Moving -Vf*gOn to RHS injects +Vf*gOn into anode and -Vf*gOn into cathode
          addCurrentSource(n1, n0, vf / rOn);
        } else {
          // Reverse-biased leakage
          addConductance(n0, n1, 1e-7);
        }
      } else if (comp.type === 'transistor-npn' && comp.terminals.length >= 3) {
        // Terminals: 0 = Emitter, 1 = Base, 2 = Collector
        const nE = holeToNet[comp.terminals[0].holeId];
        const nB = holeToNet[comp.terminals[1].holeId];
        const nC = holeToNet[comp.terminals[2].holeId];
        const vBE = getNetV(nB) - getNetV(nE);
        if (vBE >= 0.65) {
          // Base-emitter diode forward drop
          const rBE = 120;
          addConductance(nB, nE, 1 / rBE);
          addCurrentSource(nE, nB, 0.65 / rBE);
          // Collector-emitter saturated/active switch conductance proportional to base overdrive
          const iBase = Math.max(0, (vBE - 0.65) / rBE);
          const gCE = Math.min(0.25, Math.max(0.02, iBase * 80));
          addConductance(nC, nE, gCE);
        } else {
          addConductance(nB, nE, 1e-7);
          addConductance(nC, nE, 1e-7);
        }
      }
    }

    const sol = solveLinearSystem(G, rhs);
    if (!sol) break;
    lastSolution = sol;
    const nextV = sol.slice(0, N);
    let maxDiff = 0;
    for (let i = 0; i < N; i++) {
      maxDiff = Math.max(maxDiff, Math.abs(nextV[i] - prevVoltages[i]));
    }
    prevVoltages = nextV;
    if (maxDiff < 1e-4 && iter >= 2) break;
  }

  const nodeVoltages: Record<string, number> = { [gndNet]: 0 };
  nonGroundNets.forEach((net, idx) => {
    const val = lastSolution ? lastSolution[idx] : 0;
    nodeVoltages[net] = Number.isFinite(val) ? Number(val.toFixed(3)) : 0;
  });

  // Compute component-level measurements
  const componentMeasurements: Record<string, CircuitComponentMeasurement> = {};
  for (const comp of components) {
    if (comp.terminals.length < 2) continue;
    const n0 = holeToNet[comp.terminals[0].holeId];
    const n1 = holeToNet[comp.terminals[1].holeId];
    const v0 = nodeVoltages[n0] ?? 0;
    const v1 = nodeVoltages[n1] ?? 0;
    const vDrop = v0 - v1;

    if (comp.type === 'resistor') {
      const r = Math.max(1, comp.value);
      const currentMa = (vDrop / r) * 1000;
      const powerMw = Math.abs(vDrop * currentMa);
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: Number(vDrop.toFixed(2)),
        currentMa: Number(currentMa.toFixed(2)),
        powerMw: Number(powerMw.toFixed(2)),
        stateLabel: Math.abs(currentMa) > 0.05 ? 'Conducting' : 'Idle',
      };
    } else if (comp.type === 'led') {
      const vf = 2.0;
      const currentMa = vDrop > vf - 0.1 ? Math.max(0, ((vDrop - vf) / 15) * 1000) : 0;
      const isLit = currentMa >= 0.8;
      const overCurrent = currentMa > 35;
      const brightness = Math.min(1, currentMa / 20);
      if (overCurrent) {
        warnings.push(`${comp.label} current (${currentMa.toFixed(1)} mA) exceeds 35 mA safe limit. Add or increase a series resistor.`);
      }
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: Number(vDrop.toFixed(2)),
        currentMa: Number(currentMa.toFixed(2)),
        powerMw: Number((Math.max(0, vDrop) * currentMa).toFixed(2)),
        stateLabel: overCurrent ? 'Overcurrent' : isLit ? 'Lit' : vDrop < -0.5 ? 'Reverse Biased' : 'Off',
        isLit,
        brightness,
        overCurrent,
      };
    } else if (comp.type === 'diode') {
      const currentMa = vDrop > 0.65 ? ((vDrop - 0.7) / 8) * 1000 : 0;
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: Number(vDrop.toFixed(2)),
        currentMa: Number(currentMa.toFixed(2)),
        powerMw: Number((Math.max(0, vDrop) * currentMa).toFixed(2)),
        stateLabel: currentMa > 0.2 ? 'Forward Conducting' : vDrop < -0.2 ? 'Blocking (Reverse)' : 'Below Threshold',
      };
    } else if (comp.type === 'capacitor') {
      const prevCapV = options.capacitorVoltages?.[comp.id] ?? 0;
      const cFarads = Math.max(1e-6, comp.value * 1e-6);
      const gEq = cFarads / dt;
      const currentMa = (vDrop - prevCapV) * gEq * 1000;
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: Number(vDrop.toFixed(2)),
        currentMa: Number(currentMa.toFixed(2)),
        powerMw: Number(Math.abs(vDrop * currentMa).toFixed(2)),
        capacitorVoltage: Number(vDrop.toFixed(2)),
        stateLabel:
          Math.abs(currentMa) > 0.2
            ? currentMa > 0
              ? 'Charging'
              : 'Discharging'
            : Math.abs(vDrop) > 0.2
            ? 'Charged'
            : 'Discharged',
      };
    } else if (comp.type === 'inductor') {
      const currentMa = (vDrop / 2) * 1000;
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: Number(vDrop.toFixed(2)),
        currentMa: Number(currentMa.toFixed(2)),
        powerMw: Number(Math.abs(vDrop * currentMa).toFixed(2)),
        stateLabel: Math.abs(currentMa) > 1 ? 'Magnetic Field Active' : 'Idle',
      };
    } else if (comp.type === 'dc-motor' || comp.type === 'vibration-motor') {
      const rMotor = comp.type === 'dc-motor' ? 24 : 35;
      const currentMa = (vDrop / rMotor) * 1000;
      const rpm = Math.round(Math.min(6000, Math.abs(vDrop) * 520));
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: Number(vDrop.toFixed(2)),
        currentMa: Number(currentMa.toFixed(2)),
        powerMw: Number(Math.abs(vDrop * currentMa).toFixed(2)),
        motorRpm: rpm,
        stateLabel: rpm > 120 ? `Spinning (${rpm} RPM)` : 'Stopped',
      };
    } else if (comp.type === 'transistor-npn' && comp.terminals.length >= 3) {
      const nE = holeToNet[comp.terminals[0].holeId];
      const nB = holeToNet[comp.terminals[1].holeId];
      const nC = holeToNet[comp.terminals[2].holeId];
      const vBE = (nodeVoltages[nB] ?? 0) - (nodeVoltages[nE] ?? 0);
      const vCE = (nodeVoltages[nC] ?? 0) - (nodeVoltages[nE] ?? 0);
      const iBaseMa = vBE >= 0.65 ? ((vBE - 0.65) / 120) * 1000 : 0;
      const gCE = vBE >= 0.65 ? Math.min(0.25, Math.max(0.02, (iBaseMa / 1000) * 80)) : 1e-7;
      const iCollectorMa = vCE * gCE * 1000;
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: Number(vCE.toFixed(2)),
        currentMa: Number(iCollectorMa.toFixed(2)),
        powerMw: Number(Math.abs(vCE * iCollectorMa).toFixed(2)),
        stateLabel: vBE >= 0.65 ? (vCE < 0.4 ? 'Saturation (ON)' : 'Active (ON)') : 'Cut-off (OFF)',
      };
    } else if (comp.type === 'slide-switch' || comp.type === 'push-button') {
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: comp.closed ? 0 : Number(vDrop.toFixed(2)),
        currentMa: 0,
        powerMw: 0,
        stateLabel: comp.closed ? 'Closed (ON)' : 'Open (OFF)',
      };
    } else if (comp.type === 'potentiometer' && comp.terminals.length >= 3) {
      const nWiper = holeToNet[comp.terminals[1].holeId];
      const vWiper = nodeVoltages[nWiper] ?? 0;
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: Number(vWiper.toFixed(2)),
        currentMa: Number(((vDrop / Math.max(100, comp.value)) * 1000).toFixed(2)),
        powerMw: 0,
        stateLabel: `Wiper ${vWiper.toFixed(2)} V`,
      };
    } else if (comp.type === 'battery') {
      componentMeasurements[comp.id] = {
        componentId: comp.id,
        voltageDrop: comp.value,
        currentMa: 0,
        powerMw: 0,
        stateLabel: `${comp.value} V Source`,
      };
    }
  }

  // Primary supply current is MNA branch variable at index N
  const supplyBranchCurrentA =
    options.supplyVoltage > 0 && lastSolution && lastSolution.length > N ? Math.abs(lastSolution[N]) : 0;
  const totalSupplyCurrentMa = Number((supplyBranchCurrentA * 1000).toFixed(2));
  const isShortCircuit = (gndNet === posRailNet && options.supplyVoltage > 0) || totalSupplyCurrentMa > 1500;
  const hasClosedLoop = totalSupplyCurrentMa > 0.05;
  const equivalentResistanceOhm =
    options.supplyVoltage > 0 && supplyBranchCurrentA > 1e-5
      ? Number((options.supplyVoltage / supplyBranchCurrentA).toFixed(1))
      : null;

  return {
    nodeVoltages,
    holeToNet,
    componentMeasurements,
    totalSupplyCurrentMa,
    equivalentResistanceOhm,
    warnings,
    isShortCircuit,
    hasClosedLoop,
  };
}
