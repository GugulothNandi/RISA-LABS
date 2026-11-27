export function toEndOfDayIST(dateStr) {
  if (!dateStr) return Infinity;
  if (dateStr instanceof Date) {
    const iso = dateStr.toISOString().slice(0, 10);
    return new Date(`${iso}T23:59:59+05:30`).getTime();
  }
  const clean = String(dateStr).slice(0, 10);
  return new Date(`${clean}T23:59:59+05:30`).getTime();
}

export function parseTs(val) {
  if (!val) return 0;
  if (val instanceof Date) return val.getTime();
  return new Date(val).getTime();
}
