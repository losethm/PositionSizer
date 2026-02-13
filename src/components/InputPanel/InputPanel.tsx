import type { Direction, SizingMode, EntryMode, ValidationErrors } from '../../types';
import PillToggle from '../shared/PillToggle';
import Field from '../shared/Field';
import NumInput from '../shared/NumInput';
import SkewSlider from './SkewSlider';

interface InputPanelProps {
  direction: Direction;
  setDirection: (d: Direction) => void;
  sizingMode: SizingMode;
  setSizingMode: (m: SizingMode) => void;
  entryMode: EntryMode;
  setEntryMode: (m: EntryMode) => void;
  totalDollars: string;
  setTotalDollars: (v: string) => void;
  maxLoss: string;
  setMaxLoss: (v: string) => void;
  entry: string;
  setEntry: (v: string) => void;
  stopLoss: string;
  setStopLoss: (v: string) => void;
  takeProfit: string;
  setTakeProfit: (v: string) => void;
  priceHigh: string;
  setPriceHigh: (v: string) => void;
  priceLow: string;
  setPriceLow: (v: string) => void;
  numOrders: string;
  setNumOrders: (v: string) => void;
  skew: string;
  setSkew: (v: string) => void;
  lotSize: string;
  setLotSize: (v: string) => void;
  errors: ValidationErrors;
}

export default function InputPanel(props: InputPanelProps) {
  const {
    direction, setDirection,
    sizingMode, setSizingMode,
    entryMode, setEntryMode,
    totalDollars, setTotalDollars,
    maxLoss, setMaxLoss,
    entry, setEntry,
    stopLoss, setStopLoss,
    takeProfit, setTakeProfit,
    priceHigh, setPriceHigh,
    priceLow, setPriceLow,
    numOrders, setNumOrders,
    skew, setSkew,
    lotSize, setLotSize,
    errors,
  } = props;

  return (
    <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-5 space-y-5">
      {/* Direction */}
      <Field label="Direction">
        <PillToggle
          options={[
            { value: 'long', label: 'Long' },
            { value: 'short', label: 'Short' },
          ]}
          value={direction}
          onChange={(v) => setDirection(v as Direction)}
          colors={{
            long: 'bg-emerald-600/90 text-white',
            short: 'bg-red-600/90 text-white',
          }}
        />
      </Field>

      {/* Sizing Mode */}
      <Field label="Sizing Mode">
        <PillToggle
          options={[
            { value: 'fixed_total', label: 'Fixed Total' },
            { value: 'risk_based', label: 'Risk-Based' },
          ]}
          value={sizingMode}
          onChange={(v) => setSizingMode(v as SizingMode)}
          colors={{
            fixed_total: 'bg-amber-600/80 text-white',
            risk_based: 'bg-amber-600/80 text-white',
          }}
        />
      </Field>

      {/* Dollar Input */}
      {sizingMode === 'fixed_total' ? (
        <Field label="Total Size" hint="Total dollar amount to deploy">
          <NumInput value={totalDollars} onChange={setTotalDollars} prefix="$" placeholder="10000" error={errors.totalDollars} />
        </Field>
      ) : (
        <Field label="Max Loss" hint="Maximum acceptable dollar loss if stop is hit">
          <NumInput value={maxLoss} onChange={setMaxLoss} prefix="$" placeholder="500" error={errors.maxLoss} />
        </Field>
      )}

      {/* Entry Mode */}
      <Field label="Entry Type">
        <PillToggle
          options={[
            { value: 'simple', label: 'Simple' },
            { value: 'scaled', label: 'Scaled' },
          ]}
          value={entryMode}
          onChange={(v) => setEntryMode(v as EntryMode)}
          colors={{
            simple: 'bg-zinc-600/80 text-white',
            scaled: 'bg-violet-600/80 text-white',
          }}
        />
      </Field>

      {/* Entry Inputs */}
      {entryMode === 'simple' ? (
        <Field label="Entry Price">
          <NumInput value={entry} onChange={setEntry} placeholder="105.00" error={errors.entry} />
        </Field>
      ) : (
        <div className="space-y-4 p-4 bg-violet-950/20 border border-violet-800/30 rounded-xl">
          <div className="text-xs font-semibold text-violet-400 uppercase tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
            Scaled Order Config
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Range High">
              <NumInput value={priceHigh} onChange={setPriceHigh} placeholder="110.00" error={errors.priceHigh} />
            </Field>
            <Field label="Range Low">
              <NumInput value={priceLow} onChange={setPriceLow} placeholder="100.00" error={errors.priceLow} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="# Orders">
              <NumInput value={numOrders} onChange={setNumOrders} placeholder="10" step="1" min="2" error={errors.numOrders} />
            </Field>
            <Field label="Lot Size" hint="Optional">
              <NumInput value={lotSize} onChange={setLotSize} placeholder="0.001" />
            </Field>
          </div>
          <Field label={`Skew: ${skew}`} hint="1 = even distribution, higher = more weight at favorable prices">
            <SkewSlider value={skew} onChange={setSkew} />
          </Field>
        </div>
      )}

      {/* SL / TP */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Stop Loss">
          <NumInput
            value={stopLoss}
            onChange={setStopLoss}
            placeholder={direction === 'long' ? '95.00' : '115.00'}
            error={errors.stopLoss}
          />
        </Field>
        <Field label="Take Profit">
          <NumInput
            value={takeProfit}
            onChange={setTakeProfit}
            placeholder={direction === 'long' ? '120.00' : '90.00'}
            error={errors.takeProfit}
          />
        </Field>
      </div>
    </div>
  );
}
