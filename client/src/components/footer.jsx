import { Link } from "react-router-dom";
import "../styles/footer.css";

export default function Footer() {
  return (
    <footer className="footer">

      <div className="footer-brand">
        <Link to="/" className="footer-title">
          Sonic
        </Link>

        <span className="footer-tagline">
          Music sounds better together.
        </span>
      </div>

      <nav className="footer-links">
        <Link to="/about">About</Link>
        <Link to="/privacy">Privacy</Link>
        <a href="https://github.com/hmannase17/Sonic" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </nav>

      <div className="footer-copyright">
        © {new Date().getFullYear()} Sonic
      </div>

    </footer>
  );
}