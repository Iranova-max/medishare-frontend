import { useContext } from "react";
import ThemeContext from "../context/ThemeContext";
import Icon from "./icons";

// Bouton de bascule entre thème clair et thème sombre.
const ThemeToggle = ({ className = "" }) => {
  // Le contexte fournit le thème courant et la fonction qui le modifie.
  const themeContext = useContext(ThemeContext);
  if (!themeContext) {
    throw new Error("ThemeToggle must be rendered inside ThemeContext.");
  }

  const isDark = themeContext.theme === "dark";
  const label = isDark ? "Mode clair" : "Mode sombre";

  // Le libellé, l'icône et les attributs d'accessibilité reflètent le thème actif.
  return (
    <button
      className={`theme-toggle ${className}`.trim()}
      type="button"
      aria-label={`Activer le ${label.toLowerCase()}`}
      aria-pressed={isDark}
      title={label}
      onClick={themeContext.toggleTheme}
    >
      <Icon name={isDark ? "sun" : "moon"} size={16} />
      <span>{label}</span>
    </button>
  );
};

export default ThemeToggle;
