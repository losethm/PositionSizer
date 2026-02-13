import type { Direction, EntryMode, SizingMode, ValidationErrors } from '../types';

interface ValidationInput {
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
}

export function validate(input: ValidationInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const { direction, sizingMode, entryMode } = input;

  const sl = parseFloat(input.stopLoss);
  const tp = parseFloat(input.takeProfit);

  // Sizing
  if (sizingMode === 'fixed_total') {
    const td = parseFloat(input.totalDollars);
    if (isNaN(td) || td <= 0) errors.totalDollars = 'Must be > 0';
  } else {
    const ml = parseFloat(input.maxLoss);
    if (isNaN(ml) || ml <= 0) errors.maxLoss = 'Must be > 0';
  }

  // Entry-specific
  if (entryMode === 'simple') {
    const ent = parseFloat(input.entry);
    if (isNaN(ent) || ent <= 0) {
      errors.entry = 'Must be > 0';
    } else {
      if (!isNaN(sl)) {
        if (direction === 'long' && sl >= ent) errors.stopLoss = 'Must be below entry for longs';
        if (direction === 'short' && sl <= ent) errors.stopLoss = 'Must be above entry for shorts';
      }
      if (!isNaN(tp)) {
        if (direction === 'long' && tp <= ent) errors.takeProfit = 'Must be above entry for longs';
        if (direction === 'short' && tp >= ent) errors.takeProfit = 'Must be below entry for shorts';
      }
    }
  } else {
    const ph = parseFloat(input.priceHigh);
    const pl = parseFloat(input.priceLow);
    if (isNaN(ph) || ph <= 0) errors.priceHigh = 'Must be > 0';
    if (isNaN(pl) || pl <= 0) errors.priceLow = 'Must be > 0';
    if (!isNaN(ph) && !isNaN(pl) && ph <= pl) errors.priceLow = 'Must be less than Range High';

    const n = parseInt(input.numOrders);
    if (isNaN(n) || n < 2 || n > 100) errors.numOrders = '2-100';

    const sk = parseFloat(input.skew);
    if (isNaN(sk) || sk < 1) errors.skew = 'Must be >= 1';

    // SL/TP relative to range
    if (!isNaN(sl) && !isNaN(pl)) {
      if (direction === 'long' && sl >= pl) errors.stopLoss = 'Should be below range low for longs';
    }
    if (!isNaN(sl) && !isNaN(ph)) {
      if (direction === 'short' && sl <= ph) errors.stopLoss = 'Should be above range high for shorts';
    }
    if (!isNaN(tp) && !isNaN(ph)) {
      if (direction === 'long' && tp <= ph) errors.takeProfit = 'Should be above range high for longs';
    }
    if (!isNaN(tp) && !isNaN(pl)) {
      if (direction === 'short' && tp >= pl) errors.takeProfit = 'Should be below range low for shorts';
    }
  }

  // SL / TP required
  if (isNaN(sl) || sl <= 0) errors.stopLoss = errors.stopLoss || 'Must be > 0';
  if (isNaN(tp) || tp <= 0) errors.takeProfit = errors.takeProfit || 'Must be > 0';

  return errors;
}

export function isFormComplete(
  entryMode: EntryMode,
  entry: string,
  priceHigh: string,
  priceLow: string,
  stopLoss: string,
  takeProfit: string,
): boolean {
  const hasSLTP = stopLoss !== '' && takeProfit !== '';
  if (entryMode === 'simple') return entry !== '' && hasSLTP;
  return priceHigh !== '' && priceLow !== '' && hasSLTP;
}
