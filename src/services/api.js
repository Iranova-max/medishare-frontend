// Base de l'API configurable par environnement, avec suppression des slashs finaux.
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api").replace(/\/+$/, "");

// Lit le jeton de session utilisé pour authentifier les requêtes.
const getAuthToken = () => localStorage.getItem("ms_token");

// Enregistre ou supprime le jeton d'authentification dans le navigateur.
export const setAuthToken = (token) => {
  if (!token) {
    localStorage.removeItem("ms_token");
    return;
  }
  localStorage.setItem("ms_token", token);
};

// Supprime le jeton d'authentification local.
export const clearAuthToken = () => localStorage.removeItem("ms_token");

// Restaure le compte enregistré; retourne null si aucune session valide n'est disponible.
export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("ms_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

// Enregistre ou supprime les informations du compte connecté.
export const setStoredUser = (user) => {
  if (!user) {
    localStorage.removeItem("ms_user");
    return;
  }
  localStorage.setItem("ms_user", JSON.stringify(user));
};

// Supprime les informations utilisateur conservées dans le navigateur.
export const clearStoredUser = () => localStorage.removeItem("ms_user");

// Construit une URL absolue avec les paramètres de requête fournis.
const buildUrl = (endpoint, params = {}) => {
  if (/^https?:\/\//i.test(endpoint)) {
    const url = new URL(endpoint);
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      url.searchParams.append(key, String(value));
    });
    return url.toString();
  }

  const normalized = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = new URL(`${API_BASE_URL}${normalized}`, window.location.origin);
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    url.searchParams.append(key, String(value));
  });
  return url.toString();
};

// Exécute une requête HTTP JSON, ajoute l'authentification et remonte les erreurs API.
export const apiRequest = async (endpoint, options = {}) => {
  const {
    method = "GET",
    body,
    params = {},
    headers = {},
    requireAuth = true,
  } = options;

  const token = requireAuth ? getAuthToken() : null;

  let response;
  try {
    response = await fetch(buildUrl(endpoint, params), {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined || body === null ? undefined : JSON.stringify(body),
      credentials: "include",
    });
  } catch {
    // Rend les erreurs réseau compréhensibles sans exposer de détails internes du navigateur.
    throw new Error("Vérifiez votre connexion Internet et réessayez.");
  }

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message = payload?.message || payload?.error || payload?.detail || payload || `Erreur API (${response.status})`;
    throw new Error(typeof message === "string" ? message : "Erreur API");
  }

  return payload;
};

// Chemins centralisés des endpoints utilisés par les pages du frontend.
export const routes = {
  auth: {
    login: "/auth/login",
    verifyLogin: "/auth/verify-login",
    resendLoginCode: "/auth/resend-login-code",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    logout: "/auth/logout",
  },
  etablissements: "/etablissements",
  users: "/users",
  patients: "/patients",
  dossiers: "/dossiers",
  consultations: "/consultations",
  ordonnances: "/ordonnances",
  examens: "/examens",
  demandes: "/demandes",
  recherchePatientExterne: "/demandes/recherche-patient-externe",
  accesUrgence: "/demandes/acces-urgence",
  accessRequests: "/access-requests",
  notifications: "/notifications",
  audit: "/audit",
};

// Vérifie la liste reçue et harmonise les propriétés des comptes utilisateurs.
export const normalizeUsers = (payload) => {
  const data = payload?.data ?? payload;
  const users = Array.isArray(data) ? data : data?.users ?? data?.utilisateurs;

  if (!Array.isArray(users)) {
    throw new Error("La réponse de l’API ne contient pas de liste d’utilisateurs.");
  }

  return users.map((user) => ({
    ...user,
    nom: user.nom ?? user.name ?? "",
    etab: user.etab ?? user.etablissement?.nom ?? user.etablissement ?? "",
    statut: user.statut ?? user.status ?? "actif",
  }));
};

// Harmonise les noms de champs des patients renvoyés par les différentes réponses API.
export const normalizePatients = (payload) => {
  const data = payload?.data ?? payload;
  const patients = Array.isArray(data) ? data : data?.patients;

  if (!Array.isArray(patients)) {
    throw new Error("La réponse de l’API ne contient pas de liste de patients.");
  }

  return patients.map(patient => ({
    ...patient,
    nom: [patient.nom, patient.prenom].filter(Boolean).join(" "),
    ddn: patient.date_naissance ?? "",
    sexe: patient.sexe === "femme" ? "F" : patient.sexe === "homme" ? "M" : "",
    tel: patient.telephone ?? "",
    dossier: patient.numero_dossier ?? "",
  }));
};

