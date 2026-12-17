import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  Cpu,
  FlaskConical,
  FolderOpen,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Save,
  Trash2,
  Undo2,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStudent } from '../context/StudentContext';
import { VIRTUAL_LAB_EXPERIMENTS } from '../data/virtualLabPresets';
import { getBreadboardBaseNet, simulateBreadboardCircuit } from '../lib/circuitSolver';
import type {
  BreadboardComponentType,
  BreadboardTerminal,
  BreadboardWire,
  GuidedExperiment,
  PlacedComponent,
  SavedCircuitRecord,
} from '../types/electolearn';

interface VirtualLabPageProps {
  initialTarget?: string;
}

type ToolMode = 'select' | 'wire' | 'delete' | BreadboardComponentType;

interface PaletteItem {
  type: BreadboardComponentType;
  name: string;
  defaultValue: number;
  unit: string;
  spanCols: number;
  terminalLabels: string[];
}

const PALETTE_ITEMS: PaletteItem[] = [
  { type: 'resistor', name: 'Resistor', defaultValue: 220, unit: 'Ω', spanCols: 4, terminalLabels: ['1', '2'] },
  { type: 'led', name: 'LED', defaultValue: 2.0, unit: 'V', spanCols: 3, terminalLabels: ['A (+)', 'K (−)'] },
  { type: 'capacitor', name: 'Capacitor', defaultValue: 470, unit: 'µF', spanCols: 3, terminalLabels: ['+', '−'] },
  { type: 'inductor', name: 'Inductor', defaultValue: 10, unit: 'mH', spanCols: 4, terminalLabels: ['1', '2'] },
  { type: 'diode', name: 'PN Diode', defaultValue: 0.7, unit: 'V', spanCols: 3, terminalLabels: ['A', 'K'] },
  { type: 'transistor-npn', name: 'NPN BJT', defaultValue: 100, unit: 'hFE', spanCols: 2, terminalLabels: ['E', 'B', 'C'] },
  { type: 'slide-switch', name: 'Slide Switch', defaultValue: 0, unit: '', spanCols: 3, terminalLabels: ['IN', 'OUT'] },
  { type: 'push-button', name: 'Push Button', defaultValue: 0, unit: '', spanCols: 3, terminalLabels: ['1', '2'] },
  { type: 'potentiometer', name: 'Potentiometer', defaultValue: 10000, unit: 'Ω', spanCols: 4, terminalLabels: ['1', 'W', '2'] },
  { type: 'dc-motor', name: 'DC Motor', defaultValue: 24, unit: 'Ω', spanCols: 4, terminalLabels: ['+', '−'] },
  { type: 'vibration-motor', name: 'Vib. Motor', defaultValue: 35, unit: 'Ω', spanCols: 3, terminalLabels: ['+', '−'] },
  { type: 'battery', name: 'Battery Cell', defaultValue: 3.0, unit: 'V', spanCols: 4, terminalLabels: ['+', '−'] },
];

const ROWS_TOP = ['A', 'B', 'C', 'D', 'E'] as const;
const ROWS_BOT = ['F', 'G', 'H', 'I', 'J'] as const;
const ALL_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] as const;
const COLS = Array.from({ length: 30 }, (_, i) => i + 1);

const WIRE_COLORS: { id: BreadboardWire['color']; hex: string; label: string }[] = [
  { id: 'cyan', hex: '#22d3ee', label: 'Cyan' },
  { id: 'red', hex: '#f87171', label: 'Red (+V)' },
  { id: 'slate', hex: '#94a3b8', label: 'Slate (GND)' },
  { id: 'amber', hex: '#fbbf24', label: 'Amber' },
  { id: 'emerald', hex: '#34d399', label: 'Emerald' },
];

interface HoleMeta {
  id: string;
  x: number;
  y: number;
  label: string;
}

function buildHoleGeometry(): { holes: HoleMeta[]; holeMap: Record<string, HoleMeta> } {
  const holes: HoleMeta[] = [];
  const holeMap: Record<string, HoleMeta> = {};
  const startX = 64;
  const colStep = 34;

  const pushHole = (id: string, x: number, y: number, label: string) => {
    const meta = { id, x, y, label };
    holes.push(meta);
    holeMap[id] = meta;
  };

  COLS.forEach((col, cIdx) => {
    const x = startX + cIdx * colStep;
    pushHole(`top-pos-${col}`, x, 36, `+V Rail (${col})`);
    pushHole(`top-neg-${col}`, x, 62, `GND Rail (${col})`);

    ROWS_TOP.forEach((row, rIdx) => {
      pushHole(`${row}-${col}`, x, 108 + rIdx * 22, `${row}-${col}`);
    });
    ROWS_BOT.forEach((row, rIdx) => {
      pushHole(`${row}-${col}`, x, 248 + rIdx * 22, `${row}-${col}`);
    });

    pushHole(`bot-pos-${col}`, x, 376, `Bot + Rail (${col})`);
    pushHole(`bot-neg-${col}`, x, 402, `Bot − Rail (${col})`);
  });

  return { holes, holeMap };
}

const { holes: ALL_HOLES, holeMap: HOLE_MAP } = buildHoleGeometry();

function parseHolePosition(holeId: string): { row: string; col: number } | null {
  const match = /^([A-J])-(\d{1,2})$/.exec(holeId);
  if (match) return { row: match[1], col: Number(match[2]) };
  const railMatch = /^(top-pos|top-neg|bot-pos|bot-neg)-(\d{1,2})$/.exec(holeId);
  if (railMatch) return { row: railMatch[1], col: Number(railMatch[2]) };
  return null;
}

