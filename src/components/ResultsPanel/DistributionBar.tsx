import type { OrderDetail } from '../../types';
import { fmt, fmtUSD } from '../../logic/format';

interface DistributionBarProps {
  orders: OrderDetail[];
}

export default function DistributionBar({ orders }: DistributionBarProps) {
  if (orders.length === 0) return null;
  const max = Math.max(...orders.map((o) => o.dollarAmount));

  return (
    <div className="space-y-1">
      {orders.map((o) => {
        const pct = max > 0 ? (o.dollarAmount / max) * 100 : 0;
        return (
          <div key={o.index} className="flex items-center gap-2 text-xs">
            <span className="w-16 text-right text-zinc-500 tabular-nums font-mono">{fmt(o.price, 2)}</span>
            <div className="flex-1 h-4 bg-zinc-800/40 rounded-sm overflow-hidden">
              <div
                className="h-full rounded-sm transition-all duration-300"
                style={{
                  width: `${Math.max(pct, 1)}%`,
                  background: `linear-gradient(90deg, #d97706 0%, #f59e0b ${pct}%)`,
                  opacity: 0.4 + (pct / 100) * 0.6,
                }}
              />
            </div>
            <span className="w-20 text-right text-zinc-400 tabular-nums font-mono">{fmtUSD(o.dollarAmount)}</span>
          </div>
        );
      })}
    </div>
  );
}
