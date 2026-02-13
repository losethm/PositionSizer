import type { OrderDetail } from '../../types';
import { fmt, fmtUSD } from '../../logic/format';

interface OrderTableProps {
  orders: OrderDetail[];
}

export default function OrderTable({ orders }: OrderTableProps) {
  if (orders.length === 0) return null;

  const totalQty = orders.reduce((s, o) => s + o.quantity, 0);
  const totalDollar = orders.reduce((s, o) => s + o.dollarAmount, 0);
  const totalPnlStop = orders.reduce((s, o) => s + o.pnlIfStop, 0);
  const totalPnlTP = orders.reduce((s, o) => s + o.pnlIfTP, 0);
  const avgEntry = totalQty > 0 ? totalDollar / totalQty : 0;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="text-zinc-500 uppercase tracking-wider border-b border-zinc-800">
            <th className="py-2 px-2 text-left">#</th>
            <th className="py-2 px-2 text-right">Price</th>
            <th className="py-2 px-2 text-right">Qty</th>
            <th className="py-2 px-2 text-right">$ Amount</th>
            <th className="py-2 px-2 text-right">P&L @ Stop</th>
            <th className="py-2 px-2 text-right">P&L @ TP</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.index} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
              <td className="py-1.5 px-2 text-zinc-500">{o.index + 1}</td>
              <td className="py-1.5 px-2 text-right font-mono text-zinc-300">{fmt(o.price, 2)}</td>
              <td className="py-1.5 px-2 text-right font-mono text-zinc-300">{fmt(o.quantity, 4)}</td>
              <td className="py-1.5 px-2 text-right font-mono text-zinc-300">{fmtUSD(o.dollarAmount)}</td>
              <td className={`py-1.5 px-2 text-right font-mono ${o.pnlIfStop < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {fmtUSD(o.pnlIfStop)}
              </td>
              <td className={`py-1.5 px-2 text-right font-mono ${o.pnlIfTP > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {fmtUSD(o.pnlIfTP)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-zinc-700 font-semibold">
            <td className="py-2 px-2 text-zinc-400">Total</td>
            <td className="py-2 px-2 text-right font-mono text-amber-400">{fmt(avgEntry, 2)}</td>
            <td className="py-2 px-2 text-right font-mono text-zinc-200">{fmt(totalQty, 4)}</td>
            <td className="py-2 px-2 text-right font-mono text-zinc-200">{fmtUSD(totalDollar)}</td>
            <td className={`py-2 px-2 text-right font-mono ${totalPnlStop < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              {fmtUSD(totalPnlStop)}
            </td>
            <td className={`py-2 px-2 text-right font-mono ${totalPnlTP > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {fmtUSD(totalPnlTP)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
