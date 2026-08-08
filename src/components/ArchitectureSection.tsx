'use client';

import { useState } from 'react';
import { Brain, Layers, BarChart3, X, ArrowRight, ShieldCheck, Cpu, Database, Activity } from 'lucide-react';

interface ModelDetail {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Brain;
  badge: string;
  horizon: string;
  paperSection: string;
  overview: string;
  keyFeatures: string[];
  mathFormulas: { label: string; formula: string; desc: string }[];
  dataInputs: string[];
}

const MODEL_DETAILS: Record<string, ModelDetail> = {
  patchtst: {
    id: 'patchtst',
    title: 'PatchTST Transformer',
    subtitle: 'Long-Range Temporal Multivariate Branch',
    icon: Brain,
    badge: 'Time-Series Horizon: 168 Hours',
    horizon: '0 – 168 Hours (7-Day Horizon)',
    paperSection: 'Section 4.3 & Table 4',
    overview:
      'Extracts long-range temporal dependencies from multi-variate weather time-series. By segmenting raw multivariate telemetry into sub-series patches, PatchTST preserves local semantic context while drastically reducing attention computational complexity.',
    keyFeatures: [
      'Multivariate Patch Tokenization: Patch length of 16, stride of 8',
      'Channel-Independent Architecture to prevent inter-channel noise corruption',
      'Encoder Stack: 3 transformer layers, 8 attention heads, 128 model width',
      'Feed-Forward Dimension: 256 units with GeLU activation'
    ],
    mathFormulas: [
      {
        label: 'Gated Fusion Weighting (Softmax Mixing)',
        formula: '\\alpha_{TR}(p,t) = \\frac{\\exp(W_{2,TR} h(p,t) + b_{2,TR})}{\\sum_{m \\in \\{CL, TR\\}} \\exp(W_{2,m} h(p,t) + b_{2,m})}',
        desc: 'Computes the dynamic temporal weight contribution for the Transformer branch.'
      }
    ],
    dataInputs: ['IMD Gridded Rainfall (1901-2023)', 'ERA5 Reanalysis (37 pressure levels)', 'Surface Dew Point & CAPE']
  },
  cnnlstm: {
    id: 'cnnlstm',
    title: 'CNN-LSTM Spatiotemporal Core',
    subtitle: 'Ultra-Short Range Radar & Cloud Motion Engine',
    icon: Layers,
    badge: 'Spatial Resolution: 1 km²',
    horizon: '0 – 2 Hours (Nowcasting)',
    paperSection: 'Section 4.1 - 4.3',
    overview:
      'Processes Doppler radar reflectivity grids using 3D Spatial Convolutions paired with LSTM memory units to track cloud growth, advection, and convective motion at high sub-kilometer resolutions.',
    keyFeatures: [
      'Convolutional Stack: 4 layers (64 -> 128 -> 256 -> 32 channels, 3x3 kernels)',
      'Recurrent Core: 2-layer LSTM with hidden dimension size of 256',
      'Captures rapid convective initiation & localized storm cell movement',
      'Joint training under class-weighted Huber/MSE Loss w(y)'
    ],
    mathFormulas: [
      {
        label: 'Learned Gated Prediction',
        formula: 'R(p,t) = \\alpha_{CL}(p,t) R_{CL}(p,t) + \\alpha_{TR}(p,t) R_{TR}(p,t)',
        desc: 'Combines CNN-LSTM spatiotemporal nowcasts with PatchTST predictions.'
      },
      {
        label: 'Class-Weighted Training Loss',
        formula: 'L_{fused} = \\frac{1}{N} \\sum_{i=1}^N w(y_i)(y_i - R_i)^2 + \\lambda L_{reg}(\\theta)',
        desc: 'Penalizes heavy rain (>10mm/hr) prediction errors more severely.'
      }
    ],
    dataInputs: ['MOSDAC Radar Reflectivity Composites (Primary)', 'NEXRAD Doppler Radar (Secondary/Generalization)', 'Wind Shear & Lapse Rate']
  },
  shap: {
    id: 'shap',
    title: 'SHAP & Integrated Gradients',
    subtitle: 'Triple-XAI Reconciliation & Calibrated UQ',
    icon: BarChart3,
    badge: 'Mathematical Consistency: 94%',
    horizon: 'Real-Time Per Forecast',
    paperSection: 'Section 4.4 & Section 4.5',
    overview:
      'Provides post-hoc explainability by quantifying exact game-theoretic feature attributions (SHAP, LIME, Integrated Gradients) reconciled through a Fisher z-transform agreement score, combined with MC Dropout and Deep Ensembles for uncertainty quantification.',
    keyFeatures: [
      'Multi-XAI: DeepSHAP, LIME, and Path Integral Integrated Gradients',
      'Cross-Method Agreement Score A(p,t) via Fisher z-transformed Spearman correlation',
      'Epistemic & Aleatoric Uncertainty Decomposition via Kendall & Gal formalism',
      'Gaussian & Bernoulli-Gamma Heteroscedastic Aleatoric Head'
    ],
    mathFormulas: [
      {
        label: 'Fisher z-Transform Agreement Score A(p,t)',
        formula: 'A(p,t) = \\tanh \\left( \\frac{1}{3} \\left[ \\text{arctanh } \\rho(R_{SHAP}, R_{LIME}) + \\text{arctanh } \\rho(R_{SHAP}, R_{IG}) + \\text{arctanh } \\rho(R_{LIME}, R_{IG}) \\right] \\right)',
        desc: 'Ensures attributions are statistically consistent across model explainers.'
      },
      {
        label: 'Total Calibrated Predictive Variance',
        formula: '\\sigma^2_{total}(p,t) = \\sigma^2_{epi}(p,t) + \\sigma^2_{ale}(p,t)',
        desc: 'Combines epistemic (MC Dropout + Ensembles) and aleatoric (heteroscedastic head) variances.'
      }
    ],
    dataInputs: ['Multi-Branch Outputs', 'Pixel-Level Feature Gradients', 'T x M Stochastic Forward Passes']
  }
};

