import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@/presentation/styles/globals.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/presentation/app";

const root = document.getElementById("root");

if (!root) throw new Error("Root element not found");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
