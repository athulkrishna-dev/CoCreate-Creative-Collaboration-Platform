import React, { useEffect, useState } from "react";
import styles from "./Gallery.module.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiFolder, FiEdit3, FiBarChart2 } from "react-icons/fi";

const Gallery = () => {
  const navigate = useNavigate();

  const [exhibitions, setExhibitions] = useState([]);

  const fetchGallery = async () => {
    try {
      const res = await axios.get("http://localhost:5000/gallery");

      setExhibitions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  return (
    <section className={styles.gallerySection}>
      <div className={styles.container}>
        <h1 className={styles.mainHeading}>Discover</h1>
        <p className={styles.subHeading}>CREO Gallery</p>

        <div className={styles.exhibitionGrid}>
          {exhibitions.map((exhibition, index) => (
            <div
              key={exhibition._id}
              className={`${styles.exhibitionCard} ${
                index === 1 ? styles.featured : ""
              }`}
            >
              <div className={styles.cardImage}>
                <img
                  src={`http://localhost:5000${exhibition.image}`}
                  alt={exhibition.title}
                />
                <div className={styles.imageOverlay}></div>
              </div>

              <div className={styles.cardContent}>
                <h2 className={styles.cardTitle}>{exhibition.title}</h2>

                <h3 className={styles.cardSubtitle}>
                  By {exhibition.creator?.creator_name}
                </h3>

                <p className={styles.cardDescription}>
                  {exhibition.description}
                </p>

                <div className={styles.cardDetails}>
                  <div className={styles.detailItem}>
                    <FiFolder className={styles.icon} />
                    <span>Category: {exhibition.category}</span>
                  </div>

                  <div className={styles.detailItem}>
                    <FiEdit3 className={styles.icon} />
                    <span>Style: {exhibition.style}</span>
                  </div>

                  <div className={styles.detailItem}>
                    <FiBarChart2 className={styles.icon} />
                    <span>Works: {exhibition.works}</span>
                  </div>
                </div>

                <button
                  className={styles.ticketButton}
                  onClick={() => navigate("/guest/login")}
                >
                  VIEW COLLECTION
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          className={styles.showMoreButton}
          onClick={() => navigate("/guest/register")}
        >
          Explore More Creators
        </button>
      </div>
    </section>
  );
};

export default Gallery;
