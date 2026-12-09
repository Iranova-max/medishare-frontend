import { createContext } from "react";

// Partage le thème courant et son action de bascule dans l'arbre React.
const ThemeContext = createContext(null);

export default ThemeContext;
