import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeBYOK } from "./lib/byok";

// If this is a new session (e.g. fresh tab or app launch),
// we want to ensure all "website history", dialogues, and progress
// from previous sessions start entirely afresh.
if (!sessionStorage.getItem('philoSpace_session_initialized')) {
    // Clear dialogue history
    localStorage.removeItem('philoSpace_dialogues');
    localStorage.removeItem('philoSpace_continuePhilosopherId');
    localStorage.removeItem('philoSpace_continueMessages');

    // Clear dot exercise progress
    localStorage.removeItem('philoSpace_addingDots');
    localStorage.removeItem('philoSpace_analyzingDots');
    localStorage.removeItem('philoSpace_disagreeingAll');

    // Clear journals/notes
    localStorage.removeItem('philoSpace_notes');

    // Clear navigation history
    sessionStorage.removeItem('philo_navigation_history');

    // Mark session as initialized so normal page refreshes don't wipe active history
    sessionStorage.setItem('philoSpace_session_initialized', 'true');
}

// Immediately wipe any API key that may have been stored in localStorage
// by a previous version of the app. This runs synchronously before the
// React tree mounts, so no component sees a stale key.
localStorage.removeItem('philoSpace_byokSettings');

// Run async migration (prefs format upgrade etc.) then mount the app.
initializeBYOK().finally(() => {
    createRoot(document.getElementById("root")!).render(<App />);
});
