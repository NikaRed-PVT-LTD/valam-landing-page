import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";

const root = document.getElementById("root")!;
const tree = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
// The dev server ships only the <!--app-html--> placeholder comment; hydrate only real prerendered markup.
if (root.firstElementChild) hydrateRoot(root, tree);
else createRoot(root).render(tree);
