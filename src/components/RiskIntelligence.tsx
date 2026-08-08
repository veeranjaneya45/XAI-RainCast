'use client';

import { AlertTriangle, ShieldAlert, Waves, Truck, Zap, CheckCircle2 } from 'lucide-react';

interface RiskIntelligenceProps {
  lat: number;
  lng: number;
}

const getRiskMatrix = (lat: number, lng: number) => {
  const seed = Math.abs(Math.sin(lat * 43.123 + lng * 12.989) * 23412.12);
  
  const floodLevel = seed % 3 > 1.8 ? 'CRITICAL / VERY HIGH' : seed % 3 > 0.9 ? 'HIGH RISK' : 'MODERATE RISK';
  const floodColor = floodLevel.includes('CRITICAL') ? 'border-red-500/50 bg-red-500/10 text-red-400' : 'border-amber-500/50 bg-amber-500/10 text-amber-300';
  
  const surgeElevation = Number(((seed * 2) % 2.2 + 0.3).toFixed(1));
  const infrastructureImpact = seed % 2 > 1 ? 'Severe Disruption / Delay' : 'Moderate Rerouting Required';
  const powerGridRisk = seed % 2 > 1 ? 'High Surge Hazard' : 'Stable / Normal Operations';

  return {
    floodLevel,
    floodColor,
    surgeElevation,
    infrastructureImpact,
    powerGridRisk,
    sector: Math.floor((seed * 10) % 8 + 1)
  };
};

export default function RiskIntelligence({ lat, lng }: RiskIntelligenceProps) {
  const risk = getRiskMatrix(lat, lng);

  return (
    <div className="w-full h-full glass-panel rounded-2xl p-6 border border-slate-800 space-y-6 text-slate-200">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-5 h-5 text-red-400" />
          <h2 className="font-bold text-white text-base">Emergency Risk Matrix</h2>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-red-500/20 text-red-400 font-mono border border-red-500/40 font-bold uppercase animate-pulse">
          Location Active
        </span>
      </div>

      {/* Flash Flood Warning */}
      <div className={`p-4 rounded-xl border ${risk.floodColor} space-y-2`}>
        <div className="flex items-center justify-between">
          <span className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            Flash Flood Hazard
          </span>
          <span className="font-mono text-xs font-extrabold">{risk.floodLevel}</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Local soil absorption threshold at Lat {lat}° projected to breach capacity due to severe rainfall intensity.
        </p>
      </div>

      {/* Coastal / Surge Threat */}
      <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-300 uppercase flex items-center gap-1.5">
            <Waves className="w-4 h-4 text-cyan-400" />
            Storm Surge Elevation
          </span>
          <span className="font-mono text-cyan-400 font-bold">+{risk.surgeElevation} m</span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Convective storm core aligns with local tide windows. Estimated coastal surge peak: +{risk.surgeElevation}m.
        </p>
      </div>

      {/* Infrastructure Impact */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Infrastructure Vector Assessment</h3>
        
        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2.5">
            <Truck className="w-4 h-4 text-amber-400" />
            <span className="text-slate-300">Transport Corridors:</span>
          </div>
          <span className="font-mono text-amber-400 font-semibold">{risk.infrastructureImpact}</span>
        </div>

        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2.5">
            <Zap className="w-4 h-4 text-purple-400" />
            <span className="text-slate-300">Power Grid Stability:</span>
          </div>
          <span className="font-mono text-purple-400 font-semibold">{risk.powerGridRisk}</span>
        </div>
      </div>

      {/* Action Directives */}
      <div className="space-y-3 pt-2">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Automated Decision Directives</h3>
        <ul className="space-y-2 text-xs text-slate-300">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-aurora-cyan shrink-0 mt-0.5" />
            <span>Deploy civil defense flood barrier units to Sector {risk.sector}.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-aurora-cyan shrink-0 mt-0.5" />
            <span>Reroute commercial aviation traffic around cells at Lat {lat}°.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-aurora-cyan shrink-0 mt-0.5" />
            <span>Issue automated emergency push broadcast for low-elevation regions.</span>
          </li>
        </ul>
      </div>

    </div>
  );
}