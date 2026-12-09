import "./LoadingOverlay.css";

// Couche de chargement accessible affichée pendant les opérations en cours.
const LoadingOverlay = ({ message }) => (
  <div className="loading-overlay" role="status" aria-live="polite">
    {/* Carte centrale avec marque, animation et texte transmis par la page appelante. */}
    <div className="loading-panel">
      <div className="loading-mark" aria-hidden="true">M</div>
      <div className="loading-spinner" aria-hidden="true" />
      <strong>{message}</strong>
      <span>Merci de patienter quelques instants.</span>
    </div>
  </div>
);

export default LoadingOverlay;
