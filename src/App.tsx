import { HashRouter, Route, Routes } from "react-router-dom";
import Cover from "./pages/Cover";
import Insights from "./pages/Insights";
import NotFound from "./pages/NotFound";
import Open from "./pages/Open";
import Print from "./pages/Print";
import Sources from "./pages/Sources";
import Tool from "./pages/Tool";
import Works from "./pages/Works";

const App = () => (
  <HashRouter>
    <Routes>
      <Route path="/" element={<Cover />} />
      <Route path="/open" element={<Open />} />
      <Route path="/tool" element={<Tool />} />
      <Route path="/works" element={<Works />} />
      <Route path="/insights" element={<Insights />} />
      <Route path="/print" element={<Print />} />
      <Route path="/sources" element={<Sources />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </HashRouter>
);

export default App;