export default function ArchitectureSection() {
  const [selectedModel, setSelectedModel] = useState<ModelDetail | null>(null);

  return (
    <section className="bg-[#030712] text-white py-20 px-6 relative overflow-hidden border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-400 text-xs font-mono tracking-widest uppercase mb-4 shadow-lg">
            <Cpu className="w-3.5 h-3.5" /> ARCHITECTURE INTELLIGENCE
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">
            About Our Models
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-base sm:text-lg">
            XAI-RainCast combines multi-scale deep learning models with mathematical attributions to guarantee verifiable predictions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#0a0f1d] border border-slate-800 hover:border-sky-500/50 rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-sky-500/10 group">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-sky-950/80 border border-sky-500/30 flex items-center justify-center text-sky-400 mb-6 group-hover:scale-110 transition-transform">
                <Brain className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">PatchTST Transformer</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Extracts long-range temporal dependencies from time-series satellite moisture and pressure telemetry using multivariate patch tokenization.
              </p>
            </div>
            <button
              onClick={() => setSelectedModel(MODEL_DETAILS.patchtst)}
              className="text-sky-400 text-xs font-mono font-bold flex items-center gap-2 group-hover:translate-x-1 transition-transform cursor-pointer pt-4 border-t border-slate-800/60"
            >
              Time-Series Horizon: 168 Hours <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-[#0a0f1d] border border-slate-800 hover:border-indigo-500/50 rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/10 group">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-indigo-950/80 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                <Layers className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">CNN-LSTM Spatiotemporal Core</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Processes Doppler radar reflectivity grids using 3D Spatial Convolutions paired with LSTM memory units to track cloud growth and convective motion.
              </p>
            </div>
            <button
              onClick={() => setSelectedModel(MODEL_DETAILS.cnnlstm)}
              className="text-indigo-400 text-xs font-mono font-bold flex items-center gap-2 group-hover:translate-x-1 transition-transform cursor-pointer pt-4 border-t border-slate-800/60"
            >
              Spatial Resolution: 1 km² <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-[#0a0f1d] border border-slate-800 hover:border-emerald-500/50 rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10 group">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">SHAP & Integrated Gradients</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Computes exact game-theoretic Shapley values and path integrals to reveal which atmospheric drivers triggered the prediction.
              </p>
            </div>
            <button
              onClick={() => setSelectedModel(MODEL_DETAILS.shap)}
              className="text-emerald-400 text-xs font-mono font-bold flex items-center gap-2 group-hover:translate-x-1 transition-transform cursor-pointer pt-4 border-t border-slate-800/60"
            >
              Mathematical Consistency: 94% <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {selectedModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0f172a] border border-slate-700 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 relative shadow-2xl text-slate-200">
            <button
              onClick={() => setSelectedModel(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="p-3.5 rounded-2xl bg-indigo-950 border border-indigo-500/30 text-indigo-400">
                <selectedModel.icon className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-mono text-sky-400 uppercase tracking-widest">{selectedModel.paperSection}</span>
                <h3 className="text-2xl font-bold text-white">{selectedModel.title}</h3>
                <p className="text-xs text-slate-400">{selectedModel.subtitle}</p>
              </div>
            </div>

            <div className="bg-sky-950/40 border border-sky-500/30 rounded-2xl p-3.5 mb-6 flex items-center justify-between">
              <span className="text-xs font-mono text-sky-300 font-semibold">📍 Target Spec: {selectedModel.badge}</span>
              <span className="text-xs font-mono bg-sky-500/20 text-sky-300 px-2.5 py-1 rounded-md">Horizon: {selectedModel.horizon}</span>
            </div>

            <div className="mb-6">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400" /> Architectural Overview
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                {selectedModel.overview}
              </p>
            </div>

            <div className="mb-6">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Key Features & Specs
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {selectedModel.keyFeatures.map((feat, idx) => (
                  <li key={idx} className="bg-slate-900/80 p-3 rounded-lg border border-slate-800/80 text-slate-300 flex items-start gap-2">
                    <span className="text-sky-400 font-bold">•</span> {feat}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-6">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-400" /> Mathematical Formulations
              </h4>
              <div className="space-y-3">
                {selectedModel.mathFormulas.map((item, idx) => (
                  <div key={idx} className="bg-slate-900 p-4 rounded-xl border border-slate-800 font-mono">
                    <div className="text-xs text-indigo-300 font-bold mb-1">{item.label}</div>
                    <div className="text-xs bg-slate-950 p-2.5 rounded border border-indigo-900/40 text-sky-200 overflow-x-auto my-2">
                      ${item.formula}$
                    </div>
                    <p className="text-[11px] text-slate-400">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
                <Database className="w-4 h-4 text-orange-400" /> Data Sources Ingested
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedModel.dataInputs.map((ds, idx) => (
                  <span key={idx} className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-xl border border-slate-700">
                    {ds}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}