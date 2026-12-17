import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";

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
        <NavLink to="/open">פתיחה</NavLink>
        <NavLink to="/tool">הלוח</NavLink>
        <NavLink to="/works">יצירות</NavLink>
        <NavLink to="/sources">מקורות</NavLink>
      </nav>
    </div>
    <div className="topbar-side">
      {children}
      <ai-menu />
    </div>
  </header>
);

export default TopBar;
