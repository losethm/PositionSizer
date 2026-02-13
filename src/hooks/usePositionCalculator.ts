import { useMemo } from 'react';
import type { Direction, SizingMode, EntryMode, CalculationResult, ValidationErrors } from '../types';
import { computeSimple, computeRiskBasedTotal } from '../logic/simple';
import { computeScaledOrders, computeScaledRiskBasedTotal, buildScaledResult } from '../logic/scaled';
import { validate, isFormComplete } from '../logic/validation';

interface HookInputs {
  direction: Direction;
  sizingMode: SizingMode;
  entryMode: EntryMode;
  totalDollars: string;
  maxLoss: string;
  entry: string;
  stopLoss: string;
  takeProfit: string;
  priceHigh: string;
  priceLow: string;
  numOrders: string;
  skew: string;
  lotSize: string;
}

interface HookResult {
  errors: ValidationErrors;
  isValid: boolean;
  results: CalculationResult | null;
}

export function usePositionCalculator(inputs: HookInputs): HookResult {
  const errors = useMemo(
    () => validate(inputs),
    [
      inputs.direction,
      inputs.sizingMode,
      inputs.entryMode,
      inputs.totalDollars,
      inputs.maxLoss,
      inputs.entry,
      inputs.stopLoss,
      inputs.takeProfit,
      inputs.priceHigh,
      inputs.priceLow,
      inputs.numOrders,
      inputs.skew,
    ],
  );

  const formComplete = isFormComplete(
    inputs.entryMode,
    inputs.entry,
    inputs.priceHigh,
    inputs.priceLow,
    inputs.stopLoss,
    inputs.takeProfit,
  );

  const isValid = Object.keys(errors).length === 0 && formComplete;

  const results = useMemo<CalculationResult | null>(() => {
    if (!isValid) return null;

    const { direction, sizingMode, entryMode } = inputs;
    const sl = parseFloat(inputs.stopLoss);
    const tp = parseFloat(inputs.takeProfit);

    if (entryMode === 'simple') {
      const ent = parseFloat(inputs.entry);
      let td: number;
      if (sizingMode === 'fixed_total') {
        td = parseFloat(inputs.totalDollars);
      } else {
        td = computeRiskBasedTotal(direction, parseFloat(inputs.maxLoss), ent, sl);
      }
      if (td <= 0) return null;
      return computeSimple({ direction, totalDollars: td, entry: ent, stopLoss: sl, takeProfit: tp });
    } else {
      const ph = parseFloat(inputs.priceHigh);
      const pl = parseFloat(inputs.priceLow);
      const n = parseInt(inputs.numOrders);
      const sk = parseFloat(inputs.skew);
      const ls = parseFloat(inputs.lotSize) || 0;

      let td: number;
      if (sizingMode === 'fixed_total') {
        td = parseFloat(inputs.totalDollars);
      } else {
        td = computeScaledRiskBasedTotal(direction, parseFloat(inputs.maxLoss), ph, pl, n, sk, sl);
      }
      if (td <= 0) return null;

      const orders = computeScaledOrders({
        direction,
        totalDollars: td,
        priceHigh: ph,
        priceLow: pl,
        numOrders: n,
        skew: sk,
        stopLoss: sl,
        takeProfit: tp,
        lotSize: ls,
      });

      return buildScaledResult(orders, td);
    }
  }, [isValid, inputs.direction, inputs.sizingMode, inputs.entryMode, inputs.totalDollars, inputs.maxLoss, inputs.entry, inputs.stopLoss, inputs.takeProfit, inputs.priceHigh, inputs.priceLow, inputs.numOrders, inputs.skew, inputs.lotSize]);

  return { errors, isValid, results };
}