function buildTerminalsFromAnchor(
  type: BreadboardComponentType,
  anchorHoleId: string,
  rotation: 0 | 90,
): BreadboardTerminal[] | null {
  const parsed = parseHolePosition(anchorHoleId);
  if (!parsed) return null;
  const item = PALETTE_ITEMS.find((p) => p.type === type);
  if (!item) return null;

  const isStripRow = ALL_ROWS.includes(parsed.row as (typeof ALL_ROWS)[number]);
  if (!isStripRow) return null;

  const rowIdx = ALL_ROWS.indexOf(parsed.row as (typeof ALL_ROWS)[number]);

  if (type === 'transistor-npn') {
    if (rotation === 0) {
      const c2 = Math.min(30, parsed.col + 1);
      const c3 = Math.min(30, parsed.col + 2);
      if (parsed.col > 28) return null;
      return [
        { label: 'E', holeId: `${parsed.row}-${parsed.col}` },
        { label: 'B', holeId: `${parsed.row}-${c2}` },
        { label: 'C', holeId: `${parsed.row}-${c3}` },
      ];
    }
    if (rowIdx > ALL_ROWS.length - 3) return null;
    return [
      { label: 'E', holeId: `${ALL_ROWS[rowIdx]}-${parsed.col}` },
      { label: 'B', holeId: `${ALL_ROWS[rowIdx + 1]}-${parsed.col}` },
      { label: 'C', holeId: `${ALL_ROWS[rowIdx + 2]}-${parsed.col}` },
    ];
  }

  if (type === 'potentiometer') {
    if (rotation === 0) {
      if (parsed.col > 26) return null;
      return [
        { label: '1', holeId: `${parsed.row}-${parsed.col}` },
        { label: 'W', holeId: `${parsed.row}-${parsed.col + 2}` },
        { label: '2', holeId: `${parsed.row}-${parsed.col + 4}` },
      ];
    }
    if (rowIdx > ALL_ROWS.length - 5) return null;
    return [
      { label: '1', holeId: `${ALL_ROWS[rowIdx]}-${parsed.col}` },
      { label: 'W', holeId: `${ALL_ROWS[rowIdx + 2]}-${parsed.col}` },
      { label: '2', holeId: `${ALL_ROWS[rowIdx + 4]}-${parsed.col}` },
    ];
  }

  if (rotation === 0) {
    const endCol = parsed.col + item.spanCols;
    if (endCol > 30) return null;
    return [
      { label: item.terminalLabels[0], holeId: `${parsed.row}-${parsed.col}` },
      { label: item.terminalLabels[1], holeId: `${parsed.row}-${endCol}` },
    ];
  } else {
    // Span vertically across DIP gap if needed
    const targetRowIdx = Math.min(ALL_ROWS.length - 1, rowIdx + 3);
    if (targetRowIdx === rowIdx) return null;
    return [
      { label: item.terminalLabels[0], holeId: `${ALL_ROWS[rowIdx]}-${parsed.col}` },
      { label: item.terminalLabels[1], holeId: `${ALL_ROWS[targetRowIdx]}-${parsed.col}` },
    ];
  }
}

function formatComponentValue(comp: PlacedComponent): string {
  switch (comp.type) {
    case 'resistor':
      return comp.value >= 1000 ? `${(comp.value / 1000).toFixed(1)} kΩ` : `${comp.value} Ω`;
    case 'potentiometer': {
      const pct = Math.round((comp.wiperRatio ?? 0.5) * 100);
      return `${(comp.value / 1000).toFixed(1)} kΩ (${pct}%)`;
    }
    case 'capacitor':
      return `${comp.value} µF`;
    case 'inductor':
      return `${comp.value} mH`;
    case 'battery':
      return `${comp.value} V`;
    case 'slide-switch':
    case 'push-button':
      return comp.closed ? 'CLOSED' : 'OPEN';
    case 'led':
      return `${comp.color ?? 'cyan'} LED`;
    default:
      return comp.label;
  }
}

interface LabSnapshot {
  components: PlacedComponent[];
  wires: BreadboardWire[];
  supplyVoltage: number;
}