// Harmonise les consultations pour que les pages consomment une structure uniforme.
export const normalizeConsultations = (payload) => {
  const data = payload?.data ?? payload;
  const consultations = Array.isArray(data) ? data : data?.consultations;

  if (!Array.isArray(consultations)) {
    throw new Error("La réponse de l’API ne contient pas de liste de consultations.");
  }

  return consultations.map(consultation => ({
    ...consultation,
    id_patient: consultation.patient_id,
    traitement: consultation.ordonnance ?? "",
    date: consultation.date_consultation ?? consultation.created_at ?? "",
    medecin: consultation.medecin?.name ?? "",
  }));
};

// Convertit les demandes d'accès, leurs droits et leurs éventuelles dates d'expiration.
export const normalizeAccessRequests = (payload) => {
  const data = payload?.data ?? payload;
  const requests = Array.isArray(data) ? data : data?.demandes;

  if (!Array.isArray(requests)) {
    throw new Error("La réponse de l’API ne contient pas de liste de demandes d’accès.");
  }

  return requests.map(request => {
    const expiresAt = request.expires_at ?? null;
    const isEmergency = request.type_acces === "urgence";
    const expiresAtTime = expiresAt ? Date.parse(expiresAt) : NaN;
    const isExpired = isEmergency && (!Number.isFinite(expiresAtTime) || expiresAtTime <= Date.now());

    return {
      ...request,
      isEmergency,
      expiresAt,
      patient: isExpired
        ? request.patient?.initiales ?? ""
        : [request.patient?.nom, request.patient?.prenom].filter(Boolean).join(" ")
          || request.patient?.initiales
          || "",
      patientRecord: request.patient && !isExpired ? {
        ...request.patient,
        dossiers: Array.isArray(request.patient.dossiers) ? request.patient.dossiers : [],
        consultations: Array.isArray(request.patient.consultations)
          ? normalizeConsultations(request.patient.consultations)
          : [],
        ordonnances: Array.isArray(request.patient.ordonnances) ? request.patient.ordonnances : [],
        examens: Array.isArray(request.patient.examens) ? request.patient.examens : [],
      } : null,
      dossier: isExpired ? "" : request.patient?.numero_dossier ?? request.dossier?.numero ?? "",
      demandeur: request.demandeur?.name ?? "",
      demandeurEtablissement: request.demandeur?.etablissement?.nom ?? "",
      etablissement: request.patient?.etablissement?.nom
        ?? request.medecin_cible?.etablissement?.nom
        ?? request.demandeur?.etablissement?.nom
        ?? "",
      medecinCible: request.medecin_cible ?? null,
      niveau: isEmergency ? "lecture" : "modification",
      motif: request.motif_urgence ?? request.message ?? "",
      date: request.created_at ?? "",
      statut: isExpired ? "expiree" : request.statut === "acceptee" ? "accordee" : request.statut === "revoquee" ? "revoquee" : request.statut,
    };
  });
};

// Vérifie la présence d'une liste d'établissements dans la réponse.
export const normalizeEtablissements = (payload) => {
  const data = payload?.data ?? payload;
  const etablissements = Array.isArray(data) ? data : data?.etablissements;

  if (!Array.isArray(etablissements)) {
    throw new Error("La réponse de l’API ne contient pas de liste d’établissements.");
  }

  return etablissements;
};

// Raccourcis HTTP spécialisés qui partagent le même traitement des requêtes.
export const api = {
  get: (endpoint, params = {}, options = {}) => apiRequest(endpoint, { ...options, method: "GET", params }),
  post: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: "POST", body }),
  searchExternalPatients: identity => apiRequest(routes.recherchePatientExterne, { method: "POST", body: identity }),
  openEmergencyAccess: (patientId, motif) => apiRequest(routes.accesUrgence, {
    method: "POST",
    body: { patient_id: patientId, motif },
  }),
  put: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: "PUT", body }),
  patch: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: "PATCH", body }),
  delete: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: "DELETE" }),
};

// Tente plusieurs routes de création afin de rester compatible avec les endpoints configurés.
export const saveWithFallback = async (payload, endpoints, options = {}) => {
  const candidates = [...new Set((endpoints || []).filter(Boolean))];
  if (!candidates.length) {
    throw new Error("Aucune route API configurée pour cette création.");
  }

  let lastError = null;
  for (const endpoint of candidates) {
    try {
      return await api.post(endpoint, payload, { ...(options || {}), requireAuth: options.requireAuth ?? true });
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Impossible d’enregistrer les données dans la base.");
};

export default api;