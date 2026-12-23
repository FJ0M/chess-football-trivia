import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Gift } from "./Gift";
import "./xmas.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Gift />
  </StrictMode>,
);
