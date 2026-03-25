import React from 'react';
import styles from './AboutSection.module.css';

const AboutSection = () => {
  return (
    <section id="about" className={styles.aboutSection}>
      <div className={styles.spotlight}></div>
      
      <div className={styles.contentWrapper}>
        <div className={styles.artworkContainer}>
          <div className={styles.frame}>
            <img 
              src="/aboutimg.jpg" 
              alt="Featured Artist"
              className={styles.artwork}
            />
          </div>
        </div>

        <div className={styles.textContent}>
          <h1 className={styles.mainTitle}>
            FROM IDEA:<br />
            TO CREATION<br />
            TO COMMUNITY
          </h1>

          <div className={styles.subtitle}>
            <h2>BUILT FOR ARTISTS:</h2>
            <h3>DESIGNERS AND<br /> THINKERS</h3>
          </div>

          <div className={styles.description}>
            <p>
              CoCreate is a creative platform built for artists, designers, and digital makers.
              It gives creators a space to share their work, discover others, and grow
              through collaboration.
            </p>
            <p>
              Whether you paint, illustrate, design, or create digitally, CoCreate helps you
              showcase your talent and connect with people who value creativity.
              Every project becomes stronger when it is seen, shared, and supported.
            </p>
            <p>
              CoCreate is not just about posting work — it is about building a creative
              community. Here, ideas turn into projects, and creators grow together.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};

export default AboutSection;