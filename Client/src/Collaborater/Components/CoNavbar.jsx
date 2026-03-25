import React, { useState } from "react";
import { Link } from "react-router-dom";
import style from "./CoNavbar.module.css";

const CoCreateLogo = () => (
  <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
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

const CoNavbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav className={style.navbar}>

      {/* Left */}
      <div className={style.left}>
        <Link to="/Collaborator/home">Home</Link>
        <Link to="/Collaborator/collaborations">Engagements</Link>
        <Link to="/Collaborator/exhibition">Gallery</Link>
        
      </div>

      {/* Center */}
      <Link to="/Collaborator/home" className={style.logoLink} aria-label="CoCreate home">
        <CoCreateLogo />
        <div className={style.wordmark}>
          <span className={style.wordmarkCo}>co.</span>
          <span className={style.wordmarkCreate}>create</span>
        </div>
      </Link>

      {/* Right */}
      <div className={style.right}>
        <Link to="/Collaborator/profile">Profile</Link>
        <Link to="/guest/" className={style.logout}>Logout</Link>
      </div>

      {/* Mobile Toggle */}
      <button className={style.menuBtn} onClick={() => setOpen(!open)}>
        {open ? "✕" : "☰"}
      </button>

      {/* Mobile Menu */}
      {open && (
        <div className={style.mobileMenu}>
          <Link to="/Collaborator/home"          onClick={() => setOpen(false)}>Home</Link>
          <Link to="/Collaborator/collaborations" onClick={() => setOpen(false)}>Engagements</Link>
          <Link to="/Collaborator/exhibition"    onClick={() => setOpen(false)}>Gallery</Link>
          <Link to="/Collaborator/workshop"      onClick={() => setOpen(false)}>Workshop</Link>
          <Link to="/Collaborator/profile"       onClick={() => setOpen(false)}>Profile</Link>
          <Link to="/guest/"                     onClick={() => setOpen(false)} className={style.logout}>Logout</Link>
        </div>
      )}

    </nav>
  );
};

export default CoNavbar;