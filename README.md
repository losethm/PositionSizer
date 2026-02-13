# Position Sizer

A trading position sizer web app with support for simple entries and scaled orders with Hyperliquid-style geometric quantity skew.

## Features

- **Two sizing modes**: Fixed total dollar amount or risk-based (max loss budget)
- **Simple entry**: Single price entry with SL/TP
- **Scaled orders**: Multiple limit orders across a price range with configurable skew
- **Hyperliquid-compatible skew formula**: Geometric quantity distribution where `r = skew^(1/(n-1))`
- **Per-order breakdown**: Table and visual bar chart showing dollar allocation
- **Live validation**: Inline error checking for all inputs

## Quick Start

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) -> "Add New Project"
3. Import your GitHub repo
4. Vercel auto-detects Vite - just click "Deploy"
5. Done. No environment variables or config needed.

## Run Tests

```bash
npm test
```

## Skew Formula

The scaled order skew uses a geometric distribution on **quantity** (not dollar amounts):

```
r = skew^(1 / (n - 1))
quantity_i = r^i * scale_factor
dollar_i = quantity_i * price_i
```

For longs, larger quantities are placed at lower (more favorable) prices. This means the dollar ratio between the largest and smallest order is slightly less than the skew value - matching Hyperliquid's observed behavior.

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Vitest for unit tests
