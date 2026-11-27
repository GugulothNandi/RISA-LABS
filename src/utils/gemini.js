export function isValidGeminiKey(key) {
  const k = (key || "").trim();
  return k.startsWith("AIza") || k.startsWith("AQ.");
}
