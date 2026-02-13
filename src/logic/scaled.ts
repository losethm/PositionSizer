import type { ScaledInputs, OrderDetail, ScaledResult, Direction } from '../types';

/**
 * Compute scaled order distribution using geometric quantity skew.
 *
 * Formula (reverse-engineered from Hyperliquid):
 *   r = skew^(1 / (n - 1))
 *   raw_qty_i = r^exponent_i
 *
 * For longs:  exponent increases toward lower prices (more qty at favorable end)
 * For shorts: exponent increases toward higher prices (more qty at favorable end)
 *
 * Dollar amounts are then qty_i * price_i, which means the dollar ratio
 * between largest/smallest is slightly less than the skew value (because
 * larger quantities land on lower prices for longs). This matches
 * Hyperliquid's observed behavior.
 */
export function computeScaledOrders(input: ScaledInputs): OrderDetail[] {
  const { direction, totalDollars, priceHigh, priceLow, numOrders, skew, stopLoss, takeProfit, lotSize } = input;
  const n = numOrders;

  if (n < 1) return [];

  if (n === 1) {
    const price = (priceHigh + priceLow) / 2;
    const qty = totalDollars / price;
    const finalQty = lotSize > 0 ? Math.round(qty / lotSize) * lotSize : qty;
    const dollar = finalQty * price;
    const pnlStop = direction === 'long' ? finalQty * (stopLoss - price) : finalQty * (price - stopLoss);
    const pnlTP = direction === 'long' ? finalQty * (takeProfit - price) : finalQty * (price - takeProfit);
    return [{ index: 0, price, quantity: finalQty, dollarAmount: dollar, pnlIfStop: pnlStop, pnlIfTP: pnlTP }];
  }

  const r = Math.pow(skew, 1 / (n - 1));
  const orders: OrderDetail[] = [];
  let totalRawDollar = 0;

  for (let i = 0; i < n; i++) {
    const price = priceHigh - i * (priceHigh - priceLow) / (n - 1);
    const exponent = direction === 'long' ? i : n - 1 - i;
    const rawQty = Math.pow(r, exponent);
    totalRawDollar += rawQty * price;
    orders.push({ index: i, price, quantity: rawQty, dollarAmount: 0, pnlIfStop: 0, pnlIfTP: 0 });
  }

  const scaleFactor = totalDollars / totalRawDollar;

  for (const order of orders) {
    order.quantity *= scaleFactor;
    if (lotSize > 0) {
      order.quantity = Math.round(order.quantity / lotSize) * lotSize;
    }
    order.dollarAmount = order.quantity * order.price;

    if (direction === 'long') {
      order.pnlIfStop = order.quantity * (stopLoss - order.price);
      order.pnlIfTP = order.quantity * (takeProfit - order.price);
    } else {
      order.pnlIfStop = order.quantity * (order.price - stopLoss);
      order.pnlIfTP = order.quantity * (order.price - takeProfit);
    }
  }

  return orders;
}

/**
 * Given a max loss budget, compute the total dollar amount needed
 * such that if all scaled orders fill and stop is hit, loss = maxLoss.
 */
export function computeScaledRiskBasedTotal(
  direction: Direction,
  maxLoss: number,
  priceHigh: number,
  priceLow: number,
  numOrders: number,
  skew: number,
  stopLoss: number,
): number {
  // Compute distribution shape with a test total
  const testOrders = computeScaledOrders({
    direction,
    totalDollars: 10000,
    priceHigh,
    priceLow,
    numOrders,
    skew,
    stopLoss,
    takeProfit: 0, // irrelevant for this calc
    lotSize: 0,
  });

  const totalQty = testOrders.reduce((s, o) => s + o.quantity, 0);
  const avgEntry = testOrders.reduce((s, o) => s + o.quantity * o.price, 0) / totalQty;
  const lossPerUnit = direction === 'long' ? avgEntry - stopLoss : stopLoss - avgEntry;

  if (lossPerUnit <= 0) return 0;

  const requiredQty = maxLoss / lossPerUnit;
  const scaleFactor = requiredQty / totalQty;

  return testOrders.reduce((s, o) => s + o.quantity * scaleFactor * o.price, 0);
}

/**
 * Build a full ScaledResult summary from computed orders.
 */
export function buildScaledResult(orders: OrderDetail[], targetTotal: number): ScaledResult {
  const totalQty = orders.reduce((s, o) => s + o.quantity, 0);
  const totalDeployed = orders.reduce((s, o) => s + o.dollarAmount, 0);
  const avgEntry = totalQty > 0 ? totalDeployed / totalQty : 0;
  const expectedLoss = Math.abs(orders.reduce((s, o) => s + o.pnlIfStop, 0));
  const expectedProfit = orders.reduce((s, o) => s + o.pnlIfTP, 0);

  return {
    type: 'scaled',
    orders,
    quantity: totalQty,
    totalDeployed,
    targetTotal,
    avgEntry,
    expectedLoss,
    expectedProfit,
    riskReward: expectedLoss > 0 ? expectedProfit / expectedLoss : 0,
  };
}
