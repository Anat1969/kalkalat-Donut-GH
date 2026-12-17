/** משפחות נושאים: צבע לפי משמעות, ואייקון קו מינימליסטי לכל ממד ולכל דף */
export interface Topic {
  id: string;
  nameHe: string;
  color: string;
  dims: string[];
}

export const topics: Topic[] = [
  { id: "needs", nameHe: "צרכי יסוד", color: "#a9650a", dims: ["food", "water", "housing", "energy"] },
  { id: "people", nameHe: "אדם והזדמנות", color: "#2c5f9e", dims: ["health", "education", "income"] },
  { id: "voice", nameHe: "קול וצדק", color: "#6a4a9c", dims: ["peace", "political_voice", "social_equity", "gender_equality", "networks"] },
  { id: "air", nameHe: "אוויר ואקלים", color: "#0f7480", dims: ["climate", "air", "ozone"] },
  { id: "earth", nameHe: "קרקע, מים וחיים", color: "#6f6a24", dims: ["land", "biodiversity", "nitrogen", "freshwater", "ocean"] },
  { id: "chem", nameHe: "כימיקלים", color: "#5a6470", dims: ["chemical"] },
];

export const topicOf = (dim: string): Topic => topics.find((t) => t.dims.includes(dim)) ?? topics[0];

const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** נתיבי SVG בתיבה 24 על 24, קו בלבד */
export const icons: Record<string, string> = {
  food: "M12 21c-4 0-6-3-6-6 0-3 2-5 6-5s6 2 6 5c0 3-2 6-6 6zM12 10c0-3 1-5 3-6",
  water: "M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z",
  health: `${circ(12, 12, 9)}M12 8v8M8 12h8`,
  education: "M4 6c3-1 6-1 8 1 2-2 5-2 8-1v12c-3-1-6-1-8 1-2-2-5-2-8-1zM12 7v12",
  income: `${circ(12, 12, 9)}M8 10h8M8 14h8`,
  peace: "M12 4v16M6 20h12M5 8h14M5 8l-2.5 6a2.5 2 0 0 0 5 0zM19 8l-2.5 6a2.5 2 0 0 0 5 0z",
  political_voice: "M5 5h14v10h-8l-4 4v-4H5z",
  social_equity: "M6 9h12M6 15h12",
  gender_equality: `${circ(12, 9, 4)}M12 13v8M9 18h6`,
  housing: "M4 11l8-7 8 7M6 10v10h12V10",
  networks: `${circ(6, 12, 2)}${circ(18, 6, 2)}${circ(18, 18, 2)}M8 11l8-4M8 13l8 4`,
  energy: "M13 3L6 13h5l-1 8 7-10h-5z",
  climate: "M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z",
  ocean: "M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0",
  chemical: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3",
  nitrogen: "M12 3l7 4v10l-7 4-7-4V7z",
  freshwater: "M12 4c2.5 3 5 5.5 5 9a5 5 0 0 1-10 0c0-3.5 2.5-6 5-9zM9.5 14a2.5 2.5 0 0 0 2.5 2.5",
  land: "M12 4l9 5-9 5-9-5zM3 14l9 5 9-5",
  biodiversity: "M5 19C5 10 10 5 19 5c0 9-5 14-14 14zM5 19l8-8",
  air: "M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3",
  ozone: "M4 14a8 8 0 0 1 16 0M7 14a5 5 0 0 1 10 0M4 19h16",
  // דפים
  open: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" + circ(12, 12, 3),
  board: `${circ(12, 12, 9)}${circ(12, 12, 4)}`,
  insights: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z",
  works: "M5 4h10l4 4v12H5zM15 4v4h4M8 13h8M8 17h5",
  sources: "M4 6c0-1.5 3.6-3 8-3s8 1.5 8 3-3.6 3-8 3-8-1.5-8-3zM4 6v6c0 1.5 3.6 3 8 3s8-1.5 8-3V6M4 12v6c0 1.5 3.6 3 8 3s8-1.5 8-3v-6",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  next: "M20 12H5M11 6l-6 6 6 6",
};

/** צבע לכל דף: בסרגל העליון, בקו הכרטיסייה הנבחרת ובתווית הדף */
export const pageColors: Record<string, string> = {
  open: "#6a4a9c",
  board: "#2b7254",
  insights: "#2c5f9e",
  works: "#a9650a",
  sources: "#5a6470",
};
