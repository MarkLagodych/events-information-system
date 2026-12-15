import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { AppProviders } from "./app/providers/AppProviders";
import { App } from "./app/App";
import "./app/styles/index.css";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <AppProviders>
            <App />
        </AppProviders>
    </StrictMode>,
);
