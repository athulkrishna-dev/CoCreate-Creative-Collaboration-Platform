import React, { useState } from "react";
import { Link } from "react-router-dom";

const CoCreateLogo = () => (
  <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="13" cy="19" r="12" fill="#FF6B35" opacity="0.92"/>
    <circle cx="25" cy="19" r="12" fill="#FFD166" opacity="0.85"/>
    <ellipse cx="19" cy="19" rx="5" ry="10" fill="#FF9F1C" opacity="0.7"/>
  </svg>
);

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Barlow:wght@500;600&display=swap');

  .cc-navbar {
    position: sticky;
    top: 0;
    width: 100%;
    padding: 0 48px;
    height: 68px;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    z-index: 1000;
    background: rgba(255, 255, 255, 0.07);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    box-sizing: border-box;
  }

  .cc-left,
  .cc-right {
    display: flex;
    gap: 32px;
    align-items: center;
  }

  .cc-left { justify-content: flex-start; }
  .cc-right { justify-content: flex-end; }

  .cc-link {
    text-decoration: none;
    color: rgba(255,255,255,0.75);
    font-family: 'Barlow', sans-serif;
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 2px;
    text-transform: uppercase;
    transition: color 0.2s ease;
    position: relative;
    white-space: nowrap;
  }

  .cc-link::after {
    content: '';
    position: absolute;
    bottom: -3px;
    left: 0;
    width: 0;
    height: 1.5px;
    background: #FF9F1C;
    transition: width 0.25s ease;
    border-radius: 2px;
  }

  .cc-link:hover {
    color: #fff;
  }

  .cc-link:hover::after {
    width: 100%;
  }

  /* Logout pill */
  .cc-link.logout {
    background: rgba(255, 107, 53, 0.15);
    border: 1px solid rgba(255, 107, 53, 0.4);
    padding: 5px 14px;
    border-radius: 20px;
    letter-spacing: 1.5px;
  }
  .cc-link.logout:hover {
    background: rgba(255, 107, 53, 0.3);
    color: #FF9F1C;
  }
  .cc-link.logout::after { display: none; }

  /* CENTER LOGO — untouched */
  .cc-center {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    cursor: pointer;
  }

  .cc-wordmark {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 22px;
    letter-spacing: -0.5px;
    line-height: 1;
    color: #fff;
    display: flex;
    align-items: baseline;
    gap: 0;
  }

  .cc-wordmark .co     { color: #FF9F1C; }
  .cc-wordmark .create { color: #ffffff; }

  /* Mobile */
  .cc-menu-btn {
    display: none;
    background: none;
    border: none;
    color: #fff;
    font-size: 22px;
    cursor: pointer;
    position: absolute;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
    line-height: 1;
  }

  .cc-mobile-menu {
    position: absolute;
    top: 68px;
    left: 0;
    width: 100%;
    background: rgba(10, 10, 10, 0.97);
    backdrop-filter: blur(20px);
    display: flex;
    flex-direction: column;
    padding: 24px 32px;
    gap: 20px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }

  .cc-mobile-menu .cc-link {
    font-size: 14px;
    letter-spacing: 2px;
  }

  @media (max-width: 768px) {
    .cc-left, .cc-right { display: none; }
    .cc-menu-btn { display: block; }
    .cc-navbar { position: relative; }
    .cc-center { justify-self: start; }
  }
`;

const CrNavbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <style>{styles}</style>
      <nav className="cc-navbar">

        {/* Left */}
        <div className="cc-left">
          <Link to="/Creator/home" className="cc-link">Home</Link>
          <Link to="/Creator/collaborations" className="cc-link">Collaborations</Link>
        </div>

        {/* Center — untouched */}
        <Link to="/Creator/home" className="cc-center">
          <CoCreateLogo />
          <div className="cc-wordmark">
            <span className="co">co.</span>
            <span className="create">create</span>
          </div>
        </Link>

        {/* Right */}
        <div className="cc-right">
          <Link to="/Creator/exhibition" className="cc-link">Exhibition</Link>
          <Link to="/Creator/profile" className="cc-link">Profile</Link>
          <Link to="/guest/" className="cc-link logout">Logout</Link>
        </div>

        {/* Mobile Toggle */}
        <button className="cc-menu-btn" onClick={() => setOpen(!open)}>
          {open ? "✕" : "☰"}
        </button>

        {/* Mobile Menu */}
        {open && (
          <div className="cc-mobile-menu">
            <Link to="/Creator/home" className="cc-link">Home</Link>
            <Link to="/Creator/collaborations" className="cc-link">Collaborations</Link>
            <Link to="/Creator/exhibition" className="cc-link">Exhibition</Link>
            <Link to="/Creator/profile" className="cc-link">Profile</Link>
            <Link to="/guest/" className="cc-link logout" style={{alignSelf:'flex-start'}}>Logout</Link>
          </div>
        )}
      </nav>
    </>
  );
};

export default CrNavbar;