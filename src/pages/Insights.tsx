import { useSearchParams } from "react-router-dom";
import Conclusions from "@/components/Conclusions";
import NextStep from "@/components/NextStep";
import TopBar from "@/components/TopBar";

const IDS = ["pros", "cons", "efficiency", "actions"];

const Insights = () => {
  const [params, setParams] = useSearchParams();
  const raw = params.get("s") ?? "all";
  const focus = IDS.includes(raw) ? raw : "all";
  return (
    <div className="sources insights">
      <TopBar />
      <main className="sources-main insights-main">
        <Conclusions cityId="ashdod" focus={focus} onFocus={(id) => setParams(id === "all" ? {} : { s: id }, { replace: true })} />
        <NextStep to="/works" label="יצירות: כתבה, מאמר, מסה ויצירה" />
      </main>
    </div>
  );
};

export default Insights;
