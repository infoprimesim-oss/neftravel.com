export const C = {
  ink: "#0B1220", ink2: "#141D31", ivory: "#FAF7F2", sand: "#EFE7DA", gold: "#C8A45D", gold2: "#E5CF9B", sea: "#1F6F78", mute: "#667085", white: "#FFFFFF", live: "#10B981",
};
export const GLYPH: Record<string, string> = {
  flights: "✈", stays: "⌂", transfers: "⇄", esim: "◉", "car-rental": "⚿", attractions: "★", insurance: "⛨", tours: "⚑", lounge: "☕", "fast-track": "⚡", bus: "▭",
};
export const money = (v: number | null) => (v == null ? "—" : `$${v < 20 ? Number(v).toFixed(2) : Math.round(Number(v))}`);
