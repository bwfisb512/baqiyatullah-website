// CSV banana. Koi khana = + - @ se shuru ho to Excel usay formula samajh kar chala sakta hai:
// form mein koi bhi kuch likh sakta hai, is liye aage ' laga dete hain.
const formula = /^[\s\u200B-\u200F\uFEFF]*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20]|^[\t\r\n]/;

export function csvCell(value: unknown) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  const s = String(value);
  return `"${(formula.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
}

// Shuru mein BOM: iske baghair Excel mein Urdu kharab dikhti hai
export function toCsv(columns: [key: string, title: string][], rows: Record<string, unknown>[]) {
  const lines = [columns.map(([, title]) => csvCell(title)), ...rows.map((r) => columns.map(([key]) => csvCell(r[key])))];
  return "\uFEFF" + lines.map((l) => l.join(",")).join("\r\n");
}
