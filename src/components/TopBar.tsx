import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import Icon from "@/components/Icon";
import { pageColors } from "@/data/topics";

const tabs = [
  { to: "/open", id: "open", label: "פתיחה" },
  { to: "/tool", id: "board", label: "הלוח" },
  { to: "/insights", id: "insights", label: "מסקנות" },
  { to: "/works", id: "works", label: "יצירות" },
  { to: "/sources", id: "sources", label: "מקורות" },
];

const TopBar = ({ children }: { children?: ReactNode }) => (
  <header className="topbar no-print">
    <div className="topbar-side">
      <Link to="/" className="brand" title="לכריכה">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="none" stroke="var(--accent)" strokeWidth="5" />
          <circle cx="12" cy="12" r="10.5" fill="none" stroke="var(--ink)" strokeWidth="1" />
        </svg>
        <span>כלכלת הדונט העירונית</span>
      </Link>
      <nav>
        {tabs.map((t) => (
          <NavLink key={t.id} to={t.to} style={{ ["--page" as string]: pageColors[t.id] }}>
            <Icon name={t.id} size={18} />
            <span>{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
    <div className="topbar-side">
      {children}
      <a className="dl-all" href="kalkalat-donut-ashdod.pdf" download title="כל התוצרים של אשדוד בקובץ אחד להדפסה">
        <Icon name="download" size={16} />
        <span>הורדה להדפסה</span>
      </a>
      <ai-menu />
    </div>
  </header>
);

export default TopBar;
