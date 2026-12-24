import { createRoot } from "react-dom/client";
import "./styles/globals.css";
import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <App />
  </ThemeProvider>
);

import { initFx } from "./fx/fx.js";
requestAnimationFrame(initFx);
import "./styles/glass.css";
