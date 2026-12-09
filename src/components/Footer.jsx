import "./footer.css";

// Pied de page commun aux écrans publics et aux espaces connectés.
const Footer = () => (
  <footer className="app-footer">
    {/* Année actualisée automatiquement pour le copyright. */}
    <span>© {new Date().getFullYear()} MediShare</span>
    {/* Liens vers les informations de confidentialité et l'adresse de support. */}
    <nav aria-label="Informations et assistance">
      <a href="/politique-confidentialite.html">Politique de confidentialité</a>
      <a href="mailto:wakiranova3@gmail.com?subject=Support%20MediShare">Support</a>
    </nav>
  </footer>
);

export default Footer;
