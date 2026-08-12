'use client';

import { useState } from 'react';

interface DensityParams {
  sourceMaterial: string;
  targetMaterial: string;
  sourceDensity: number;
  targetDensity: number;
  defaultWeightGrams: number;
  defaultPricePerKg: number;
}

interface ScalerParams {
  sourceUnit: string;
  targetUnit: string;
  scaleFactorMultiplier: number;
  defaultDimension: number;
}

interface CalculatorProps {
  type: 'density-converter' | 'unit-scaler' | string;
  params: DensityParams | ScalerParams;
}

export default function CalculatorWidget({ type, params }: CalculatorProps) {
  // Density State
  const densityParams = params as DensityParams;
  const scalerParams = params as ScalerParams;

  const [weight, setWeight] = useState<number>(densityParams.defaultWeightGrams || 100);
  const [pricePerKg, setPricePerKg] = useState<number>(densityParams.defaultPricePerKg || 25);

  // Scaler State
  const [dimension, setDimension] = useState<number>(scalerParams.defaultDimension || 100);

  if (type === 'density-converter') {
    const targetWeight = (weight / densityParams.sourceDensity) * densityParams.targetDensity;
    const costDifference = ((targetWeight - weight) / 1000) * pricePerKg;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="source-weight" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              {densityParams.sourceMaterial} Weight (g)
            </label>
            <input
              id="source-weight"
              type="number"
              value={weight}
              onChange={(e) => setWeight(Math.max(0, Number(e.target.value)))}
              className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label htmlFor="spool-price" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Spool Price ($/kg)
            </label>
            <input
              id="spool-price"
              type="number"
              value={pricePerKg}
              onChange={(e) => setPricePerKg(Math.max(0, Number(e.target.value)))}
              className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="p-5 bg-slate-800/80 rounded-xl border border-slate-700/50 grid grid-cols-2 gap-4 text-center">
          <div>
            <span className="block text-xs text-slate-400 mb-1">{densityParams.targetMaterial} Weight</span>
            <span className="text-3xl font-bold text-emerald-400 font-mono">{targetWeight.toFixed(2)} g</span>
          </div>
          <div>
            <span className="block text-xs text-slate-400 mb-1">Cost Delta</span>
            <span className={`text-3xl font-bold font-mono ${costDifference >= 0 ? 'text-amber-400' : 'text-blue-400'}`}>
              {costDifference >= 0 ? `+$${costDifference.toFixed(2)}` : `-$${Math.abs(costDifference).toFixed(2)}`}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'unit-scaler') {
    const scaledDimension = dimension * scalerParams.scaleFactorMultiplier;
    const scalePercentage = scalerParams.scaleFactorMultiplier * 100;

    return (
      <div className="space-y-6">
        <div>
          <label htmlFor="original-dimension" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Original Dimension ({scalerParams.sourceUnit})
          </label>
          <input
            id="original-dimension"
            type="number"
            value={dimension}
            onChange={(e) => setDimension(Math.max(0, Number(e.target.value)))}
            className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="p-5 bg-slate-800/80 rounded-xl border border-slate-700/50 grid grid-cols-2 gap-4 text-center">
          <div>
            <span className="block text-xs text-slate-400 mb-1">Target Dimension ({scalerParams.targetUnit})</span>
            <span className="text-3xl font-bold text-emerald-400 font-mono">{scaledDimension.toFixed(2)}</span>
          </div>
          <div>
            <span className="block text-xs text-slate-400 mb-1">Slicer Scale Factor</span>
            <span className="text-3xl font-bold text-indigo-400 font-mono">{scalePercentage.toFixed(2)}%</span>
          </div>
        </div>
      </div>
    );
  }

  return <div className="text-slate-400">Invalid tool parameters.</div>;
}
