import { useEffect, useMemo, useState } from 'react';
import type { AnimationKind } from '../../types/electolearn';

interface ConceptAnimationProps {
  kind: AnimationKind;
  caption?: string;
}

export function ConceptAnimation({ kind, caption }: ConceptAnimationProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#071026] p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-display text-sm font-semibold text-cyan-300">
          Interactive Engineering Simulation
        </h3>
        <span className="font-mono text-xs text-slate-400">Live Model</span>
      </div>

      {kind === 'current-flow' && <CurrentFlowSim />}
      {kind === 'voltage-potential' && <VoltagePotentialSim />}
      {kind === 'resistor-behavior' && <ResistorBehaviorSim />}
      {kind === 'capacitor-rc' && <CapacitorRcSim />}
      {kind === 'inductor-magnetic' && <InductorMagneticSim />}
      {kind === 'diode-bias' && <DiodeBiasSim />}
      {kind === 'led-recombination' && <LedRecombinationSim />}
      {kind === 'transistor-npn' && <TransistorNpnSim />}
      {kind === 'ac-sine' && <AcSineSim />}
      {kind === 'transformer-flux' && <TransformerFluxSim />}
      {kind === 'logic-gate' && <LogicGateSim />}

      {caption && <p className="mt-3 text-xs text-slate-400">{caption}</p>}
    </div>
  );
}

function CurrentFlowSim() {
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(200);
  const currentMa = (voltage / resistance) * 1000;
  const durationSec = Math.max(0.35, 3.2 - Math.min(2.7, currentMa / 25));

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 560 170" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="Animated charge carrier current loop">
        <rect x="60" y="34" width="440" height="102" rx="16" fill="none" stroke="#1E293B" strokeWidth="10" />
        <rect
          x="60"
          y="34"
          width="440"
          height="102"
          rx="16"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="3"
          strokeDasharray="10 14"
          style={{ animation: `chargeFlow ${durationSec}s linear infinite` }}
        />
        {/* Battery */}
        <rect x="36" y="58" width="48" height="54" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
        <text x="60" y="82" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">{voltage} V</text>
        <text x="60" y="99" textAnchor="middle" fill="#94A3B8" fontSize="10">+ / −</text>
        {/* Resistor Load */}
        <rect x="444" y="60" width="92" height="50" rx="8" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
        <text x="490" y="82" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="700">{resistance} Ω</text>
        <text x="490" y="99" textAnchor="middle" fill="#94A3B8" fontSize="10">Load R</text>
        {/* Current readout */}
        <text x="280" y="80" textAnchor="middle" fill="#E2E8F0" fontSize="14" fontWeight="600">
          Conventional Current I = {currentMa.toFixed(1)} mA
        </text>
        <text x="280" y="102" textAnchor="middle" fill="#94A3B8" fontSize="11">
          Free electrons drift (− → +) · Charge speed scales with I = V / R
        </text>
      </svg>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono tabular-nums">
            <span>Supply Voltage (V)</span>
            <span className="text-cyan-300">{voltage} V</span>
          </div>
          <input type="range" min={1} max={12} step={1} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="w-full accent-cyan-400" />
        </label>
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono tabular-nums">
            <span>Circuit Resistance (R)</span>
            <span className="text-amber-300">{resistance} Ω</span>
          </div>
          <input type="range" min={50} max={1000} step={50} value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>
    </div>
  );
}

