import React, { useState } from "react";
import style from "./Navbar.module.css";
import { Link } from "react-router-dom";

const CoCreateLogo = () => (
  <svg
    width="46"
    height="46"
    viewBox="0 0 38 38"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={style.logoSvg}
    aria-label="CoCreate"
  >
    <style>{`
      @keyframes cc-pulse {
        0%,100% { opacity: 0.75; }
        50%      { opacity: 1; }
      }
      .cc-overlap { animation: cc-pulse 4s ease-in-out infinite; }
    `}</style>
    <circle cx="13" cy="19" r="12" fill="#FF6B35" opacity="0.92"/>
    <circle cx="25" cy="19" r="12" fill="#FFD166" opacity="0.85"/>
    <ellipse cx="19" cy="19" rx="5" ry="10" fill="#FF9F1C" className="cc-overlap"/>
  </svg>
);

const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className={style.navbar}>

      {/* Left links */}
      <div className={style.left}>
        <Link to="/about">About</Link>
        <Link to="/guest/login">Login</Link>
      </div>

      {/* Center — logo + wordmark */}
      <Link to="/" className={style.logoLink} aria-label="CoCreate home">
        <CoCreateLogo />
        <span className={style.wordmark}>
          <span className={style.wordmarkCo}>co.</span>
          <span className={style.wordmarkCreate}>create</span>
        </span>
      </Link>

      {/* Right links */}
      <div className={style.right}>
        <Link to="/guest/Creator-register">Creator</Link>
        <Link to="/guest/register">Collaborator</Link>
      </div>

      {/* Mobile toggle */}
      <button className={style.menuBtn} onClick={() => setOpen(!open)}>
        {open ? "✕" : "☰"}
      </button>

      {/* Mobile menu */}
      {open && (
        <div className={style.mobileMenu}>
          {[
            { label: "About",        to: "/about" },
            { label: "Login",        to: "/login" },
            { label: "Creator",      to: "/creator" },
            { label: "Collaborator", to: "/collaborator" },
          ].map(({ label, to }) => (
            <Link key={label} to={to} onClick={() => setOpen(false)}>{label}</Link>
          ))}
        </div>
      )}

    </nav>
  );
};

export default Navbar;