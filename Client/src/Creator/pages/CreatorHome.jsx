import React, { useState, useEffect } from "react";
import styles from "./CreatorHome.module.css";
import { Target } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";


function CreatorHome() {
  const navigate = useNavigate();
  
  const [artworks, setArtworks] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const [opportunities, setOpportunities] = useState([]);

  const openUpload = () => setShowUploadModal(true);
  const closeUpload = () => setShowUploadModal(false);

  const [tittle, setTittle] = useState("");
  const [discription, setDiscription] = useState("");
  const [categories, setCategory] = useState("");
  const [medium, setmedium] = useState("");
  const [file, setfile] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const fetchArtworks = async () => {
    const creatorId = sessionStorage.getItem("crid");
    if (!creatorId) return;
    try {
      const res = await axios.get(
        `http://localhost:5000/creator/artworks/${creatorId}`,
      );
      setArtworks(res.data || []);
    } catch (err) {
      console.error("Failed to fetch artworks", err);
    }
  };
  const generateDescription = async () => {

  if (!tittle) {
    alert("Enter artwork title first");
    return;
  }

  try {

    setAiLoading(true);

    const res = await axios.post(
      "http://localhost:5000/api/ai/generate-description",
      {
        title: tittle,
        category: categories,
        medium: medium
      }
    );

    setDiscription(res.data.text);

  } catch (err) {

    console.error("AI error:", err);
    alert("AI generation failed");

  } finally {

    setAiLoading(false);

  }

};

  const fetchOpportunities = async () => {
    try {
      const res = await axios.get("http://localhost:5000/collabs/available");
      setOpportunities(res.data || []);
    } catch (err) {
      console.error("Failed to fetch opportunities", err);
    }
  };

  useEffect(() => {
    fetchArtworks();
    fetchOpportunities();
  }, []);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    const creatorId = sessionStorage.getItem("crid");
    if (!creatorId) {
      alert("Creator ID not found. Please log in again.");
      return;
    }

    const formData = new FormData();
    formData.append("title", tittle);
    formData.append("description", discription);
    formData.append("category", categories);
    formData.append("medium", medium);
    formData.append("creator_id", creatorId);
    if (file) {
      formData.append("image", file);
    }

    try {
      await axios.post("http://localhost:5000/creator/artwork", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Artwork uploaded successfully!");
      fetchArtworks(); // Refresh the artwork list
      closeUpload();
    } catch (err) {
      console.error("Upload failed", err);
      alert("Failed to upload artwork.");
    }
  };

  return (
    <div className={styles.page}>
      {/* HERO SECTION */}
      <section className={styles.hero}>
        <div className={styles.heroBackground}>
          <img
            src="/statue.png"
            alt="Art statue"
            className={styles.heroImage}
          />
          <div className={styles.heroGradient}></div>
        </div>

        <div className={styles.heroContent}>
          <div className={styles.welcomeTag}>
            <span>Hello, Creator</span>
          </div>

          <h1 className={styles.heroTitle}>
            Showcase Your
            <br />
            <span className={styles.titleEmphasis}>Vision</span>
            <br />
            To The World
          </h1>

          <p className={styles.heroSubtitle}>
            Present your artistic identity, discover meaningful collaborations,
            and transform imagination into timeless creations.
          </p>

          <div className={styles.heroActions}>
            <div className={styles.searchWrapper}>
              <svg
                className={styles.searchIcon}
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
              </svg>
              <input
                type="text"
                placeholder="Search opportunities, collaborators..."
                className={styles.search}
              />
            </div>

            <button className={styles.primaryBtn} onClick={openUpload}>
              <span>+</span> Upload Artwork
            </button>
          </div>
        </div>
      </section>

      {/* YOUR ARTWORKS */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Your Artworks</h2>
          <button
  className={styles.exploreBtn}
  onClick={() => navigate("/Creator/exhibition")}
>
  View Gallery
</button>
        </div>

        <div className={styles.artworksGrid}>
          {artworks.length === 0 ? (
            <p style={{ color: "#999" }}>
              No artworks found. Upload your first piece!
            </p>
          ) : (
            artworks.map((art) => (
              <div key={art.id} className={styles.artworkCard}>
                <div className={styles.artworkImagePlaceholder}>
                  {art.image ? (
                    <img
                      src={`http://localhost:5000${art.image}`}
                      alt={art.title}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "4px",
                      }}
                    />
                  ) : (
                    <svg
                      width="40"
                      height="40"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                    >
                      <rect
                        x="3"
                        y="3"
                        width="18"
                        height="18"
                        rx="2"
                        ry="2"
                      ></rect>
                      <circle cx="8.5" cy="8.5" r="1.5"></circle>
                      <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                  )}
                </div>
                <div className={styles.artworkInfo}>
                  <h3 className={styles.artworkTitle}>{art.title}</h3>
                  <p className={styles.artworkCategory}>{art.category}</p>
                  <p className={styles.artworkMedium}>{art.medium}</p>
                </div>
                <button className={styles.exploreBtn}
                onClick={() => navigate(`/Creator/artwork/${art.id}`)}>View</button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* OPPORTUNITIES */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Opportunities For You</h2>
          <button
  className={styles.exploreBtn}
  onClick={() => navigate("/Creator/collaborations")}
>
  Browse All
</button>
        </div>

        <div className={styles.projectsGrid}>
          {opportunities.length === 0 ? (
            <p style={{ color: "#999" }}>
              No opportunities available right now.
            </p>
          ) : (
            opportunities.map((item) => (
              <div key={item._id} className={styles.projectCard}>
                <div className={styles.projectStatus}>
                  {item.status || "Open"}
                </div>

                <h3 className={styles.projectTitle}>{item.title}</h3>

                <p className={styles.projectCategory}>{item.category}</p>

                <button
  className={styles.exploreBtn}
  onClick={() => navigate("/Creator/collaborations")}
>
  View Details
</button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* YOUR PORTFOLIO STATS */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Your Portfolio</h2>

        <div className={styles.requestsContainer}>
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
            </div>
            <h3 className={styles.emptyTitle}>Build Your Portfolio</h3>
            <p className={styles.emptyText}>
              Upload your artworks to start attracting collaborators and
              showcase your unique creative identity to the world.
            </p>
            <button className={styles.startBtn} onClick={openUpload}>
              Upload First Artwork
            </button>
          </div>
        </div>
      </section>

      {/* UPLOAD MODAL */}
      {showUploadModal && (
        <div className={styles.modalOverlay} onClick={closeUpload}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={closeUpload}>
              ×
            </button>

            <h2 className={styles.modalTitle}>Upload Artwork</h2>
            <p className={styles.modalSubtitle}>
              Share your creation with the world and attract collaborations.
            </p>

            <form className={styles.modalForm} onSubmit={handleUploadSubmit}>
              <input
                className={styles.modalInput}
                placeholder="Artwork Title"
                onChange={(e) => setTittle(e.target.value)}
                required
              />

              <textarea
  className={styles.modalTextarea}
  rows="4"
  placeholder="Describe inspiration, medium, and story..."
  value={discription}
  onChange={(e) => setDiscription(e.target.value)}
/>
<button
  type="button"
  onClick={generateDescription}
  className={styles.aiBtn}
>

{aiLoading ? "Generating..." : "✨ Generate AI Description"}

</button>

              <div className={styles.modalRow}>
                <input
                  className={styles.modalInput}
                  placeholder="Category (e.g., Illustration)"
                  onChange={(e) => setCategory(e.target.value)}
                />
                <input
                  className={styles.modalInput}
                  placeholder="Medium (e.g., Digital)"
                  onChange={(e) => setmedium(e.target.value)}
                />
              </div>

              <div className={styles.modalUploadZone}>
                <label
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    cursor: "pointer",
                    width: "100%",
                    padding: "20px",
                  }}
                >
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="17 8 12 3 7 8"></polyline>
                    <line x1="12" y1="3" x2="12" y2="15"></line>
                  </svg>
                  <span style={{ marginTop: "10px" }}>
                    {file ? file.name : "Click to upload an image"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => setfile(e.target.files[0])}
                  />
                </label>
              </div>

              <button type="submit" className={styles.modalSubmit}>
                Upload Artwork
              </button>
            </form>
          </div>
        </div>
      )}
      {/* {showModal && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={closeModal}>×</button>
      
            <h2 className={styles.modalTitle}>Create Requirement</h2>
            <p className={styles.modalSubtitle}>
              Describe your creative requirement and connect with artists.
            </p>
      
            <form className={styles.modalForm} onSubmit={handlePostRequirement}>
              <input className={styles.modalInput} placeholder="Project Title" value={reqTitle} onChange={e => setReqTitle(e.target.value)} required />
      
              <textarea
                className={styles.modalTextarea}
                rows="4"
                placeholder="Project Description"
                value={reqDesc} onChange={e => setReqDesc(e.target.value)} required
              />
      
              <div className={styles.modalRow}>
                <input className={styles.modalInput} placeholder="Budget (₹)" value={reqBudget} onChange={e => setReqBudget(e.target.value)} />
                <input type="date" className={styles.modalInput} value={reqDeadline} onChange={e => setReqDeadline(e.target.value)} />
              </div>
      
              <input className={styles.modalInput} placeholder="Category (e.g., Illustration)" value={reqCategory} onChange={e => setReqCategory(e.target.value)} />
      
              <button type="submit" className={styles.modalSubmit}>
                Post Requirement
              </button>
            </form>
          </div>
        </div>
      )} */}
    </div>
  );
}

export default CreatorHome;
