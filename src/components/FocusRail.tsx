/** מסילת מיקוד: "הכול" ו"כל אזור לבד". המצב נשמר בכתובת, והמידע לא נמחק, רק לא מוצג כרגע */
export interface RailOption {
  id: string;
  label: string;
}

const FocusRail = ({ options, value, onChange, label }: { options: RailOption[]; value: string; onChange: (id: string) => void; label: string }) => (
  <nav className="cities rail no-print" aria-label={label}>
    {options.map((o) => (
      <button key={o.id} type="button" className={o.id === value ? "is-on" : undefined} onClick={() => onChange(o.id)}>
        {o.label}
      </button>
    ))}
  </nav>
);

export default FocusRail;