export function VirtualLabPage({ initialTarget }: VirtualLabPageProps) {
  const { progress, completeLabExperiment, saveBreadboardCircuit, deleteBreadboardCircuit } = useStudent();

  const resolveInitialExperiment = (): GuidedExperiment | null => {
    if (initialTarget && VIRTUAL_LAB_EXPERIMENTS.some((e) => e.id === initialTarget)) {
      return VIRTUAL_LAB_EXPERIMENTS.find((e) => e.id === initialTarget) ?? VIRTUAL_LAB_EXPERIMENTS[0];
    }
    return VIRTUAL_LAB_EXPERIMENTS[0];
  };

  const initialExp = resolveInitialExperiment();

  const [activeExperimentId, setActiveExperimentId] = useState<string>(initialExp?.id ?? 'sandbox');
  const [supplyVoltage, setSupplyVoltage] = useState<number>(initialExp?.supplyVoltage ?? 5);
  const [components, setComponents] = useState<PlacedComponent[]>(() => initialExp?.components ?? []);
  const [wires, setWires] = useState<BreadboardWire[]>(() => initialExp?.wires ?? []);
  const [history, setHistory] = useState<LabSnapshot[]>([]);

  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [wireColor, setWireColor] = useState<BreadboardWire['color']>('cyan');
  const [wireStartHole, setWireStartHole] = useState<string | null>(null);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(
    initialExp?.components[0]?.id ?? null,
  );
  const [hoveredHoleId, setHoveredHoleId] = useState<string | null>(null);
  const [simPaused, setSimPaused] = useState(false);

  // Transient capacitor voltages state
  const [capacitorVoltages, setCapacitorVoltages] = useState<Record<string, number>>({});
  const capacitorVoltagesRef = useRef<Record<string, number>>({});
  capacitorVoltagesRef.current = capacitorVoltages;

  // Save circuit form
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [circuitName, setCircuitName] = useState('');
  const [circuitDesc, setCircuitDesc] = useState('');
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  const loadExperiment = useCallback((exp: GuidedExperiment) => {
    setActiveExperimentId(exp.id);
    setSupplyVoltage(exp.supplyVoltage);
    setComponents(exp.components.map((c) => ({ ...c, terminals: c.terminals.map((t) => ({ ...t })) })));
    setWires(exp.wires.map((w) => ({ ...w })));
    setHistory([]);
    setCapacitorVoltages({});
    setWireStartHole(null);
    setSelectedComponentId(exp.components[0]?.id ?? null);
    setToolMode('select');
  }, []);

  const loadSavedCircuit = useCallback((saved: SavedCircuitRecord) => {
    setActiveExperimentId(`saved:${saved.id}`);
    setSupplyVoltage(saved.supplyVoltage);
    setComponents(saved.components.map((c) => ({ ...c, terminals: c.terminals.map((t) => ({ ...t })) })));
    setWires(saved.wires.map((w) => ({ ...w })));
    setHistory([]);
    setCapacitorVoltages({});
    setWireStartHole(null);
    setSelectedComponentId(saved.components[0]?.id ?? null);
    setToolMode('select');
  }, []);

  // React to navigation target changes
  useEffect(() => {
    if (!initialTarget) return;
    const matchExp = VIRTUAL_LAB_EXPERIMENTS.find((e) => e.id === initialTarget);
    if (matchExp) {
      loadExperiment(matchExp);
      return;
    }
    if (initialTarget.startsWith('saved:')) {
      const id = initialTarget.replace('saved:', '');
      const saved = progress.savedCircuits.find((c) => c.id === id);
      if (saved) loadSavedCircuit(saved);
    }
  }, [initialTarget, loadExperiment, loadSavedCircuit, progress.savedCircuits]);

  const pushHistory = useCallback(() => {
    setHistory((prev) => [
      ...prev.slice(-19),
      {
        components: components.map((c) => ({ ...c, terminals: c.terminals.map((t) => ({ ...t })) })),
        wires: wires.map((w) => ({ ...w })),
        supplyVoltage,
      },
    ]);
  }, [components, wires, supplyVoltage]);

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setComponents(last.components);
    setWires(last.wires);
    setSupplyVoltage(last.supplyVoltage);
    setWireStartHole(null);
  };

  const startBlankSandbox = () => {
    pushHistory();
    setActiveExperimentId('sandbox');
    setComponents([]);
    setWires([]);
    setCapacitorVoltages({});
    setSelectedComponentId(null);
    setWireStartHole(null);
  };

  // Run MNA simulation
  const simResult = useMemo(
    () =>
      simulateBreadboardCircuit(components, wires, {
        supplyVoltage,
        capacitorVoltages,
        dtSeconds: 0.08,
      }),
    [components, wires, supplyVoltage, capacitorVoltages],
  );

  // Advance capacitor transient voltage when running and circuit contains capacitors
  const hasCapacitors = useMemo(() => components.some((c) => c.type === 'capacitor'), [components]);

  useEffect(() => {
    if (simPaused || !hasCapacitors) return;
    const timer = window.setInterval(() => {
      const currentSnap = simulateBreadboardCircuit(components, wires, {
        supplyVoltage,
        capacitorVoltages: capacitorVoltagesRef.current,
        dtSeconds: 0.08,
      });
      const nextMap: Record<string, number> = {};
      let changed = false;
      for (const comp of components) {
        if (comp.type === 'capacitor') {
          const nextV = currentSnap.componentMeasurements[comp.id]?.capacitorVoltage ?? 0;
          const prevV = capacitorVoltagesRef.current[comp.id] ?? 0;
          if (Math.abs(nextV - prevV) > 0.005) changed = true;
          nextMap[comp.id] = nextV;
        }
      }
      if (changed) {
        setCapacitorVoltages(nextMap);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [components, wires, supplyVoltage, simPaused, hasCapacitors]);

  const placeComponentAtHole = (type: BreadboardComponentType, holeId: string) => {
    const terminals = buildTerminalsFromAnchor(type, holeId, 0);
    if (!terminals) {
      setSaveBanner('Place components on terminal rows A–J with enough columns to the right.');
      window.setTimeout(() => setSaveBanner(null), 2600);
      return;
    }
    const palette = PALETTE_ITEMS.find((p) => p.type === type)!;
    const countOfType = components.filter((c) => c.type === type).length + 1;
    const prefixMap: Record<BreadboardComponentType, string> = {
      resistor: 'R',
      led: 'LED',
      capacitor: 'C',
      inductor: 'L',
      diode: 'D',
      'transistor-npn': 'Q',
      'slide-switch': 'SW',
      'push-button': 'BTN',
      potentiometer: 'POT',
      'dc-motor': 'M',
      'vibration-motor': 'VM',
      battery: 'BAT',
    };
    const newComp: PlacedComponent = {
      id: `${type}-${Date.now()}`,
      type,
      label: `${prefixMap[type]}${countOfType}`,
      value: palette.defaultValue,
      color: type === 'led' ? 'cyan' : undefined,
      closed: type === 'slide-switch' ? true : type === 'push-button' ? false : undefined,
      wiperRatio: type === 'potentiometer' ? 0.5 : undefined,
      rotation: 0,
      terminals,
    };
    pushHistory();
    setComponents((prev) => [...prev, newComp]);
    setSelectedComponentId(newComp.id);
    setToolMode('select');
  };

  const handleHoleClick = (holeId: string) => {
    if (toolMode === 'wire') {
      if (!wireStartHole) {
        setWireStartHole(holeId);
        return;
      }
      if (wireStartHole === holeId) {
        setWireStartHole(null);
        return;
      }
      pushHistory();
      setWires((prev) => [
        ...prev,
        {
          id: `wire-${Date.now()}`,
          fromHole: wireStartHole,
          toHole: holeId,
          color: wireColor,
        },
      ]);
      setWireStartHole(null);
      return;
    }

    if (toolMode !== 'select' && toolMode !== 'delete') {
      placeComponentAtHole(toolMode, holeId);
    }
  };

  const toggleSwitchOrButton = (compId: string) => {
    pushHistory();
    setComponents((prev) =>
      prev.map((c) =>
        c.id === compId && (c.type === 'slide-switch' || c.type === 'push-button')
          ? { ...c, closed: !c.closed }
          : c,
      ),
    );
  };

  const deleteComponent = (compId: string) => {
    pushHistory();
    setComponents((prev) => prev.filter((c) => c.id !== compId));
    if (selectedComponentId === compId) setSelectedComponentId(null);
  };

  const deleteWire = (wireId: string) => {
    pushHistory();
    setWires((prev) => prev.filter((w) => w.id !== wireId));
  };

  const rotateSelectedComponent = () => {
    if (!selectedComponentId) return;
    const target = components.find((c) => c.id === selectedComponentId);
    if (!target) return;
    const nextRot: 0 | 90 = target.rotation === 0 ? 90 : 0;
    const nextTerms = buildTerminalsFromAnchor(target.type, target.terminals[0].holeId, nextRot);
    if (!nextTerms) {
      setSaveBanner('Not enough rows/columns near this anchor hole to rotate 90°.');
      window.setTimeout(() => setSaveBanner(null), 2400);
      return;
    }
    pushHistory();
    setComponents((prev) =>
      prev.map((c) => (c.id === target.id ? { ...c, rotation: nextRot, terminals: nextTerms } : c)),
    );
  };

  const updateComponentField = (compId: string, updater: (c: PlacedComponent) => PlacedComponent) => {
    setComponents((prev) => prev.map((c) => (c.id === compId ? updater(c) : c)));
  };

  const handleSaveCircuit = () => {
    if (!circuitName.trim()) return;
    saveBreadboardCircuit({
      name: circuitName.trim(),
      description: circuitDesc.trim() || 'Custom Virtual Breadboard Circuit',
      supplyVoltage,
      components,
      wires,
    });
    setSaveDialogOpen(false);
    setCircuitName('');
    setCircuitDesc('');
    setSaveBanner('Circuit saved to My Learning.');
    window.setTimeout(() => setSaveBanner(null), 2800);
  };

  const activeExperiment = useMemo(
    () => VIRTUAL_LAB_EXPERIMENTS.find((e) => e.id === activeExperimentId) ?? null,
    [activeExperimentId],
  );

  const selectedComponent = useMemo(
    () => components.find((c) => c.id === selectedComponentId) ?? null,
    [components, selectedComponentId],
  );

  const hoveredNet = useMemo(() => {
    if (!hoveredHoleId) return null;
    return simResult.holeToNet[hoveredHoleId] ?? getBreadboardBaseNet(hoveredHoleId);
  }, [hoveredHoleId, simResult.holeToNet]);

  const hoveredVoltage = hoveredNet ? simResult.nodeVoltages[hoveredNet] ?? 0 : null;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-7 lg:px-6">
      {/* Header & Experiment Preset Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-cyan-300">Interactive Circuit & Breadboard Simulator</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">Virtual Breadboard Lab</h1>
          <p className="mt-1 text-sm text-slate-400">
            Build circuits on a 30-column solderless breadboard, toggle switches, tune component values, and inspect live node voltages and currents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 disabled:opacity-40 whitespace-nowrap"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            Undo
          </button>
          <button
            type="button"
            onClick={() => (activeExperiment ? loadExperiment(activeExperiment) : startBlankSandbox())}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Board
          </button>
          <button
            type="button"
            onClick={startBlankSandbox}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Blank Sandbox
          </button>
          <button
            type="button"
            onClick={() => setSaveDialogOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save Circuit
          </button>
        </div>
      </div>

      {saveBanner && (
        <div
          role="status"
          className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-medium text-cyan-200"
        >
          {saveBanner}
        </div>
      )}

      {saveDialogOpen && (
        <div className="rounded-2xl border border-cyan-500/40 bg-[#0A142D] p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[200px] flex-1">
              <label htmlFor="circuit-save-name" className="block text-xs font-medium text-slate-300">
                Circuit Name
              </label>
              <input
                id="circuit-save-name"
                type="text"
                value={circuitName}
                onChange={(e) => setCircuitName(e.target.value)}
                placeholder="e.g. 5V Current-Limited Cyan LED"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div className="min-w-[240px] flex-1">
              <label htmlFor="circuit-save-desc" className="block text-xs font-medium text-slate-300">
                Notes / Observations (Optional)
              </label>
              <input
                id="circuit-save-desc"
                type="text"
                value={circuitDesc}
                onChange={(e) => setCircuitDesc(e.target.value)}
                placeholder="Observed ~12.8 mA at 220 ohms"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveCircuit}
              disabled={!circuitName.trim()}
              className="rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
            >
              Save to My Learning
            </button>
          </div>
        </div>
      )}

      {/* Guided Experiments Strip */}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {VIRTUAL_LAB_EXPERIMENTS.map((exp) => {
          const active = activeExperimentId === exp.id;
          const completed = progress.completedExperimentIds.includes(exp.id);
          return (
            <button
              key={exp.id}
              type="button"
              onClick={() => loadExperiment(exp)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                active
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : 'border-slate-800 bg-[#0A142D] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  {exp.difficulty} · {exp.supplyVoltage} V
                </span>
                {completed && (
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Done
                  </span>
                )}
              </div>
              <div className="mt-1 font-display text-sm font-bold text-white">{exp.title}</div>
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">{exp.objective}</p>
            </button>
          );
        })}
      </div>

      {/* Main Lab Grid: Top Component Dock + Wide Breadboard Stage & Right Telemetry/Inspector */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left & Center Column (9 cols on xl): Tools/Component Dock + Wide 30-Col Breadboard */}
        <div className="space-y-4 xl:col-span-8">
          {/* Tools & Component Library Dock */}
          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">Tools</span>
                <button
                  type="button"
                  onClick={() => {
                    setToolMode('select');
                    setWireStartHole(null);
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    toolMode === 'select'
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  Inspect
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToolMode('wire');
                    setWireStartHole(null);
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    toolMode === 'wire'
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  Draw Wire
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToolMode('delete');
                    setWireStartHole(null);
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    toolMode === 'delete'
                      ? 'border-rose-400 bg-rose-500/15 text-rose-200'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  Remove
                </button>
              </div>

              {toolMode === 'wire' && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5">
                  <span className="font-mono text-xs text-cyan-300">
                    {wireStartHole ? `From ${wireStartHole} -> Pick target` : 'Pick 1st hole'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {WIRE_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setWireColor(c.id)}
                        aria-label={`Select ${c.label} wire`}
                        className={`h-5 w-5 rounded-full border-2 transition-transform ${
                          wireColor === c.id ? 'scale-110 border-white' : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3 border-t border-slate-800 pt-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Component Library</h2>
                <span className="text-[11px] text-slate-400">Click a part then click any hole, or drag directly onto the board</span>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {PALETTE_ITEMS.map((item) => {
                  const active = toolMode === item.type;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', item.type);
                      }}
                      onClick={() => {
                        setToolMode(item.type);
                        setWireStartHole(null);
                      }}
                      className={`rounded-xl border px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/15 text-white'
                          : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                      }`}
                    >
                      <div className="truncate font-semibold">{item.name}</div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {item.unit ? `${item.defaultValue} ${item.unit}` : 'Toggle'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Power Supply & Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0A142D] px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label htmlFor="supply-voltage-slider" className="block text-xs font-medium text-slate-300">
                  DC Bench Supply (+V Rail):{' '}
                  <span className="font-mono font-bold text-cyan-300 tabular-nums">{supplyVoltage.toFixed(1)} V</span>
                </label>
                <input
                  id="supply-voltage-slider"
                  type="range"
                  min={0}
                  max={15}
                  step={0.5}
                  value={supplyVoltage}
                  onChange={(e) => setSupplyVoltage(Number(e.target.value))}
                  className="mt-1 h-1.5 w-48 cursor-pointer accent-cyan-400"
                />
              </div>

              {hasCapacitors && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSimPaused((p) => !p)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
                  >
                    {simPaused ? 'Resume RC Timer' : 'Pause RC Timer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCapacitorVoltages({})}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-400/50"
                  >
                    Discharge Caps
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div>
                <span className="text-slate-400">Loop:</span>{' '}
                <span className={simResult.hasClosedLoop ? 'font-semibold text-emerald-300' : 'font-semibold text-slate-300'}>
                  {simResult.isShortCircuit ? 'SHORT CIRCUIT' : simResult.hasClosedLoop ? 'Closed (Active)' : 'Open'}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Probe:</span>{' '}
                <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                  {hoveredHoleId ? `${hoveredHoleId} = ${hoveredVoltage?.toFixed(2)} V` : 'Hover any hole'}
                </span>
              </div>
            </div>
          </div>

          {/* Warnings */}
          {simResult.warnings.length > 0 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-500/50 bg-rose-500/10 p-3.5 text-xs text-rose-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <div className="space-y-1">
                {simResult.warnings.map((w, idx) => (
                  <p key={idx}>{w}</p>
                ))}
              </div>
            </div>
          )}

          {/* Solderless Breadboard Interactive SVG */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#060E23] p-3 shadow-inner">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-400">
              <span>
                Mode:{' '}
                <strong className="text-cyan-300">
                  {toolMode === 'select'
                    ? 'Inspect / Toggle Switches'
                    : toolMode === 'wire'
                    ? 'Wire Tool (Click two holes)'
                    : toolMode === 'delete'
                    ? 'Remove (Click component or wire)'
                    : `Place ${PALETTE_ITEMS.find((p) => p.type === toolMode)?.name ?? toolMode} (Click any A–J hole)`}
                </strong>
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Top/Bottom rails horizontal · A–E &amp; F–J vertical 5-hole columns
              </span>
            </div>

            <svg
              viewBox="0 0 1100 434"
              className="min-w-[680px] xl:min-w-0 w-full select-none rounded-xl bg-[#0A1633]"
              role="img"
              aria-label="Interactive 30-column solderless breadboard"
            >
              {/* Breadboard body */}
              <rect x="14" y="10" width="1072" height="414" rx="14" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />

              {/* Top & Bottom Power Rail Stripes */}
              <line x1="48" y1="24" x2="1064" y2="24" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="48" y1="74" x2="1064" y2="74" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="48" y1="364" x2="1064" y2="364" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="48" y1="414" x2="1064" y2="414" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />

              {/* Rail +/- Labels */}
              <text x="24" y="40" fill="#DC2626" fontSize="13" fontWeight="700" fontFamily="monospace">
                +V
              </text>
              <text x="20" y="66" fill="#2563EB" fontSize="13" fontWeight="700" fontFamily="monospace">
                GND
              </text>
              <text x="24" y="380" fill="#DC2626" fontSize="13" fontWeight="700" fontFamily="monospace">
                +
              </text>
              <text x="24" y="406" fill="#2563EB" fontSize="13" fontWeight="700" fontFamily="monospace">
                −
              </text>

              {/* Center DIP Gap */}
              <rect x="44" y="210" width="1024" height="22" rx="4" fill="#E2E8F0" />
              <text x="530" y="225" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="600" fontFamily="monospace">
                CENTER ISOLATION CHANNEL (DIP GAP)
              </text>

              {/* Row Labels A-E & F-J */}
              {ROWS_TOP.map((r, idx) => (
                <text
                  key={r}
                  x="30"
                  y={112 + idx * 22}
                  fill="#475569"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {r}
                </text>
              ))}
              {ROWS_BOT.map((r, idx) => (
                <text
                  key={r}
                  x="30"
                  y={252 + idx * 22}
                  fill="#475569"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {r}
                </text>
              ))}

              {/* Column Numbers */}
              {COLS.filter((c) => c === 1 || c % 5 === 0).map((col) => (
                <g key={col}>
                  <text
                    x={64 + (col - 1) * 34}
                    y="93"
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="monospace"
                  >
                    {col}
                  </text>
                  <text
                    x={64 + (col - 1) * 34}
                    y="352"
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="monospace"
                  >
                    {col}
                  </text>
                </g>
              ))}

              {/* Holes Grid */}
              {ALL_HOLES.map((hole) => {
                const holeNet = simResult.holeToNet[hole.id] ?? getBreadboardBaseNet(hole.id);
                const isSameNet = hoveredNet !== null && holeNet === hoveredNet;
                const isWireStart = wireStartHole === hole.id;
                const nodeV = simResult.nodeVoltages[holeNet];
                const isPowered = nodeV !== undefined && nodeV > 0.4;

                return (
                  <g
                    key={hole.id}
                    onMouseEnter={() => setHoveredHoleId(hole.id)}
                    onMouseLeave={() => setHoveredHoleId(null)}
                    onClick={() => handleHoleClick(hole.id)}
                    onDragOver={(e) => {
                      e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const droppedType = e.dataTransfer.getData('text/plain') as BreadboardComponentType;
                      if (PALETTE_ITEMS.some((p) => p.type === droppedType)) {
                        placeComponentAtHole(droppedType, hole.id);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {isSameNet && (
                      <circle cx={hole.x} cy={hole.y} r="9" fill="#06B6D4" fillOpacity="0.28" stroke="#0891B2" strokeWidth="1" />
                    )}
                    {isWireStart && (
                      <circle cx={hole.x} cy={hole.y} r="10" fill="none" stroke="#0284C7" strokeWidth="2.5" />
                    )}
                    <rect
                      x={hole.x - 4.5}
                      y={hole.y - 4.5}
                      width="9"
                      height="9"
                      rx="2"
                      fill={isWireStart ? '#0284C7' : isPowered && isSameNet ? '#0891B2' : '#1E293B'}
                      stroke="#94A3B8"
                      strokeWidth="0.7"
                    />
                  </g>
                );
              })}

              {/* Connecting Jumper Wires */}
              {wires.map((wire) => {
                const p1 = HOLE_MAP[wire.fromHole];
                const p2 = HOLE_MAP[wire.toHole];
                if (!p1 || !p2) return null;
                const strokeHex = WIRE_COLORS.find((c) => c.id === wire.color)?.hex ?? '#22d3ee';
                const midX = (p1.x + p2.x) / 2;
                const arcLift = Math.max(22, Math.min(70, Math.abs(p2.x - p1.x) * 0.14 + 18));
                const midY = Math.min(p1.y, p2.y) - arcLift;
                const d = `M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`;

                return (
                  <g
                    key={wire.id}
                    onClick={(e) => {
                      if (toolMode === 'delete') {
                        e.stopPropagation();
                        deleteWire(wire.id);
                      }
                    }}
                    className={toolMode === 'delete' ? 'cursor-pointer opacity-90 hover:opacity-60' : 'pointer-events-none'}
                  >
                    <path d={d} fill="none" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" strokeOpacity="0.22" />
                    <path d={d} fill="none" stroke={strokeHex} strokeWidth="3.8" strokeLinecap="round" />
                    <circle cx={p1.x} cy={p1.y} r="3.5" fill="#E2E8F0" stroke="#334155" strokeWidth="1" />
                    <circle cx={p2.x} cy={p2.y} r="3.5" fill="#E2E8F0" stroke="#334155" strokeWidth="1" />
                  </g>
                );
              })}

              {/* Placed Components */}
              {components.map((comp) => {
                const pts = comp.terminals.map((t) => HOLE_MAP[t.holeId]).filter(Boolean);
                if (pts.length < 2) return null;
                const pStart = pts[0];
                const pEnd = pts[pts.length - 1];
                const cx = (pStart.x + pEnd.x) / 2;
                const cy = (pStart.y + pEnd.y) / 2;
                const isSelected = comp.id === selectedComponentId;
                const m = simResult.componentMeasurements[comp.id];

                const handleCompClick = (e: React.MouseEvent) => {
                  e.stopPropagation();
                  if (toolMode === 'delete') {
                    deleteComponent(comp.id);
                    return;
                  }
                  setSelectedComponentId(comp.id);
                  if (comp.type === 'slide-switch' || comp.type === 'push-button') {
                    toggleSwitchOrButton(comp.id);
                  }
                };

                const ledFillMap: Record<string, string> = {
                  cyan: '#06B6D4',
                  amber: '#F59E0B',
                  emerald: '#10B981',
                  red: '#EF4444',
                };
                const ledColor = ledFillMap[comp.color ?? 'cyan'] ?? '#06B6D4';

                return (
                  <g key={comp.id} onClick={handleCompClick} className="cursor-pointer">
                    {/* Leads */}
                    {pts.map((pt, idx) => (
                      <line
                        key={idx}
                        x1={pt.x}
                        y1={pt.y}
                        x2={cx}
                        y2={cy}
                        stroke="#64748B"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    ))}

                    {isSelected && (
                      <rect
                        x={Math.min(pStart.x, pEnd.x) - 18}
                        y={Math.min(pStart.y, pEnd.y) - 18}
                        width={Math.max(44, Math.abs(pEnd.x - pStart.x) + 36)}
                        height={Math.max(36, Math.abs(pEnd.y - pStart.y) + 36)}
                        rx="8"
                        fill="none"
                        stroke="#0284C7"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                    )}

                    {/* Component Visual Body */}
                    {comp.type === 'resistor' && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <rect x="-24" y="-9" width="48" height="18" rx="5" fill="#E7C896" stroke="#78350F" strokeWidth="1.5" />
                        <rect x="-15" y="-9" width="4" height="18" fill="#DC2626" />
                        <rect x="-6" y="-9" width="4" height="18" fill="#991B1B" />
                        <rect x="3" y="-9" width="4" height="18" fill="#92400E" />
                        <rect x="13" y="-9" width="3" height="18" fill="#D97706" />
                      </g>
                    )}

                    {comp.type === 'led' && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        {m?.isLit && (
                          <circle
                            cx="0"
                            cy="-2"
                            r={18 + (m.brightness ?? 0.5) * 14}
                            fill={ledColor}
                            fillOpacity={0.22 + (m.brightness ?? 0.5) * 0.35}
                          />
                        )}
                        {m?.overCurrent && (
                          <circle cx="0" cy="-2" r="24" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="3 2" />
                        )}
                        <circle
                          cx="0"
                          cy="-2"
                          r="12"
                          fill={m?.isLit ? ledColor : '#334155'}
                          stroke={m?.isLit ? '#FFFFFF' : '#0F172A'}
                          strokeWidth="1.8"
                        />
                        <text x="0" y="2" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700" fontFamily="monospace">
                          LED
                        </text>
                      </g>
                    )}

                    {comp.type === 'capacitor' && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <rect x="-14" y="-14" width="28" height="28" rx="6" fill="#1E3A8A" stroke="#0F172A" strokeWidth="1.5" />
                        <rect x="6" y="-14" width="5" height="28" fill="#93C5FD" />
                        <text x="-3" y="3" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700" fontFamily="monospace">
                          {Math.round(m?.capacitorVoltage ?? 0)}V
                        </text>
                      </g>
                    )}

                    {comp.type === 'inductor' && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <rect x="-22" y="-10" width="44" height="20" rx="8" fill="#0F766E" stroke="#134E4A" strokeWidth="1.5" />
                        <path d="M -14 0 Q -10 -8 -6 0 Q -2 8 2 0 Q 6 -8 10 0 Q 14 8 18 0" fill="none" stroke="#FBBF24" strokeWidth="2.2" />
                      </g>
                    )}

                    {comp.type === 'diode' && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <rect x="-18" y="-8" width="36" height="16" rx="3" fill="#0F172A" stroke="#475569" strokeWidth="1.2" />
                        <rect x="8" y="-8" width="5" height="16" fill="#CBD5E1" />
                      </g>
                    )}

                    {comp.type === 'transistor-npn' && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <rect
                          x="-18"
                          y="-14"
                          width="36"
                          height="24"
                          rx="6"
                          fill={m?.stateLabel.includes('ON') ? '#065F46' : '#1E293B'}
                          stroke={m?.stateLabel.includes('ON') ? '#34D399' : '#64748B'}
                          strokeWidth="1.8"
                        />
                        <text x="0" y="1" textAnchor="middle" fill="#F8FAFC" fontSize="9" fontWeight="700" fontFamily="monospace">
                          NPN
                        </text>
                      </g>
                    )}

                    {(comp.type === 'slide-switch' || comp.type === 'push-button') && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <rect
                          x="-20"
                          y="-12"
                          width="40"
                          height="24"
                          rx="5"
                          fill={comp.closed ? '#0F766E' : '#334155'}
                          stroke={comp.closed ? '#2DD4BF' : '#64748B'}
                          strokeWidth="1.8"
                        />
                        <rect
                          x={comp.closed ? '2' : '-14'}
                          y="-7"
                          width="12"
                          height="14"
                          rx="3"
                          fill="#F8FAFC"
                        />
                      </g>
                    )}

                    {comp.type === 'potentiometer' && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <rect x="-22" y="-14" width="44" height="28" rx="6" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.5" />
                        <circle cx="0" cy="0" r="9" fill="#E2E8F0" />
                        <line
                          x1="0"
                          y1="0"
                          x2={Math.cos(((comp.wiperRatio ?? 0.5) * 240 - 210) * (Math.PI / 180)) * 7}
                          y2={Math.sin(((comp.wiperRatio ?? 0.5) * 240 - 210) * (Math.PI / 180)) * 7}
                          stroke="#0F172A"
                          strokeWidth="2"
                        />
                      </g>
                    )}

                    {(comp.type === 'dc-motor' || comp.type === 'vibration-motor') && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <circle
                          cx="0"
                          cy="0"
                          r="17"
                          fill="#334155"
                          stroke={(m?.motorRpm ?? 0) > 120 ? '#22D3EE' : '#94A3B8'}
                          strokeWidth="2"
                        />
                        <g
                          style={{
                            transformOrigin: '0px 0px',
                            animation:
                              (m?.motorRpm ?? 0) > 120
                                ? `spin ${Math.max(0.25, 1.8 - (m?.motorRpm ?? 0) / 3500)}s linear infinite`
                                : 'none',
                          }}
                        >
                          <line x1="-11" y1="0" x2="11" y2="0" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
                          <line x1="0" y1="-11" x2="0" y2="11" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
                        </g>
                        <circle cx="0" cy="0" r="4" fill="#F8FAFC" />
                      </g>
                    )}

                    {comp.type === 'battery' && (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <rect x="-22" y="-12" width="44" height="24" rx="5" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
                        <text x="0" y="3" textAnchor="middle" fill="#FEF3C7" fontSize="9" fontWeight="700" fontFamily="monospace">
                          {comp.value}V
                        </text>
                      </g>
                    )}

                    {/* Pin Dots & Label */}
                    {pts.map((pt, idx) => (
                      <circle key={idx} cx={pt.x} cy={pt.y} r="3.5" fill="#0F172A" stroke="#F8FAFC" strokeWidth="1.2" />
                    ))}
                    <text
                      x={cx}
                      y={cy - 17}
                      textAnchor="middle"
                      fill="#0F172A"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="monospace"
                      style={{ paintOrder: 'stroke', stroke: '#F1F5F9', strokeWidth: '4px', strokeLinejoin: 'round' }}
                    >
                      {comp.label} ({formatComponentValue(comp)})
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Active Guided Experiment Card */}
          {activeExperiment && (
            <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-cyan-300">
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                    <span>Guided Experiment Instructions</span>
                  </div>
                  <h2 className="mt-1 font-display text-lg font-bold text-white">{activeExperiment.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => completeLabExperiment(activeExperiment.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    progress.completedExperimentIds.includes(activeExperiment.id)
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                      : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                  }`}
                >
                  {progress.completedExperimentIds.includes(activeExperiment.id) ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Experiment Completed
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Mark Experiment Complete
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-300">{activeExperiment.objective}</p>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs text-slate-300">
                {activeExperiment.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-300">
                <strong className="text-cyan-300">Expected Physics Output:</strong> {activeExperiment.expectedBehavior}
              </div>
            </div>
          )}
        </div>

        {/* Right: Component Inspector, Saved Circuits & Live Telemetry */}
        <aside className="space-y-4 xl:col-span-4">
          {/* Selected Component Controls */}
          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-4">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              Selected Component
            </h2>

            {!selectedComponent ? (
              <p className="mt-3 text-xs text-slate-400">
                Click any component on the breadboard to inspect its voltage drop, adjust resistance/capacitance, rotate, or toggle switches.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-display text-base font-bold text-white">{selectedComponent.label}</div>
                    <div className="text-xs text-slate-400">
                      Terminals: {selectedComponent.terminals.map((t) => `${t.label}:${t.holeId}`).join(' · ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={rotateSelectedComponent}
                      aria-label="Rotate component 90 degrees"
                      className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400/50 hover:text-white"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteComponent(selectedComponent.id)}
                      aria-label="Delete selected component"
                      className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-rose-400/50 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Type-specific adjustments */}
                {selectedComponent.type === 'resistor' && (
                  <div>
                    <label htmlFor="comp-res-input" className="flex justify-between text-xs text-slate-300">
                      <span>Resistance</span>
                      <span className="font-mono text-cyan-300">{selectedComponent.value} Ω</span>
                    </label>
                    <input
                      id="comp-res-input"
                      type="range"
                      min={10}
                      max={4700}
                      step={10}
                      value={selectedComponent.value}
                      onChange={(e) =>
                        updateComponentField(selectedComponent.id, (c) => ({ ...c, value: Number(e.target.value) }))
                      }
                      className="mt-1.5 w-full accent-cyan-400"
                    />
                  </div>
                )}

                {selectedComponent.type === 'capacitor' && (
                  <div>
                    <label htmlFor="comp-cap-input" className="flex justify-between text-xs text-slate-300">
                      <span>Capacitance</span>
                      <span className="font-mono text-cyan-300">{selectedComponent.value} µF</span>
                    </label>
                    <input
                      id="comp-cap-input"
                      type="range"
                      min={47}
                      max={2200}
                      step={10}
                      value={selectedComponent.value}
                      onChange={(e) =>
                        updateComponentField(selectedComponent.id, (c) => ({ ...c, value: Number(e.target.value) }))
                      }
                      className="mt-1.5 w-full accent-cyan-400"
                    />
                  </div>
                )}

                {selectedComponent.type === 'potentiometer' && (
                  <div>
                    <label htmlFor="comp-pot-input" className="flex justify-between text-xs text-slate-300">
                      <span>Wiper Position</span>
                      <span className="font-mono text-cyan-300">
                        {Math.round((selectedComponent.wiperRatio ?? 0.5) * 100)}%
                      </span>
                    </label>
                    <input
                      id="comp-pot-input"
                      type="range"
                      min={0.05}
                      max={0.95}
                      step={0.05}
                      value={selectedComponent.wiperRatio ?? 0.5}
                      onChange={(e) =>
                        updateComponentField(selectedComponent.id, (c) => ({ ...c, wiperRatio: Number(e.target.value) }))
                      }
                      className="mt-1.5 w-full accent-cyan-400"
                    />
                  </div>
                )}

                {selectedComponent.type === 'battery' && (
                  <div>
                    <label htmlFor="comp-bat-input" className="flex justify-between text-xs text-slate-300">
                      <span>Cell Voltage</span>
                      <span className="font-mono text-cyan-300">{selectedComponent.value} V</span>
                    </label>
                    <input
                      id="comp-bat-input"
                      type="range"
                      min={1.5}
                      max={12}
                      step={0.5}
                      value={selectedComponent.value}
                      onChange={(e) =>
                        updateComponentField(selectedComponent.id, (c) => ({ ...c, value: Number(e.target.value) }))
                      }
                      className="mt-1.5 w-full accent-cyan-400"
                    />
                  </div>
                )}

                {selectedComponent.type === 'led' && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">LED Color</span>
                    <div className="flex gap-1.5">
                      {(['cyan', 'amber', 'emerald', 'red'] as const).map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => updateComponentField(selectedComponent.id, (c) => ({ ...c, color: col }))}
                          className={`rounded-lg border px-2 py-1 capitalize ${
                            (selectedComponent.color ?? 'cyan') === col
                              ? 'border-cyan-400 bg-cyan-500/20 text-white'
                              : 'border-slate-700 text-slate-400'
                          }`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(selectedComponent.type === 'slide-switch' || selectedComponent.type === 'push-button') && (
                  <button
                    type="button"
                    onClick={() => toggleSwitchOrButton(selectedComponent.id)}
                    className={`w-full rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      selectedComponent.closed
                        ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {selectedComponent.closed ? 'State: CLOSED (Click to Open)' : 'State: OPEN (Click to Close)'}
                  </button>
                )}

                {/* Live Component Telemetry */}
                {simResult.componentMeasurements[selectedComponent.id] && (
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
                    <div>
                      <div className="text-slate-400">Voltage Drop</div>
                      <div className="font-mono font-semibold text-white tabular-nums">
                        {simResult.componentMeasurements[selectedComponent.id].voltageDrop.toFixed(2)} V
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Current</div>
                      <div className="font-mono font-semibold text-cyan-300 tabular-nums">
                        {simResult.componentMeasurements[selectedComponent.id].currentMa.toFixed(2)} mA
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Power</div>
                      <div className="font-mono font-semibold text-white tabular-nums">
                        {simResult.componentMeasurements[selectedComponent.id].powerMw.toFixed(2)} mW
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Status</div>
                      <div className="font-semibold text-emerald-300">
                        {simResult.componentMeasurements[selectedComponent.id].stateLabel}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Live Circuit Telemetry */}
          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-4">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              Live Circuit Telemetry
            </h2>

            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <div className="text-slate-400">Supply Current</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-cyan-300 tabular-nums">
                  {simResult.totalSupplyCurrentMa.toFixed(2)} mA
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <div className="text-slate-400">Eq. Resistance</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-white tabular-nums">
                  {simResult.equivalentResistanceOhm !== null ? `${simResult.equivalentResistanceOhm} Ω` : 'Open'}
                </div>
              </div>
            </div>

            {components.length > 0 && (
              <div className="mt-3 max-h-60 overflow-y-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-900/90 text-slate-400">
                    <tr>
                      <th className="px-2.5 py-2">Part</th>
                      <th className="px-2 py-2">V</th>
                      <th className="px-2 py-2">mA</th>
                      <th className="px-2 py-2">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-200">
                    {components.map((c) => {
                      const m = simResult.componentMeasurements[c.id];
                      return (
                        <tr
                          key={c.id}
                          onClick={() => setSelectedComponentId(c.id)}
                          className={`cursor-pointer hover:bg-slate-800/50 ${
                            selectedComponentId === c.id ? 'bg-cyan-500/10' : ''
                          }`}
                        >
                          <td className="px-2.5 py-1.5 font-mono font-semibold">{c.label}</td>
                          <td className="px-2.5 py-1.5 font-mono tabular-nums">{m ? m.voltageDrop.toFixed(1) : '—'}</td>
                          <td className="px-2.5 py-1.5 font-mono tabular-nums text-cyan-300">
                            {m ? m.currentMa.toFixed(1) : '—'}
                          </td>
                          <td className="px-2.5 py-1.5 truncate max-w-[90px]">{m?.stateLabel ?? '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Saved Circuits Quick Loader */}
          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                <FolderOpen className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                Saved Circuits
              </h2>
              <span className="font-mono text-xs text-slate-500">{progress.savedCircuits.length}</span>
            </div>
            {progress.savedCircuits.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No custom circuits saved yet. Use &ldquo;Save Circuit&rdquo; to keep a build in My Learning.
              </p>
            ) : (
              <div className="mt-2.5 space-y-2">
                {progress.savedCircuits.map((sc) => (
                  <div
                    key={sc.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => loadSavedCircuit(sc)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-xs font-semibold text-white hover:text-cyan-300">{sc.name}</div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {sc.supplyVoltage} V · {sc.components.length} parts
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete saved circuit ${sc.name}`}
                      onClick={() => deleteBreadboardCircuit(sc.id)}
                      className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Transparent Solver Scope & Limitations */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-[11px] leading-relaxed text-slate-400">
            <strong className="text-slate-200">Solver Model &amp; Scope:</strong> Runs a real-time Modified Nodal Analysis (MNA) DC solver with backward-Euler RC transient stepping, ideal rail/switch union-find connectivity, and simplified piecewise-linear diode, LED (~2.0 V drop, &gt;35 mA warning), and NPN BJT models. Not intended for full AC frequency-domain or RF SPICE simulation.
          </div>
        </aside>
      </div>
    </div>
  );
}
