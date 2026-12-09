import { useEffect, useState, createContext } from "react";
import Login from "./pages/login";
import SuperAdmin from "./pages/superadmin";
import Admin from "./pages/admin";
import Medecin from "./pages/medecins";
import Infirmier from "./pages/infirmier";
import { clearAuthToken, clearStoredUser, getStoredUser, setAuthToken, setStoredUser } from "./services/api";
import LoadingOverlay from "./components/LoadingOverlay";
import ThemeContext from "./context/ThemeContext";

// Contexte partagé avec les composants qui ont besoin du compte authentifié.
export const AuthCtx = createContext(null);
// Durée minimale de l'écran d'attente de déconnexion.
const TRANSITION_DELAY_MS = 4000;

export default function App() {
  // Restaure la session enregistrée et suit l'état de déconnexion.
  const [auth, setAuth] = useState(() => getStoredUser());
  const [loggingOut, setLoggingOut] = useState(false);
  // Restaure le thème choisi précédemment, clair par défaut.
  const [theme, setTheme] = useState(() => localStorage.getItem("ms_theme") === "dark" ? "dark" : "light");

  // Applique le thème au document et mémorise le choix dans le navigateur.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ms_theme", theme);
  }, [theme]);

  // Enregistre le compte et son jeton après une connexion réussie.
  const handleLogin = (user, token = null) => {
    if (token) setAuthToken(token);
    setStoredUser(user);
    setAuth(user);
  };

  // Affiche une transition, supprime la session locale puis revient à la connexion.
  const handleLogout = async () => {
    setLoggingOut(true);
    await new Promise(resolve => window.setTimeout(resolve, TRANSITION_DELAY_MS));
    clearAuthToken();
    clearStoredUser();
    setAuth(null);
    setLoggingOut(false);
  };

  // Les pages authentifiées reçoivent le compte courant et l'action de déconnexion.
  const props = auth ? { user: auth, onLogout: handleLogout } : null;

  // Fournit le thème global et rend soit la page de connexion,
  // soit l'espace associé au rôle de l'utilisateur.
  return (
    <ThemeContext.Provider value={{
      theme,
      toggleTheme: () => setTheme(current => current === "dark" ? "light" : "dark"),
    }}>
      {auth
        ? <AuthCtx.Provider value={{ user: auth, logout: handleLogout }}>
            {/* Chaque rôle ouvre son interface dédiée. */}
            {auth.role === "super_admin" && <SuperAdmin {...props} />}
            {auth.role === "admin" && <Admin {...props} />}
            {auth.role === "medecin" && <Medecin {...props} />}
            {auth.role === "infirmier" && <Infirmier {...props} />}
            {loggingOut && <LoadingOverlay message="Déconnexion sécurisée en cours…" />}
          </AuthCtx.Provider>
        // Sans session active, l'utilisateur voit le formulaire de connexion.
        : <Login onLogin={handleLogin} />}
    </ThemeContext.Provider>
  );
}