function VoltagePotentialSim() {
  const [sourceV, setSourceV] = useState(9);
  const [r1, setR1] = useState(300);
  const [r2, setR2] = useState(600);
  const vMid = sourceV * (r2 / (r1 + r2));

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 560 175" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="Potential difference elevation bars">
        {/* Potential bars */}
        <rect x="65" y={145 - sourceV * 9} width="75" height={sourceV * 9} rx="6" fill="#0EA5E9" opacity="0.85" />
        <text x="102" y="162" textAnchor="middle" fill="#CBD5E1" fontSize="11">Node A (+V)</text>
        <text x="102" y={138 - sourceV * 9} textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">{sourceV.toFixed(1)} V</text>

        <rect x="242" y={145 - vMid * 9} width="75" height={Math.max(4, vMid * 9)} rx="6" fill="#22D3EE" opacity="0.85" />
        <text x="280" y="162" textAnchor="middle" fill="#CBD5E1" fontSize="11">Node B (Mid)</text>
        <text x="280" y={138 - vMid * 9} textAnchor="middle" fill="#67E8F9" fontSize="12" fontWeight="700">{vMid.toFixed(2)} V</text>

        <rect x="420" y="141" width="75" height="4" rx="2" fill="#64748B" />
        <text x="457" y="162" textAnchor="middle" fill="#CBD5E1" fontSize="11">Ground (0 V)</text>
        <text x="457" y="132" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="700">0.0 V</text>

        <text x="190" y="42" textAnchor="middle" fill="#FBBF24" fontSize="11">ΔV across R₁ = {(sourceV - vMid).toFixed(2)} V</text>
        <text x="370" y="42" textAnchor="middle" fill="#34D399" fontSize="11">ΔV across R₂ = {vMid.toFixed(2)} V</text>
      </svg>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>Source V</span><span className="text-cyan-300">{sourceV} V</span></div>
          <input type="range" min={3} max={12} value={sourceV} onChange={(e) => setSourceV(Number(e.target.value))} className="w-full accent-cyan-400" />
        </label>
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>R₁ (Top)</span><span className="text-amber-300">{r1} Ω</span></div>
          <input type="range" min={100} max={1000} step={100} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>R₂ (Bottom)</span><span className="text-emerald-300">{r2} Ω</span></div>
          <input type="range" min={100} max={1000} step={100} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      </div>
    </div>
  );
}

function ResistorBehaviorSim() {
  const [topology, setTopology] = useState<'series' | 'parallel'>('series');
  const [r1, setR1] = useState(220);
  const [r2, setR2] = useState(220);
  const vs = 10;
  const rEq = topology === 'series' ? r1 + r2 : (r1 * r2) / (r1 + r2);
  const iTotalMa = (vs / rEq) * 1000;
  const powerMw = vs * iTotalMa;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setTopology('series')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${topology === 'series' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}
          >
            Series Path
          </button>
          <button
            type="button"
            onClick={() => setTopology('parallel')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${topology === 'parallel' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}
          >
            Parallel Branches
          </button>
        </div>
        <div className="flex gap-4 font-mono text-xs tabular-nums">
          <span className="text-slate-300">R_eq: <strong className="text-cyan-300">{rEq.toFixed(1)} Ω</strong></span>
          <span className="text-slate-300">I_total: <strong className="text-emerald-300">{iTotalMa.toFixed(1)} mA</strong></span>
          <span className="text-slate-300">Heat: <strong className="text-amber-300">{powerMw.toFixed(0)} mW</strong></span>
        </div>
      </div>

      <svg viewBox="0 0 560 155" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="Series vs Parallel Resistor circuit">
        {topology === 'series' ? (
          <>
            <rect x="65" y="34" width="430" height="86" rx="14" fill="none" stroke="#1E293B" strokeWidth="8" />
            <rect x="65" y="34" width="430" height="86" rx="14" fill="none" stroke="#22D3EE" strokeWidth="2.5" className="charge-flow" />
            <rect x="42" y="54" width="46" height="46" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
            <text x="65" y="81" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="700">10 V</text>
            <rect x="180" y="18" width="84" height="32" rx="6" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
            <text x="222" y="38" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="700">R₁ {r1} Ω</text>
            <rect x="316" y="18" width="84" height="32" rx="6" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
            <text x="358" y="38" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="700">R₂ {r2} Ω</text>
            <text x="280" y="102" textAnchor="middle" fill="#CBD5E1" fontSize="12">Same current {iTotalMa.toFixed(1)} mA passes through both R₁ and R₂</text>
          </>
        ) : (
          <>
            <path d="M 65 36 L 440 36 L 440 120 L 65 120 Z" fill="none" stroke="#22D3EE" strokeWidth="2.5" className="charge-flow" />
            <line x1="280" y1="36" x2="280" y2="120" stroke="#22D3EE" strokeWidth="2.5" className="charge-flow" />
            <rect x="42" y="54" width="46" height="46" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
            <text x="65" y="81" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="700">10 V</text>
            <rect x="238" y="60" width="84" height="34" rx="6" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
            <text x="280" y="81" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="700">R₁ {r1} Ω</text>
            <rect x="398" y="60" width="84" height="34" rx="6" fill="#0F172A" stroke="#34D399" strokeWidth="2" />
            <text x="440" y="81" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700">R₂ {r2} Ω</text>
            <text x="280" y="142" textAnchor="middle" fill="#CBD5E1" fontSize="11">
              I₁ = {((vs / r1) * 1000).toFixed(1)} mA + I₂ = {((vs / r2) * 1000).toFixed(1)} mA → R_eq drops to {rEq.toFixed(1)} Ω
            </text>
          </>
        )}
      </svg>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>R₁</span><span>{r1} Ω</span></div>
          <input type="range" min={100} max={1000} step={20} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>R₂</span><span>{r2} Ω</span></div>
          <input type="range" min={100} max={1000} step={20} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      </div>
    </div>
  );
}

