import { useState } from 'react';
import { solveTheveninCircuit } from '../lib/theveninMath';
import type { LawTheoremData } from '../types/electolearn';

export function InteractiveTheoremDemo({ law }: { law: LawTheoremData }) {
  if (law.interactiveDemoType === 'thevenin') return <TheveninInteractiveLab />;
  if (law.interactiveDemoType === 'ohms-law') return <OhmsLawInteractiveLab />;
  if (law.interactiveDemoType === 'kcl') return <KclInteractiveLab />;
  if (law.interactiveDemoType === 'superposition') return <SuperpositionInteractiveLab />;
  if (law.interactiveDemoType === 'max-power') return <MaxPowerInteractiveLab />;
  if (law.interactiveDemoType === 'faraday') return <FaradayInteractiveLab />;
  return null;
}

function TheveninInteractiveLab() {
  const [vs, setVs] = useState(12);
  const [r1, setR1] = useState(1000);
  const [r2, setR2] = useState(1000);
  const [rLoad, setRLoad] = useState(500);
  const [viewMode, setViewMode] = useState<'original' | 'equivalent'>('original');

  const res = solveTheveninCircuit({ vs, r1, r2, rLoad });

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-[#071026] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-white">Interactive Thevenin Circuit Explorer</h3>
          <p className="text-xs text-slate-400">
            Switch between the full divider network and its simplified Thevenin equivalent, and vary R_L.
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setViewMode('original')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${viewMode === 'original' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'}`}
          >
            Original Circuit
          </button>
          <button
            type="button"
            onClick={() => setViewMode('equivalent')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${viewMode === 'equivalent' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'}`}
          >
            Thevenin Equivalent
          </button>
        </div>
      </div>

      <svg viewBox="0 0 600 185" className="w-full rounded-xl border border-slate-800 bg-[#050B1A]" role="img" aria-label="Interactive Thevenin circuit schematic">
        {viewMode === 'original' ? (
          <>
            <path d="M 80 42 L 480 42 L 480 144 L 80 144 Z" fill="none" stroke="#22D3EE" strokeWidth="2.5" className="charge-flow" />
            <line x1="300" y1="42" x2="300" y2="144" stroke="#38BDF8" strokeWidth="2.5" />
            <rect x="52" y="64" width="56" height="54" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
            <text x="80" y="95" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">{vs} V</text>

            <rect x="150" y="25" width="90" height="34" rx="6" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
            <text x="195" y="46" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="700">R₁ {r1} Ω</text>

            <rect x="255" y="76" width="90" height="34" rx="6" fill="#0F172A" stroke="#818CF8" strokeWidth="2" />
            <text x="300" y="97" textAnchor="middle" fill="#A5B4FC" fontSize="11" fontWeight="700">R₂ {r2} Ω</text>

            <circle cx="385" cy="42" r="5" fill="#22D3EE" />
            <text x="385" y="26" textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="700">A</text>
            <circle cx="385" cy="144" r="5" fill="#22D3EE" />
            <text x="385" y="166" textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="700">B</text>

            <rect x="435" y="72" width="90" height="42" rx="8" fill="#0F172A" stroke="#34D399" strokeWidth="2" />
            <text x="480" y="90" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700">R_L {rLoad} Ω</text>
            <text x="480" y="106" textAnchor="middle" fill="#CBD5E1" fontSize="10">{res.vLoad} V · {res.iLoadMa} mA</text>
          </>
        ) : (
          <>
            <path d="M 100 42 L 480 42 L 480 144 L 100 144 Z" fill="none" stroke="#22D3EE" strokeWidth="2.5" className="charge-flow" />
            <rect x="66" y="64" width="68" height="54" rx="8" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
            <text x="100" y="88" textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="700">V_th</text>
            <text x="100" y="104" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">{res.vTh} V</text>

            <rect x="210" y="25" width="110" height="34" rx="6" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
            <text x="265" y="46" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="700">R_th {res.rTh} Ω</text>

            <circle cx="385" cy="42" r="5" fill="#22D3EE" />
            <text x="385" y="26" textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="700">A</text>
            <circle cx="385" cy="144" r="5" fill="#22D3EE" />
            <text x="385" y="166" textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="700">B</text>

            <rect x="435" y="72" width="90" height="42" rx="8" fill="#0F172A" stroke="#34D399" strokeWidth="2" />
            <text x="480" y="90" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700">R_L {rLoad} Ω</text>
            <text x="480" y="106" textAnchor="middle" fill="#CBD5E1" fontSize="10">{res.vLoad} V · {res.iLoadMa} mA</text>
          </>
        )}
      </svg>

      {/* Live Numeric Output Strip */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <MetricBox label="V_th" value={`${res.vTh} V`} accent="text-cyan-300" />
        <MetricBox label="R_th" value={`${res.rTh} Ω`} accent="text-amber-300" />
        <MetricBox label="Load Current I_L" value={`${res.iLoadMa} mA`} accent="text-emerald-300" />
        <MetricBox label="Load Voltage V_L" value={`${res.vLoad} V`} accent="text-sky-300" />
        <MetricBox label="Load Power P_L" value={`${res.pLoadMw} mW`} accent={res.isMaxPowerMatched ? 'text-emerald-300' : 'text-slate-200'} />
      </div>

      {/* Controls */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SliderField label="Source V_s" value={vs} unit="V" min={5} max={24} step={1} onChange={setVs} />
        <SliderField label="Series R₁" value={r1} unit="Ω" min={100} max={2000} step={100} onChange={setR1} />
        <SliderField label="Shunt R₂" value={r2} unit="Ω" min={100} max={2000} step={100} onChange={setR2} />
        <SliderField label="Load Resistance R_L" value={rLoad} unit="Ω" min={50} max={2000} step={50} onChange={setRLoad} />
      </div>
    </div>
  );
}

function OhmsLawInteractiveLab() {
  const [v, setV] = useState(12);
  const [r, setR] = useState(240);
  const iMa = (v / r) * 1000;
  const powerMw = v * iMa;

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-[#071026] p-5">
      <h3 className="font-display text-base font-bold text-white">Interactive Ohm&apos;s Law Bench</h3>
      <p className="mb-4 text-xs text-slate-400">Adjust voltage and resistance to verify V = I × R and P = V × I.</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MetricBox label="Voltage (V)" value={`${v} V`} accent="text-cyan-300" />
        <MetricBox label="Resistance (R)" value={`${r} Ω`} accent="text-amber-300" />
        <MetricBox label="Current (I)" value={`${iMa.toFixed(1)} mA`} accent="text-emerald-300" />
        <MetricBox label="Power (P)" value={`${powerMw.toFixed(0)} mW`} accent="text-indigo-300" />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <SliderField label="Voltage V" value={v} unit="V" min={1} max={24} step={1} onChange={setV} />
        <SliderField label="Resistance R" value={r} unit="Ω" min={50} max={1000} step={10} onChange={setR} />
      </div>
    </div>
  );
}

function KclInteractiveLab() {
  const [i1, setI1] = useState(4);
  const [i2, setI2] = useState(3);
  const iOut = i1 + i2;

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-[#071026] p-5">
      <h3 className="font-display text-base font-bold text-white">Interactive Node Junction (KCL)</h3>
      <p className="mb-4 text-xs text-slate-400">Vary incoming branch currents I₁ and I₂ and observe outgoing current I₃ = I₁ + I₂.</p>
      <svg viewBox="0 0 540 125" className="w-full rounded-xl border border-slate-800 bg-[#050B1A]" role="img" aria-label="KCL junction diagram">
        <line x1="60" y1="35" x2="260" y2="62" stroke="#22D3EE" strokeWidth={Math.max(2, i1)} className="charge-flow" />
        <line x1="60" y1="90" x2="260" y2="62" stroke="#38BDF8" strokeWidth={Math.max(2, i2)} className="charge-flow" />
        <line x1="260" y1="62" x2="480" y2="62" stroke="#34D399" strokeWidth={Math.max(3, iOut * 0.7)} className="charge-flow" />
        <circle cx="260" cy="62" r="10" fill="#22D3EE" />
        <text x="145" y="34" fill="#67E8F9" fontSize="12" fontWeight="700">I₁ = {i1} A →</text>
        <text x="145" y="106" fill="#38BDF8" fontSize="12" fontWeight="700">I₂ = {i2} A →</text>
        <text x="380" y="48" fill="#34D399" fontSize="13" fontWeight="700">I₃ = {iOut} A →</text>
      </svg>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <SliderField label="Incoming I₁" value={i1} unit="A" min={1} max={10} step={1} onChange={setI1} />
        <SliderField label="Incoming I₂" value={i2} unit="A" min={1} max={10} step={1} onChange={setI2} />
      </div>
    </div>
  );
}

function SuperpositionInteractiveLab() {
  const [active, setActive] = useState<'both' | 's1' | 's2'>('both');
  // Network: V1 = 12V through 600 ohm, V2 = 6V through 600 ohm feeding center 300 ohm load
  // Nodal V_node: (V_node - 12)/600 + (V_node - 6)/600 + V_node/300 = 0
  // Only V1: V_node1 = 4 V => I_L1 = 13.33 mA; Only V2: V_node2 = 2 V => I_L2 = 6.67 mA
  const i1 = active === 's2' ? 0 : 13.33;
  const i2 = active === 's1' ? 0 : 6.67;
  const iTot = i1 + i2;

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-[#071026] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-white">Interactive Superposition Stepper</h3>
          <p className="text-xs text-slate-400">Activate one source at a time (shorting the other) and verify I_total = I₁ + I₂.</p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-1">
          {([
            ['s1', 'V₁ (12V) Only'],
            ['s2', 'V₂ (6V) Only'],
            ['both', 'Both Active'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${active === id ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <MetricBox label="Contribution I₁" value={`${i1.toFixed(2)} mA`} accent="text-cyan-300" />
        <MetricBox label="Contribution I₂" value={`${i2.toFixed(2)} mA`} accent="text-amber-300" />
        <MetricBox label="Active Load Current" value={`${iTot.toFixed(2)} mA`} accent="text-emerald-300" />
      </div>
    </div>
  );
}

function MaxPowerInteractiveLab() {
  const [rLoad, setRLoad] = useState(50);
  const vTh = 10;
  const rTh = 100;
  const pLoadMw = Math.pow(vTh / (rTh + rLoad), 2) * rLoad * 1000;
  const eff = (rLoad / (rTh + rLoad)) * 100;

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-[#071026] p-5">
      <h3 className="font-display text-base font-bold text-white">Maximum Power Transfer Sweep (V_th = 10 V, R_th = 100 Ω)</h3>
      <p className="mb-4 text-xs text-slate-400">Sweep R_L toward 100 Ω to locate peak power P_max = 250 mW at 50% efficiency.</p>
      <div className="grid grid-cols-3 gap-3">
        <MetricBox label="Load R_L" value={`${rLoad} Ω`} accent="text-cyan-300" />
        <MetricBox label="Load Power P_L" value={`${pLoadMw.toFixed(1)} mW`} accent={rLoad === rTh ? 'text-emerald-300' : 'text-amber-300'} />
        <MetricBox label="Efficiency η" value={`${eff.toFixed(1)}%`} accent="text-sky-300" />
      </div>
      <div className="mt-4">
        <SliderField label="Adjust Load Resistance R_L" value={rLoad} unit="Ω" min={10} max={300} step={10} onChange={setRLoad} />
      </div>
    </div>
  );
}

function FaradayInteractiveLab() {
  const [speed, setSpeed] = useState(4);
  const turns = 150;
  const emf = turns * (speed * 0.004);

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-[#071026] p-5">
      <h3 className="font-display text-base font-bold text-white">Faraday&apos;s Induction Rate Lab (N = 150 turns)</h3>
      <p className="mb-4 text-xs text-slate-400">Change magnet motion speed (dΦ/dt): stationary magnets (0 m/s) induce 0 V!</p>
      <div className="grid grid-cols-2 gap-3">
        <MetricBox label="Magnet Speed" value={`${speed} m/s`} accent="text-cyan-300" />
        <MetricBox label="Induced EMF |e|" value={`${emf.toFixed(2)} V`} accent={emf > 0 ? 'text-emerald-300' : 'text-slate-400'} />
      </div>
      <div className="mt-4">
        <SliderField label="Magnet Velocity (dΦ/dt)" value={speed} unit="m/s" min={0} max={10} step={1} onChange={setSpeed} />
      </div>
    </div>
  );
}

function MetricBox({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
      <div className="text-xs text-slate-400">{label}</div>
      <div className={`mt-1 font-mono text-base font-semibold tabular-nums ${accent}`}>{value}</div>
    </div>
  );
}

function SliderField({
  label,
  value,
  unit,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}) {
  return (
    <label className="block text-xs text-slate-300">
      <div className="mb-1 flex justify-between font-mono tabular-nums">
        <span>{label}</span>
        <span className="text-cyan-300">{value} {unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-cyan-400"
      />
    </label>
  );
}
