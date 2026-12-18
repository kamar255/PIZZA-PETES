import "./Footer.css";
function Footer() {
  return (
    <footer id="contact">
      <a href="#home" className="logo footer-logo">
        <img
          src="/images/logo-pizza.png"
          alt="Pizza Pete's"
          className="navbar-logo"
        />
      </a>

      <p>© 2026 Pizza Pete's. Tous droits réservés.</p>

      <a href="#home" className="back-top">
        RETOUR EN HAUT ↑
      </a>
    </footer>
  );
}

export default Footer;
