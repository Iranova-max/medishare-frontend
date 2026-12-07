import "./footer.css";

const Footer = () => (
  <footer className="app-footer">
    <span>© {new Date().getFullYear()} MediShare</span>
    <nav aria-label="Informations et assistance">
      <a href="/politique-confidentialite.html">Politique de confidentialité</a>
      <a href="mailto:wakiranova3@gmail.com?subject=Support%20MediShare">Support</a>
    </nav>
  </footer>
);

export default Footer;
