export function fmt(value: number | undefined | null, decimals = 2): string {
  if (value === undefined || value === null || isNaN(value)) return '-';
  return value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function fmtUSD(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) return '-';
  const prefix = value < 0 ? '-$' : '$';
  return (
    prefix +
    Math.abs(value).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
