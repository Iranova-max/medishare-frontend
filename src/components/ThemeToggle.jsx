import { useContext } from "react";
import ThemeContext from "../context/ThemeContext";
import Icon from "./icons";

const ThemeToggle = ({ className = "" }) => {
  const themeContext = useContext(ThemeContext);
  if (!themeContext) {
    throw new Error("ThemeToggle must be rendered inside ThemeContext.");
  }

  const isDark = themeContext.theme === "dark";
  const label = isDark ? "Mode clair" : "Mode sombre";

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
