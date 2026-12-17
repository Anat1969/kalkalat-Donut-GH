import { HashRouter, Route, Routes } from "react-router-dom";
import Cover from "./pages/Cover";
import NotFound from "./pages/NotFound";
import Open from "./pages/Open";
import Tool from "./pages/Tool";

const App = () => (
  <HashRouter>
    <Routes>
      <Route path="/" element={<Cover />} />
      <Route path="/open" element={<Open />} />
      <Route path="/tool" element={<Tool />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </HashRouter>
);

export default App;
