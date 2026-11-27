export function deduplicate(rows, keyField) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const seen = new Set();
  const clean = [];
  let dupes = 0;
  for (const r of safeRows) {
    const id = r?.[keyField];
    if (!id) {
      clean.push(r);
      continue;
    }
    if (seen.has(id)) {
      dupes++;
      continue;
    }
    seen.add(id);
    clean.push(r);
  }
  return { clean, dupes };
}
