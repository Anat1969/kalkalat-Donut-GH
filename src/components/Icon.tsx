import { icons } from "@/data/topics";

/** אייקון קו מינימליסטי. הצבע בא מהטקסט שסביבו */
const Icon = ({ name, size = 16 }: { name: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="icon">
    <path d={icons[name] ?? ""} />
  </svg>
);

export default Icon;
