import { useState, createContext, useContext } from "react";

// Contexte d'authentification local à ce module.
const AuthCtx = createContext(null);

// Raccourci pour lire ce contexte depuis un composant React.
const useAuth = () => useContext(AuthCtx);