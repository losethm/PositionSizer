import { describe, it, expect } from 'vitest';
import { computeScaledOrders, computeScaledRiskBasedTotal } from '../scaled';

describe('computeScaledOrders', () => {
  it('even distribution when skew=1', () => {
    const orders = computeScaledOrders({
      direction: 'long',
      totalDollars: 10000,
      priceHigh: 110,
      priceLow: 100,
      numOrders: 10,
      skew: 1,
      stopLoss: 95,
      takeProfit: 120,
      lotSize: 0,
    });

    expect(orders).toHaveLength(10);

    // All dollar amounts should be approximately equal (~$1000 each)
    const dollars = orders.map((o) => o.dollarAmount);
    const avg = dollars.reduce((a, b) => a + b, 0) / dollars.length;
    for (const d of dollars) {
      expect(d).toBeCloseTo(avg, 0);
    }

    // Total should be $10,000
    const total = dollars.reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(10000, 0);
  });

  it('skew=4 matches Hyperliquid-style distribution', () => {
    const orders = computeScaledOrders({
      direction: 'long',
      totalDollars: 10000,
      priceHigh: 110,
      priceLow: 100,
      numOrders: 10,
      skew: 4,
      stopLoss: 95,
      takeProfit: 120,
      lotSize: 0,
    });

    expect(orders).toHaveLength(10);

    // First order (at 110, least favorable) should be smallest
    // Last order (at 100, most favorable) should be largest
    expect(orders[0].price).toBeCloseTo(110, 2);
    expect(orders[9].price).toBeCloseTo(100, 2);
    expect(orders[9].dollarAmount).toBeGreaterThan(orders[0].dollarAmount);

    // Dollar ratio should be approximately 3.636 (not 4.0)
    // because qty skew * price interaction
    const ratio = orders[9].dollarAmount / orders[0].dollarAmount;
    expect(ratio).toBeCloseTo(3.636, 1);

    // Total should be $10,000
    const total = orders.reduce((s, o) => s + o.dollarAmount, 0);
    expect(total).toBeCloseTo(10000, 0);

    // Quantity ratio should be exactly skew (4.0)
    const qtyRatio = orders[9].quantity / orders[0].quantity;
    expect(qtyRatio).toBeCloseTo(4.0, 2);
  });

  it('short direction inverts the skew', () => {
    const orders = computeScaledOrders({
      direction: 'short',
      totalDollars: 10000,
      priceHigh: 110,
      priceLow: 100,
      numOrders: 10,
      skew: 4,
      stopLoss: 115,
      takeProfit: 90,
      lotSize: 0,
    });

    // For shorts, highest price (110) is most favorable -> largest order
    expect(orders[0].dollarAmount).toBeGreaterThan(orders[9].dollarAmount);

    // Quantity ratio: order at 110 / order at 100 = skew
    const qtyRatio = orders[0].quantity / orders[9].quantity;
    expect(qtyRatio).toBeCloseTo(4.0, 2);
  });

  it('single order gets full amount', () => {
    const orders = computeScaledOrders({
      direction: 'long',
      totalDollars: 5000,
      priceHigh: 110,
      priceLow: 100,
      numOrders: 1,
      skew: 4,
      stopLoss: 95,
      takeProfit: 120,
      lotSize: 0,
    });

    expect(orders).toHaveLength(1);
    expect(orders[0].dollarAmount).toBeCloseTo(5000, 0);
  });

  it('lot size rounding works', () => {
    const orders = computeScaledOrders({
      direction: 'long',
      totalDollars: 10000,
      priceHigh: 110,
      priceLow: 100,
      numOrders: 5,
      skew: 2,
      stopLoss: 95,
      takeProfit: 120,
      lotSize: 1, // very coarse rounding
    });

    // All quantities should be integers
    for (const o of orders) {
      expect(o.quantity).toBeCloseTo(Math.round(o.quantity), 6);
    }

    // Total will not be exactly $10,000 due to rounding, but should be close
    const total = orders.reduce((s, o) => s + o.dollarAmount, 0);
    expect(Math.abs(total - 10000)).toBeLessThan(500); // within $500
  });

  it('P&L calculations are correct for longs', () => {
    const orders = computeScaledOrders({
      direction: 'long',
      totalDollars: 10000,
      priceHigh: 110,
      priceLow: 100,
      numOrders: 5,
      skew: 1,
      stopLoss: 95,
      takeProfit: 120,
      lotSize: 0,
    });

    for (const o of orders) {
      // Stop loss P&L should be negative (price drops below entry)
      expect(o.pnlIfStop).toBeLessThan(0);
      // Take profit P&L should be positive
      expect(o.pnlIfTP).toBeGreaterThan(0);
      // Verify formula: qty * (stop - price) for longs
      expect(o.pnlIfStop).toBeCloseTo(o.quantity * (95 - o.price), 4);
      expect(o.pnlIfTP).toBeCloseTo(o.quantity * (120 - o.price), 4);
    }
  });

  it('two orders with skew=2', () => {
    const orders = computeScaledOrders({
      direction: 'long',
      totalDollars: 10000,
      priceHigh: 110,
      priceLow: 100,
      numOrders: 2,
      skew: 2,
      stopLoss: 95,
      takeProfit: 120,
      lotSize: 0,
    });

    expect(orders).toHaveLength(2);
    // Quantity ratio = skew = 2
    const qtyRatio = orders[1].quantity / orders[0].quantity;
    expect(qtyRatio).toBeCloseTo(2.0, 4);
  });
});

describe('computeScaledRiskBasedTotal', () => {
  it('computes total such that max loss matches target', () => {
    const maxLoss = 500;
    const total = computeScaledRiskBasedTotal('long', maxLoss, 110, 100, 10, 1, 95);

    // Verify by computing orders with this total and checking loss
    const orders = computeScaledOrders({
      direction: 'long',
      totalDollars: total,
      priceHigh: 110,
      priceLow: 100,
      numOrders: 10,
      skew: 1,
      stopLoss: 95,
      takeProfit: 120,
      lotSize: 0,
    });

    const actualLoss = Math.abs(orders.reduce((s, o) => s + o.pnlIfStop, 0));
    expect(actualLoss).toBeCloseTo(maxLoss, 0);
  });

  it('returns 0 if stop loss is above entry for longs', () => {
    const total = computeScaledRiskBasedTotal('long', 500, 110, 100, 10, 1, 115);
    expect(total).toBe(0);
  });
});
