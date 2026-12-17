import Conclusions from "@/components/Conclusions";
import NextStep from "@/components/NextStep";
import TopBar from "@/components/TopBar";

const Insights = () => (
  <div className="sources insights">
    <TopBar />
    <main className="sources-main insights-main">
      <Conclusions cityId="ashdod" />
      <NextStep to="/works" label="יצירות: כתבה, מאמר, מסה ויצירה" />
    </main>
  </div>
);

export default Insights;
