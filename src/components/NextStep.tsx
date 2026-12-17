import { Link } from "react-router-dom";
import Icon from "@/components/Icon";

/** קו הניווט המנחה: הצעד הבא במסע, תמיד בבורדו */
const NextStep = ({ to, label }: { to: string; label: string }) => (
  <Link to={to} className="next-step no-print">
    <span>הצעד הבא</span>
    <b>{label}</b>
    <Icon name="next" size={18} />
  </Link>
);

export default NextStep;
