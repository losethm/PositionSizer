import { useState } from 'react';
import type { Direction, SizingMode, EntryMode } from './types';
import { usePositionCalculator } from './hooks/usePositionCalculator';
import Header from './components/Header';
import InputPanel from './components/InputPanel/InputPanel';
import ResultsPanel from './components/ResultsPanel/ResultsPanel';

export default function App() {
  const [direction, setDirection] = useState<Direction>('long');
  const [sizingMode, setSizingMode] = useState<SizingMode>('fixed_total');
  const [entryMode, setEntryMode] = useState<EntryMode>('simple');

  const [totalDollars, setTotalDollars] = useState('10000');
  const [maxLoss, setMaxLoss] = useState('500');
  const [entry, setEntry] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');

  const [priceHigh, setPriceHigh] = useState('');
  const [priceLow, setPriceLow] = useState('');
  const [numOrders, setNumOrders] = useState('10');
  const [skew, setSkew] = useState('1');
  const [lotSize, setLotSize] = useState('');

  const { errors, isValid, results } = usePositionCalculator({
    direction,
    sizingMode,
    entryMode,
    totalDollars,
    maxLoss,
    entry,
    stopLoss,
    takeProfit,
    priceHigh,
    priceLow,
    numOrders,
    skew,
    lotSize,
  });

  return (
    <div className="min-h-screen">
      <Header />

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Input Panel */}
          <div className="lg:col-span-5">
            <InputPanel
              direction={direction}
              setDirection={setDirection}
              sizingMode={sizingMode}
              setSizingMode={setSizingMode}
              entryMode={entryMode}
              setEntryMode={setEntryMode}
              totalDollars={totalDollars}
              setTotalDollars={setTotalDollars}
              maxLoss={maxLoss}
              setMaxLoss={setMaxLoss}
              entry={entry}
              setEntry={setEntry}
              stopLoss={stopLoss}
              setStopLoss={setStopLoss}
              takeProfit={takeProfit}
              setTakeProfit={setTakeProfit}
              priceHigh={priceHigh}
              setPriceHigh={setPriceHigh}
              priceLow={priceLow}
              setPriceLow={setPriceLow}
              numOrders={numOrders}
              setNumOrders={setNumOrders}
              skew={skew}
              setSkew={setSkew}
              lotSize={lotSize}
              setLotSize={setLotSize}
              errors={errors}
            />
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-7">
            <ResultsPanel
              isValid={isValid}
              results={results}
              errors={errors}
              stopLoss={stopLoss}
              takeProfit={takeProfit}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-zinc-800/50 mt-8">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between text-xs text-zinc-600">
          <span>Position Sizer - Not financial advice</span>
          <span>Skew: geometric qty distribution (Hyperliquid-style)</span>
        </div>
      </div>
    </div>
  );
}