function CapacitorRcSim() {
  const [mode, setMode] = useState<'charge' | 'discharge'>('charge');
  const [rKohm, setRKohm] = useState(10);
  const [cUf, setCUf] = useState(100);
  const [vc, setVc] = useState(0);
  const vs = 10;
  const tauSec = (rKohm * 1000) * (cUf * 1e-6);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setVc((prev) => {
        const dt = 0.08;
        const alpha = Math.min(1, dt / Math.max(0.15, tauSec));
        const target = mode === 'charge' ? vs : 0;
        return prev + (target - prev) * alpha;
      });
    }, 80);
    return () => window.clearInterval(timer);
  }, [mode, tauSec]);

  const chargePct = Math.round((vc / vs) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setMode('charge')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${mode === 'charge' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'}`}
          >
            Charge from 10 V
          </button>
          <button
            type="button"
            onClick={() => setMode('discharge')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${mode === 'discharge' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'}`}
          >
            Discharge through R
          </button>
        </div>
        <div className="flex gap-4 font-mono text-xs tabular-nums">
          <span>τ = R·C: <strong className="text-cyan-300">{tauSec.toFixed(2)} s</strong></span>
          <span>V_C: <strong className="text-emerald-300">{vc.toFixed(2)} V ({chargePct}%)</strong></span>
        </div>
      </div>

      <svg viewBox="0 0 560 165" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="Capacitor plates charging and discharging">
        {/* Plates */}
        <rect x="130" y="34" width="16" height="92" rx="3" fill="#38BDF8" opacity={0.25 + 0.75 * (vc / vs)} />
        <rect x="200" y="34" width="16" height="92" rx="3" fill="#818CF8" opacity={0.25 + 0.75 * (vc / vs)} />
        {/* Electric field lines */}
        {[48, 70, 92, 112].map((y) => (
          <line key={y} x1="150" y1={y} x2="196" y2={y} stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 4" opacity={vc / vs} />
        ))}
        <text x="138" y="24" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="700">+Q</text>
        <text x="208" y="24" textAnchor="middle" fill="#A5B4FC" fontSize="11" fontWeight="700">−Q</text>
        <text x="173" y="146" textAnchor="middle" fill="#94A3B8" fontSize="11">Dielectric E-Field</text>

        {/* Live Exponential Progress Gauge */}
        <rect x="280" y="42" width="240" height="72" rx="10" fill="#0F172A" stroke="#1E293B" />
        <rect x="296" y="64" width="208" height="16" rx="8" fill="#1E293B" />
        <rect x="296" y="64" width={Math.max(4, 2.08 * chargePct)} height="16" rx="8" fill={mode === 'charge' ? '#22D3EE' : '#F59E0B'} />
        <text x="296" y="56" fill="#CBD5E1" fontSize="11">Plate Voltage V_C(t)</text>
        <text x="504" y="56" textAnchor="end" fill="#67E8F9" fontSize="11" fontWeight="700">{vc.toFixed(2)} V / 10 V</text>
        <text x="400" y="100" textAnchor="middle" fill="#94A3B8" fontSize="10">
          5τ full settle ≈ {(tauSec * 5).toFixed(1)} s · Energy = {(0.5 * cUf * 1e-3 * vc * vc).toFixed(2)} mJ
        </text>
      </svg>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>Series R</span><span>{rKohm} kΩ</span></div>
          <input type="range" min={1} max={50} value={rKohm} onChange={(e) => setRKohm(Number(e.target.value))} className="w-full accent-cyan-400" />
        </label>
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>Capacitance C</span><span>{cUf} µF</span></div>
          <input type="range" min={10} max={470} step={10} value={cUf} onChange={(e) => setCUf(Number(e.target.value))} className="w-full accent-indigo-400" />
        </label>
      </div>
    </div>
  );
}

function InductorMagneticSim() {
  const [coilOn, setCoilOn] = useState(true);
  const [inductanceMh, setInductanceMh] = useState(40);
  const [currentA, setCurrentA] = useState(2.5);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCurrentA((prev) => {
        const target = coilOn ? 2.5 : 0;
        return prev + (target - prev) * 0.14;
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [coilOn]);

  const fluxRatio = currentA / 2.5;
  const energyMj = 0.5 * inductanceMh * currentA * currentA;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setCoilOn((v) => !v)}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${coilOn ? 'bg-cyan-500 text-slate-950' : 'bg-amber-400 text-slate-950'}`}
        >
          {coilOn ? 'Switch Closed (Energizing Field)' : 'Switch Opened (Field Collapsing)'}
        </button>
        <div className="flex gap-4 font-mono text-xs tabular-nums">
          <span>I_L: <strong className="text-cyan-300">{currentA.toFixed(2)} A</strong></span>
          <span>Stored Energy: <strong className="text-amber-300">{energyMj.toFixed(1)} mJ</strong></span>
        </div>
      </div>

      <svg viewBox="0 0 560 165" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="Inductor coil magnetic flux">
        {/* Magnetic flux ellipses */}
        {[1, 2, 3].map((ring) => (
          <ellipse
            key={ring}
            cx="280"
            cy="82"
            rx={85 + ring * 38}
            ry={24 + ring * 16}
            fill="none"
            stroke="#22D3EE"
            strokeWidth="1.8"
            strokeDasharray="6 6"
            opacity={0.15 + fluxRatio * (0.85 / ring)}
          />
        ))}
        {/* Coil windings */}
        {[210, 238, 266, 294, 322, 350].map((x) => (
          <ellipse key={x} cx={x} cy="82" rx="12" ry="26" fill="none" stroke="#F59E0B" strokeWidth="4" />
        ))}
        <text x="280" y="148" textAnchor="middle" fill="#CBD5E1" fontSize="11">
          {coilOn ? 'Magnetic flux Φ expands smoothly — L opposes rapid current rise' : 'Collapsing magnetic flux induces reverse back-EMF V = L(di/dt)'}
        </text>
      </svg>

      <label className="block text-xs text-slate-300">
        <div className="mb-1 flex justify-between font-mono"><span>Inductance (L)</span><span>{inductanceMh} mH</span></div>
        <input type="range" min={10} max={200} step={10} value={inductanceMh} onChange={(e) => setInductanceMh(Number(e.target.value))} className="w-full accent-amber-400" />
      </label>
    </div>
  );
}

function DiodeBiasSim() {
  const [forward, setForward] = useState(true);
  const [appliedV, setAppliedV] = useState(3.0);
  const conducting = forward && appliedV >= 0.7;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setForward(true)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${forward ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'}`}
          >
            Forward Bias (+ on P)
          </button>
          <button
            type="button"
            onClick={() => setForward(false)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${!forward ? 'bg-rose-500 text-white' : 'text-slate-300'}`}
          >
            Reverse Bias (+ on N)
          </button>
        </div>
        <span className={`font-mono text-xs font-semibold ${conducting ? 'text-emerald-300' : 'text-rose-300'}`}>
          {conducting ? 'CONDUCTING (Barrier Overcome ≥ 0.7 V)' : forward ? 'BLOCKED (Below 0.7 V Knee)' : 'BLOCKED (Wide Depletion Barrier)'}
        </span>
      </div>

      <svg viewBox="0 0 560 155" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="PN junction depletion layer">
        {/* P region */}
        <rect x="110" y="34" width="160" height="82" rx="6" fill="#F59E0B" opacity="0.18" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="170" y="60" textAnchor="middle" fill="#FBBF24" fontSize="13" fontWeight="700">P-Type (Holes +)</text>
        {/* N region */}
        <rect x="290" y="34" width="160" height="82" rx="6" fill="#0EA5E9" opacity="0.18" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="390" y="60" textAnchor="middle" fill="#38BDF8" fontSize="13" fontWeight="700">N-Type (Electrons −)</text>
        {/* Depletion Zone */}
        <rect
          x={forward ? (conducting ? 274 : 265) : 230}
          y="34"
          width={forward ? (conducting ? 12 : 30) : 100}
          height="82"
          fill="#0F172A"
          stroke="#94A3B8"
          strokeDasharray="4 3"
        />
        <text x="280" y="136" textAnchor="middle" fill="#CBD5E1" fontSize="11">
          {conducting ? 'Narrow depletion zone → continuous current flows Anode → Cathode' : 'Depletion barrier blocks majority carriers'}
        </text>
        {conducting && (
          <line x1="90" y1="88" x2="470" y2="88" stroke="#34D399" strokeWidth="3" className="charge-flow" />
        )}
      </svg>

      {forward && (
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>Forward Supply Voltage</span><span>{appliedV.toFixed(1)} V</span></div>
          <input type="range" min={0.2} max={5.0} step={0.1} value={appliedV} onChange={(e) => setAppliedV(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      )}
    </div>
  );
}

function LedRecombinationSim() {
  const [resistorOhm, setResistorOhm] = useState(220);
  const vs = 5;
  const vf = 2.0;
  const iMa = Math.max(0, ((vs - vf) / resistorOhm) * 1000);
  const brightness = Math.min(1, iMa / 20);

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 560 160" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="LED electron hole recombination emitting photons">
        <circle cx="280" cy="76" r={26 + brightness * 24} fill="#22D3EE" opacity={0.12 + brightness * 0.4} />
        <circle cx="280" cy="76" r="18" fill="#06B6D4" opacity={0.3 + brightness * 0.7} stroke="#67E8F9" strokeWidth="2" />
        <text x="120" y="70" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="600">Holes (+)</text>
        <text x="440" y="70" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="600">Electrons (−)</text>
        <line x1="160" y1="76" x2="256" y2="76" stroke="#FBBF24" strokeWidth="2.5" className="charge-flow" />
        <line x1="400" y1="76" x2="304" y2="76" stroke="#38BDF8" strokeWidth="2.5" className="charge-flow" />
        <text x="280" y="136" textAnchor="middle" fill="#E2E8F0" fontSize="12">
          5 V Supply · R = {resistorOhm} Ω → I_LED = {iMa.toFixed(1)} mA {iMa > 35 ? '(OVERCURRENT!)' : '(Safe)'}
        </text>
      </svg>

      <label className="block text-xs text-slate-300">
        <div className="mb-1 flex justify-between font-mono"><span>Current-Limiting Resistor</span><span className="text-cyan-300">{resistorOhm} Ω</span></div>
        <input type="range" min={47} max={1000} step={10} value={resistorOhm} onChange={(e) => setResistorOhm(Number(e.target.value))} className="w-full accent-cyan-400" />
      </label>
    </div>
  );
}

function TransistorNpnSim() {
  const [vBase, setVBase] = useState(1.5);
  const beta = 100;
  const iBaseMa = vBase >= 0.65 ? ((vBase - 0.65) / 1000) * 1000 : 0; // via 1k base resistor -> mA
  const iCollectorRawMa = iBaseMa * beta;
  const vcc = 9;
  const rc = 150;
  const maxSatMa = (vcc - 0.2) / rc * 1000; // 58.7 mA
  const iCollectorMa = Math.min(maxSatMa, iCollectorRawMa);
  const region = vBase < 0.65 ? 'Cut-off (OFF)' : iCollectorRawMa >= maxSatMa ? 'Saturation (Switch ON)' : 'Active (Amplifier)';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums">
        <span>Region: <strong className="text-cyan-300">{region}</strong></span>
        <span>I_B: <strong className="text-amber-300">{iBaseMa.toFixed(2)} mA</strong></span>
        <span>I_C: <strong className="text-emerald-300">{iCollectorMa.toFixed(1)} mA</strong></span>
      </div>

      <svg viewBox="0 0 560 165" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="NPN BJT switching and amplification">
        <rect x="210" y="24" width="140" height="36" rx="6" fill="#0EA5E9" opacity="0.2" stroke="#38BDF8" />
        <text x="280" y="46" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">N Collector (I_C = {iCollectorMa.toFixed(1)} mA)</text>

        <rect x="210" y="66" width="140" height="28" rx="4" fill="#F59E0B" opacity="0.25" stroke="#F59E0B" />
        <text x="280" y="84" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="700">Thin P Base (I_B = {iBaseMa.toFixed(2)} mA)</text>

        <rect x="210" y="100" width="140" height="36" rx="6" fill="#10B981" opacity="0.2" stroke="#34D399" />
        <text x="280" y="122" textAnchor="middle" fill="#34D399" fontSize="12" fontWeight="700">N⁺ Emitter (I_E = {(iBaseMa + iCollectorMa).toFixed(1)} mA)</text>

        <line x1="70" y1="80" x2="206" y2="80" stroke={iBaseMa > 0 ? '#FBBF24' : '#475569'} strokeWidth="3" className={iBaseMa > 0 ? 'charge-flow' : ''} />
        <text x="135" y="70" textAnchor="middle" fill="#CBD5E1" fontSize="11">V_BB = {vBase.toFixed(2)} V</text>
      </svg>

      <label className="block text-xs text-slate-300">
        <div className="mb-1 flex justify-between font-mono"><span>Base Input Voltage (V_BB via 1 kΩ)</span><span className="text-amber-300">{vBase.toFixed(2)} V</span></div>
        <input type="range" min={0} max={3.0} step={0.05} value={vBase} onChange={(e) => setVBase(Number(e.target.value))} className="w-full accent-amber-400" />
      </label>
    </div>
  );
}

function AcSineSim() {
  const [freqHz, setFreqHz] = useState(50);
  const [vPeak, setVPeak] = useState(12);
  const vRms = vPeak / Math.SQRT2;

  const pathD = useMemo(() => {
    const pts: string[] = [];
    const cycles = freqHz / 25;
    for (let i = 0; i <= 100; i++) {
      const x = 40 + (i / 100) * 480;
      const y = 85 - Math.sin((i / 100) * Math.PI * 2 * cycles) * (vPeak * 3.5);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [freqHz, vPeak]);

  const rmsY = 85 - vRms * 3.5;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 font-mono text-xs tabular-nums">
        <span>Peak V_p: <strong className="text-cyan-300">{vPeak.toFixed(1)} V</strong></span>
        <span>V_rms: <strong className="text-amber-300">{vRms.toFixed(2)} V</strong></span>
        <span>Period T: <strong className="text-emerald-300">{(1000 / freqHz).toFixed(1)} ms</strong></span>
      </div>
      <svg viewBox="0 0 560 170" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="AC sinusoidal waveform with RMS line">
        <line x1="40" y1="85" x2="520" y2="85" stroke="#334155" strokeWidth="1.5" />
        <line x1="40" y1={rmsY} x2="520" y2={rmsY} stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="515" y={rmsY - 5} textAnchor="end" fill="#FBBF24" fontSize="10">V_rms = {vRms.toFixed(1)} V</text>
        <path d={pathD} fill="none" stroke="#22D3EE" strokeWidth="2.8" />
      </svg>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>Frequency</span><span>{freqHz} Hz</span></div>
          <input type="range" min={25} max={100} step={5} value={freqHz} onChange={(e) => setFreqHz(Number(e.target.value))} className="w-full accent-cyan-400" />
        </label>
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>Peak Voltage</span><span>{vPeak} V</span></div>
          <input type="range" min={4} max={18} step={1} value={vPeak} onChange={(e) => setVPeak(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>
    </div>
  );
}

function TransformerFluxSim() {
  const [n1, setN1] = useState(100);
  const [n2, setN2] = useState(25);
  const v1 = 120;
  const v2 = v1 * (n2 / n1);

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 560 155" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="Transformer mutual magnetic coupling">
        <rect x="190" y="28" width="180" height="96" rx="10" fill="none" stroke="#475569" strokeWidth="14" />
        <rect x="190" y="28" width="180" height="96" rx="10" fill="none" stroke="#22D3EE" strokeWidth="2.5" className="charge-flow" />
        <text x="120" y="74" textAnchor="middle" fill="#38BDF8" fontSize="13" fontWeight="700">V₁ = {v1} V AC</text>
        <text x="120" y="92" textAnchor="middle" fill="#94A3B8" fontSize="11">N₁ = {n1} turns</text>
        <text x="440" y="74" textAnchor="middle" fill="#34D399" fontSize="13" fontWeight="700">V₂ = {v2.toFixed(1)} V AC</text>
        <text x="440" y="92" textAnchor="middle" fill="#94A3B8" fontSize="11">N₂ = {n2} turns</text>
        <text x="280" y="80" textAnchor="middle" fill="#CBD5E1" fontSize="11">{n2 < n1 ? 'Step-Down' : n2 > n1 ? 'Step-Up' : '1:1 Isolation'}</text>
      </svg>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>Primary Turns N₁</span><span>{n1}</span></div>
          <input type="range" min={50} max={200} step={25} value={n1} onChange={(e) => setN1(Number(e.target.value))} className="w-full accent-cyan-400" />
        </label>
        <label className="block text-xs text-slate-300">
          <div className="mb-1 flex justify-between font-mono"><span>Secondary Turns N₂</span><span>{n2}</span></div>
          <input type="range" min={10} max={300} step={5} value={n2} onChange={(e) => setN2(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      </div>
    </div>
  );
}

function LogicGateSim() {
  const [gate, setGate] = useState<'AND' | 'OR' | 'NAND' | 'NOR' | 'XOR'>('AND');
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);

  const y =
    gate === 'AND' ? a && b :
    gate === 'OR' ? a || b :
    gate === 'NAND' ? !(a && b) :
    gate === 'NOR' ? !(a || b) :
    a !== b;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-lg border border-slate-700 bg-slate-900 p-1">
          {(['AND', 'OR', 'NAND', 'NOR', 'XOR'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGate(g)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${gate === g ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'}`}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setA((v) => !v)} className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold ${a ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
            A = {a ? 1 : 0}
          </button>
          <button type="button" onClick={() => setB((v) => !v)} className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold ${b ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
            B = {b ? 1 : 0}
          </button>
        </div>
      </div>

      <svg viewBox="0 0 560 130" className="w-full rounded-xl border border-slate-800/80 bg-[#050B1A]" role="img" aria-label="Interactive logic gate simulator">
        <line x1="90" y1="45" x2="220" y2="45" stroke={a ? '#34D399' : '#475569'} strokeWidth="4" />
        <line x1="90" y1="85" x2="220" y2="85" stroke={b ? '#34D399' : '#475569'} strokeWidth="4" />
        <rect x="220" y="26" width="110" height="78" rx="14" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
        <text x="275" y="70" textAnchor="middle" fill="#E2E8F0" fontSize="16" fontWeight="700">{gate}</text>
        <line x1="330" y1="65" x2="465" y2="65" stroke={y ? '#22D3EE' : '#475569'} strokeWidth="4" />
        <circle cx="478" cy="65" r="14" fill={y ? '#22D3EE' : '#1E293B'} stroke="#67E8F9" strokeWidth="2" />
        <text x="72" y="49" textAnchor="end" fill="#CBD5E1" fontSize="12">A={a ? 1 : 0}</text>
        <text x="72" y="89" textAnchor="end" fill="#CBD5E1" fontSize="12">B={b ? 1 : 0}</text>
        <text x="506" y="70" fill={y ? '#67E8F9' : '#94A3B8'} fontSize="13" fontWeight="700">Y={y ? 1 : 0}</text>
      </svg>
    </div>
  );
}
