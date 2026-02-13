import type { SimpleInputs, SimpleResult, Direction } from '../types';

export function computeSimple(input: SimpleInputs): SimpleResult {
  const { direction, totalDollars, entry, stopLoss, takeProfit } = input;
  const quantity = totalDollars / entry;
  const lossPerUnit = direction === 'long' ? entry - stopLoss : stopLoss - entry;
  const profitPerUnit = direction === 'long' ? takeProfit - entry : entry - takeProfit;
  const expectedLoss = quantity * lossPerUnit;
  const expectedProfit = quantity * profitPerUnit;

  return {
    type: 'simple',
    quantity,
    totalDeployed: totalDollars,
    avgEntry: entry,
    expectedLoss,
    expectedProfit,
    riskReward: expectedLoss > 0 ? expectedProfit / expectedLoss : 0,
  };
}

export function computeRiskBasedTotal(
  direction: Direction,
  maxLoss: number,
  entry: number,
  stopLoss: number,
): number {
  const lossPerUnit = direction === 'long' ? entry - stopLoss : stopLoss - entry;
  if (lossPerUnit <= 0) return 0;
  const quantity = maxLoss / lossPerUnit;
  return quantity * entry;
}
