import React from "react";
import styles from "./Hero.module.css";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className={styles.hero}>
      {/* Main Hero Content */}
      <div className={styles.heroContent}>

        {/* Left Content */}
        <div className={styles.heroLeft}>
          <h1 className={styles.heroTitle}>
            Welcome to CoCreate
            <br />
            <span className={styles.heroHighlight}>
              Where Ideas Become Creations
            </span>
          </h1>

          <p className={styles.heroDescription}>
            CoCreate is a creative platform built for artists, designers,
            developers, and thinkers. Here, imagination meets execution.
            From digital art to real-world innovation, CoCreate gives you the
            space to explore, create, and showcase your work to the world.
          </p>

          {/* LOGIN BUTTON */}
          <Link to="/guest/login" className={styles.ctaButton}>
            LOGIN TO COCREATE →
          </Link>
        </div>

        {/* Center Statue */}
        <div className={styles.heroCenter}>
          <div className={styles.statueWrapper}>
            <img
              src="/scp.png"
              alt="Classical Sculpture"
              className={styles.statueImage}
            />
            <div className={styles.redAccent}></div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className={styles.heroRight}>
          <Link to="/guest/login" className={styles.sidebarItem} style={{ textDecoration: "none" }}>
            <span className={styles.sidebarLabel}>Community Updates →</span>
          </Link>

          <Link to="/guest/login" className={styles.sidebarItem} style={{ textDecoration: "none" }}>
            <span className={styles.sidebarLabel}>Exhibition</span>
          </Link>

          <Link to="/about" className={styles.sidebarItem} style={{ textDecoration: "none" }}>
            <span className={styles.sidebarLabel}>About CoCreate</span>
          </Link>

          <Link to="/guest/register" className={styles.sidebarItem} style={{ textDecoration: "none" }}>
            <span className={styles.sidebarLabel}>
              Join as a Collaborator
            </span>
          </Link>

          <Link to="/guest/Creator-register" className={styles.sidebarItem} style={{ textDecoration: "none" }}>
            <span className={styles.sidebarLabel}>
              Join as a Creator
            </span>
          </Link>

          <Link to="/guest/login" className={styles.sidebarItem} style={{ textDecoration: "none" }}>
            <span className={styles.sidebarLabel}>Explore Platform →</span>
          </Link>
        </div>
      </div>

      {/* Bottom Gallery */}
      <div className={styles.bottomGallery}>
        <div className={styles.galleryCard}>
          <div className={styles.cardNumber}>01</div>
          <img src="/oilpaint.jpg" alt="oil paintings" />
          <div className={styles.cardInfo}>
            <h3>Paintings</h3>
            <p>Traditional and contemporary canvas art</p>
          </div>
        </div>

        <div className={styles.galleryCard}>
          <div className={styles.cardNumber}>02</div>
          <img src="/illus.jpg" alt="illustrations" />
          <div className={styles.cardInfo}>
            <h3>Illustrations</h3>
            <p>Digital and hand-drawn visuals</p>
          </div>
        </div>

        <div className={styles.galleryCard}>
          <img src="/gd.jpg" alt="Graphic Design" />
          <div className={styles.cardInfo}>
            <h3>Graphic Design</h3>
            <p>Branding, posters, and layouts</p>
          </div>
        </div>

        <div className={styles.galleryCard}>
          <img src="/digiart.jpg" alt="digital creation" />
          <div className={styles.cardInfo}>
            <h3>Digital Creations</h3>
            <p>Web, motion, and media</p>
          </div>
        </div>
      </div>
    </section>
  );
}