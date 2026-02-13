import type { CalculationResult, ValidationErrors } from '../../types';
import { fmt, fmtUSD } from '../../logic/format';
import StatCard from './StatCard';
import DistributionBar from './DistributionBar';
import OrderTable from './OrderTable';

interface ResultsPanelProps {
  isValid: boolean;
  results: CalculationResult | null;
  errors: ValidationErrors;
  stopLoss: string;
  takeProfit: string;
}

export default function ResultsPanel({ isValid, results, errors, stopLoss, takeProfit }: ResultsPanelProps) {
  if (!isValid) {
    return (
      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-12 flex flex-col items-center justify-center text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-600 text-xl">
          &rarr;
        </div>
        <p className="text-sm text-zinc-500">Fill in all fields to see results</p>
        {Object.keys(errors).length > 0 && (
          <p className="text-xs text-red-400/70">{Object.values(errors)[0]}</p>
        )}
      </div>
    );
  }

  if (!results) {
    return (
      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-12 flex items-center justify-center">
        <p className="text-sm text-zinc-500">Invalid inputs - check your stop loss and entry</p>
      </div>
    );
  }

  const isScaled = results.type === 'scaled';

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Avg Entry" value={fmt(results.avgEntry, 2)} color="text-amber-400" />
        <StatCard
          label="Total Deployed"
          value={fmtUSD(results.totalDeployed)}
          sub={
            isScaled && results.targetTotal !== results.totalDeployed
              ? `Target: ${fmtUSD(results.targetTotal)}`
              : undefined
          }
        />
        <StatCard label="Total Qty" value={fmt(results.quantity, 4)} />
        <StatCard
          label="Risk : Reward"
          value={`1 : ${fmt(results.riskReward, 2)}`}
          color={
            results.riskReward >= 2
              ? 'text-emerald-400'
              : results.riskReward >= 1
                ? 'text-amber-400'
                : 'text-red-400'
          }
        />
      </div>

      {/* P&L Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-red-950/20 border border-red-800/30 rounded-xl p-4 space-y-1">
          <div className="text-xs text-red-400/70 uppercase tracking-wider">If Stop Loss Hit</div>
          <div className="text-xl font-bold text-red-400 font-mono">{fmtUSD(-results.expectedLoss)}</div>
          <div className="text-xs text-zinc-500">@ {fmt(parseFloat(stopLoss), 2)}</div>
        </div>
        <div className="bg-emerald-950/20 border border-emerald-800/30 rounded-xl p-4 space-y-1">
          <div className="text-xs text-emerald-400/70 uppercase tracking-wider">If Take Profit Hit</div>
          <div className="text-xl font-bold text-emerald-400 font-mono">{fmtUSD(results.expectedProfit)}</div>
          <div className="text-xs text-zinc-500">@ {fmt(parseFloat(takeProfit), 2)}</div>
        </div>
      </div>

      {/* Scaled: Distribution Chart */}
      {isScaled && results.orders && (
        <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Order Distribution</h3>
            <span className="text-xs text-zinc-600">{results.orders.length} orders</span>
          </div>
          <DistributionBar orders={results.orders} />
        </div>
      )}

      {/* Scaled: Order Table */}
      {isScaled && results.orders && (
        <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Order Breakdown</h3>
          <OrderTable orders={results.orders} />
        </div>
      )}
    </div>
  );
}
