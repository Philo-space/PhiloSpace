import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeBYOK } from "./lib/byok";

// Immediately wipe any API key that may have been stored in localStorage
// by a previous version of the app. This runs synchronously before the
// React tree mounts, so no component sees a stale key.
localStorage.removeItem('philoSpace_byokSettings');

// Run async migration (prefs format upgrade etc.) then mount the app.
initializeBYOK().finally(() => {
    createRoot(document.getElementById("root")!).render(<App />);
});
