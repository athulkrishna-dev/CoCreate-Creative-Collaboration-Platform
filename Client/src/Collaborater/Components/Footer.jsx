import styles from "./Footer.module.css";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      {/* Accent glow */}
      <div className={styles.accentWrapper}>
        <div className={`${styles.accentCircle} ${styles.circleOne}`} />
        <div className={`${styles.accentCircle} ${styles.circleTwo}`} />
      </div>

      <div className={styles.container}>
        {/* Top */}
        <div className={styles.topSection}>
          {/* Nav */}
          <nav className={styles.nav}>
            <Link to="/" className={styles.navLink}>Home</Link>
            <Link to="/about" className={styles.navLink}>About</Link>
            <Link to="/collaborations" className={styles.navLink}>Collaborations</Link>
            <Link to="/gallery" className={styles.navLink}>Gallery</Link>
          </nav>

          {/* Brand line */}
          <p className={styles.centerText}>
            A space where ideas meet craft and creators build what the world
            hasn’t seen yet.
          </p>

          {/* Social icons */}
          <div className={styles.socials}>
            <a href="#" aria-label="Instagram" className={styles.icon}>
              <i className="ri-instagram-line"></i>
            </a>
            <a href="#" aria-label="LinkedIn" className={styles.icon}>
              <i className="ri-linkedin-line"></i>
            </a>
            <a href="#" aria-label="Twitter" className={styles.icon}>
              <i className="ri-twitter-x-line"></i>
            </a>
          </div>
        </div>

        {/* Bottom */}
        <div className={styles.bottomSection}>
          <p>© {new Date().getFullYear()} CoCreate. All rights reserved.</p>

          <div className={styles.bottomLinks}>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>

        {/* Bottom centered logo */}
        <div className={styles.logo}>CoCreate</div>
      </div>
    </footer>
  );
};

export default Footer;
