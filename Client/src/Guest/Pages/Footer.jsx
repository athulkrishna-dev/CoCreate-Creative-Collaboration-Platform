import styles from "./Footer.module.css";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className={styles.footer}>

      {/* Glow orbs */}
      <div className={styles.glowLayer} aria-hidden="true">
        <div className={`${styles.orb} ${styles.orbLeft}`} />
        <div className={`${styles.orb} ${styles.orbRight}`} />
      </div>

      <div className={styles.container}>

        {/* ── Top: logo + tagline ── */}
        <div className={styles.brandBlock}>
          <svg className={styles.logoSvg} viewBox="0 0 200 52" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="20" cy="26" r="18" fill="#FF6B35" fillOpacity="0.88"/>
            <circle cx="38" cy="26" r="18" fill="#FFD166" fillOpacity="0.82"/>
            <ellipse cx="29" cy="26" rx="9" ry="14" fill="#FF9F1C" fillOpacity="0.92"/>
            <text x="64" y="22" fontFamily="Syne, sans-serif" fontWeight="800" fontSize="14" fill="#FF9F1C">co</text>
            <text x="64" y="40" fontFamily="Syne, sans-serif" fontWeight="800" fontSize="14" fill="#f5efe6">create</text>
          </svg>
          <p className={styles.tagline}>
            A space where ideas meet craft —<br/>
            and creators build what the world hasn't seen yet.
          </p>
        </div>

        {/* ── Divider ── */}
        <div className={styles.divider}>
          <span className={styles.dividerDot}/>
          <span className={styles.dividerLine}/>
          <span className={styles.dividerDot}/>
        </div>

        {/* ── Overlay zone: COCREATE watermark behind, nav+socials on top ── */}
        <div className={styles.overlayZone}>

          <div className={styles.watermark} aria-hidden="true">COCREATE</div>

          <div className={styles.midRow}>
            <nav className={styles.nav}>
              {[["Home","/"],["About","/about"],["Collaborations","/collaborations"],["Gallery","/gallery"]].map(([label,to]) => (
                <Link key={to} to={to} className={styles.navLink}>
                  <span className={styles.navArrow}>→</span>
                  {label}
                </Link>
              ))}
            </nav>

            <div className={styles.socialsCol}>
              <p className={styles.socialsLabel}>Find us</p>
              <div className={styles.socials}>
                {[
                  ["ri-instagram-line","Instagram","#"],
                  ["ri-linkedin-line","LinkedIn","#"],
                  ["ri-twitter-x-line","Twitter / X","#"],
                ].map(([icon,label,href]) => (
                  <a key={label} href={href} aria-label={label} className={styles.socialIcon}>
                    <i className={icon}/>
                    <span className={styles.socialLabel}>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.bottomBar}>
            <p className={styles.copy}>© {new Date().getFullYear()} CoCreate. All rights reserved.</p>
            <div className={styles.legalLinks}>
              <Link to="/privacy">Privacy</Link>
              <span>·</span>
              <Link to="/terms">Terms</Link>
            </div>
          </div>

        </div>

      </div>
    </footer>
  );
};

export default Footer;