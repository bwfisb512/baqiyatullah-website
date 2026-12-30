// Rangon ke tayyar set. Asal rang "app/globals.css" mein hain: [data-theme="..."].
// Naya set banayein to safed aur halke background par likhai ka contrast 4.5 se upar rakhein.
export const themes = [
  { id: "teal", name: "Teal (original)", colors: ["#0b4f5c", "#0e7c86", "#bfe0dd"] },
  { id: "green", name: "Green", colors: ["#14532d", "#1f7a45", "#c3e3cf"] },
  { id: "blue", name: "Blue", colors: ["#173b6c", "#2563ad", "#c5d8ef"] },
  { id: "plum", name: "Plum", colors: ["#4a2459", "#7d4394", "#dfcbe7"] },
] as const;

export type ThemeId = (typeof themes)[number]["id"];
export const themeIds: readonly ThemeId[] = themes.map((t) => t.id);
