import { Link } from "react-router-dom";
import TopBar from "@/components/TopBar";

const NotFound = () => (
  <div className="open">
    <TopBar />
    <main className="notfound">
      <h1>הדף הזה מחוץ לדונט</h1>
      <p>הכתובת לא קיימת באפליקציה.</p>
      <Link to="/open" className="btn btn-strong">
        חזרה לפתיחה
      </Link>
    </main>
  </div>
);

export default NotFound;
