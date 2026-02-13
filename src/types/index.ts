export type Direction = 'long' | 'short';
export type SizingMode = 'fixed_total' | 'risk_based';
export type EntryMode = 'simple' | 'scaled';

export interface SimpleInputs {
  direction: Direction;
  totalDollars: number;
  entry: number;
  stopLoss: number;
  takeProfit: number;
}

export interface ScaledInputs {
  direction: Direction;
  totalDollars: number;
  priceHigh: number;
  priceLow: number;
  numOrders: number;
  skew: number;
  stopLoss: number;
  takeProfit: number;
  lotSize: number;
}

export interface OrderDetail {
  index: number;
  price: number;
  quantity: number;
  dollarAmount: number;
  pnlIfStop: number;
  pnlIfTP: number;
}

export interface SimpleResult {
  type: 'simple';
  quantity: number;
  totalDeployed: number;
  avgEntry: number;
  expectedLoss: number;
  expectedProfit: number;
  riskReward: number;
}

export interface ScaledResult {
  type: 'scaled';
  orders: OrderDetail[];
  quantity: number;
  totalDeployed: number;
  targetTotal: number;
  avgEntry: number;
  expectedLoss: number;
  expectedProfit: number;
  riskReward: number;
}

export type CalculationResult = SimpleResult | ScaledResult;

export interface ValidationErrors {
  [key: string]: string;
}
