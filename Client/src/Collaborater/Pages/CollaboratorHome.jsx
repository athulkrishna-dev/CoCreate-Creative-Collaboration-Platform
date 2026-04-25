import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import styles from "./CollaboratorHome.module.css";

/* ── Toast System ── */
const Toast = ({ toasts, remove }) => (
  <div className={styles.toastStack}>
    {toasts.map((t) => (
      <div key={t.id} className={`${styles.toast} ${styles[t.type]}`}>
        <span className={styles.toastIcon}>
          {t.type === "success" ? "✦" : t.type === "error" ? "✕" : "◈"}
        </span>
        <span className={styles.toastMsg}>{t.msg}</span>
        <button className={styles.toastClose} onClick={() => remove(t.id)}>×</button>
      </div>
    ))}
  </div>
);

function useToast() {
  const [toasts, setToasts] = useState([]);
  const add = (msg, type = "info") => {
    const id = Date.now();
    setToasts((p) => [...p, { id, msg, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
  };
  const remove = (id) => setToasts((p) => p.filter((t) => t.id !== id));
  return { toasts, remove, success: (m) => add(m, "success"), error: (m) => add(m, "error"), info: (m) => add(m, "info") };
}

function CollaboratorHome() {
  const navigate = useNavigate();
  const toast = useToast();

  const [showModal, setShowModal] = useState(false);
  const [requirements, setRequirements] = useState([]);
  const [reqTitle, setReqTitle] = useState("");
  const [reqDesc, setReqDesc] = useState("");
  const [reqBudget, setReqBudget] = useState("");
  const [reqDeadline, setReqDeadline] = useState("");
  const [reqCategory, setReqCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [creators, setCreators] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const url = "http://localhost:5000/uploads";

  const getImageUrl = (path) => {
    if (!path) return null;
    const filename = path.split(/[\\/]/).pop();
    return `${url}/${filename}`;
  };

  const rewriteRequirement = async () => {
    if (!reqDesc) {
      toast.info("Enter a description first.");
      return;
    }
    try {
      setAiLoading(true);
      const res = await axios.post("http://localhost:5000/api/ai/rewrite-requirement", { text: reqDesc });
      setReqDesc(res.data.text);
      toast.success("Description improved with AI!");
    } catch (err) {
      console.error(err);
      toast.error("AI rewrite failed. Try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const fetchRequirements = async () => {
    const clid = sessionStorage.getItem("clid");
    if (!clid) return;
    try {
      const res = await axios.get(`http://localhost:5000/collaborater/requirements/${clid}`);
      setRequirements(res.data || []);
    } catch (err) {
      console.error("Failed to fetch requirements", err);
    }
  };

  const fetchCreators = async () => {
    try {
      const res = await axios.get("http://localhost:5000/collaborater/creators");
      setCreators(res.data.creators || []);
    } catch (err) {
      console.error("Failed to fetch creators", err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/fetchCategory");
      setCategories(res.data.Categories || []);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  useEffect(() => {
    fetchRequirements();
    fetchCreators();
    fetchCategories();
  }, []);

  const handlePostRequirement = async (e) => {
    e.preventDefault();
    const clid = sessionStorage.getItem("clid");
    if (!clid) {
      toast.error("Collaborator ID not found. Please log in again.");
      return;
    }
    try {
      await axios.post("http://localhost:5000/collaborater/requirement", {
        title: reqTitle,
        description: reqDesc,
        budget: reqBudget,
        deadline: reqDeadline,
        category: reqCategory,
        collaborater_id: clid,
      });
      toast.success("Requirement posted successfully!");
      fetchRequirements();
      closeModal();
    } catch (err) {
      console.error("Failed to post requirement", err);
      toast.error("Error posting requirement.");
    }
  };

  const openModal = () => setShowModal(true);
  const closeModal = () => {
    setShowModal(false);
    setReqTitle(""); setReqDesc(""); setReqBudget(""); setReqDeadline(""); setReqCategory("");
  };

  const filteredCreators = creators.filter((c) =>
    c.creator_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.creator_tagline?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={styles.page}>
      <Toast toasts={toast.toasts} remove={toast.remove} />

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <div className={styles.heroBackground}>
          <img src="/statues3.png" alt="Classical sculpture" className={styles.heroImage} />
          <div className={styles.heroGradient} />
        </div>

        <div className={styles.heroContent}>
          <div className={styles.welcomeTag}>
            <span>✦ Hello, Collaborator</span>
          </div>

          <h1 className={styles.heroTitle}>
            Where Ideas
            <br />
            <span className={styles.titleEmphasis}>Become</span>
            <br />
            Creations
          </h1>

          <p className={styles.heroSubtitle}>
            Connect with visionary artists, share your creative ambitions, and
            bring extraordinary projects to life through meaningful collaboration.
          </p>

          <div className={styles.heroActions}>
            <div className={styles.searchWrapper}>
              <svg className={styles.searchIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder="Search creators, skills..."
                className={styles.search}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className={styles.primaryBtn} onClick={openModal}>
              <span>+</span> Post Requirement
            </button>
          </div>

          {/* Stat pills */}
          <div className={styles.statRow}>
            <div className={styles.statPill}><span className={styles.statNum}>{creators.length}</span> Creators</div>
            <div className={styles.statPill}><span className={styles.statNum}>{requirements.length}</span> Your Requests</div>
          </div>
        </div>
      </section>

      {/* ── FEATURED PROJECTS ── */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionEyebrow}>Your Work</p>
            <h2 className={styles.sectionTitle}>Featured Projects</h2>
          </div>
          <button className={styles.viewAllBtn} onClick={() => navigate("/Collaborator/collaborations")}>
            View All →
          </button>
        </div>

        <div className={styles.projectsGrid}>
          {requirements.length === 0 ? (
            <div className={styles.emptyInline}>
              <p>No projects posted yet.</p>
              <button className={styles.ghostBtn} onClick={openModal}>Post your first →</button>
            </div>
          ) : (
            requirements.slice(0, 3).map((project, idx) => (
              <div key={project._id || idx} className={styles.projectCard}>
                <div className={styles.projectCard_top}>
                  <span className={styles.projectStatus}>{project.status || "Open"}</span>
                </div>
                <h3 className={styles.projectTitle}>{project.title}</h3>
                <p className={styles.projectCategory}>{project.category}</p>
                <button className={styles.exploreBtn} onClick={() => navigate("/Collaborator/collaborations")}>
                  Explore →
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* ── BROWSE CREATORS ── */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionEyebrow}>Discover Talent</p>
            <h2 className={styles.sectionTitle}>Browse Creators</h2>
          </div>
          <div className={styles.filterTags}>
            <button className={`${styles.tag} ${styles.tagActive}`}>All</button>
            <button className={styles.tag}>Illustrators</button>
            <button className={styles.tag}>Photographers</button>
            <button className={styles.tag}>3D Artists</button>
          </div>
        </div>

        <div className={styles.creatorsGrid}>
          {filteredCreators.map((creator) => (
            <div key={creator._id} className={styles.creatorCard}>
              <div className={styles.creatorAvatarWrap}>
                {getImageUrl(creator.creator_avatar) ? (
                  <img
                    className={styles.creatorAvatar}
                    src={getImageUrl(creator.creator_avatar)}
                    alt={creator.creator_name}
                  />
                ) : (
                  <div className={styles.creatorAvatarFallback}>
                    {creator.creator_name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className={styles.creatorInfo}>
                <h3 className={styles.creatorName}>{creator.creator_name}</h3>
                <p className={styles.creatorRole}>{creator.type_id?.type_name}</p>
                <p className={styles.creatorSpecialty}>{creator.creator_tagline}</p>
              </div>
              <button className={styles.viewProfileBtn} onClick={() => navigate(`/creator/view/${creator._id}`)}>
                View Profile
              </button>
            </div>
          ))}
          {filteredCreators.length === 0 && (
            <p className={styles.emptyNote}>No creators found.</p>
          )}
        </div>
      </section>

      {/* ── YOUR REQUESTS ── */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionEyebrow}>Manage</p>
            <h2 className={styles.sectionTitle}>Your Requests</h2>
          </div>
          {requirements.length > 0 && (
            <button className={styles.primaryBtn} style={{ padding: "10px 22px", fontSize: 13 }} onClick={openModal}>
              + New
            </button>
          )}
        </div>

        <div className={styles.requestsContainer}>
          {requirements.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <h3 className={styles.emptyTitle}>No Active Requests</h3>
              <p className={styles.emptyText}>
                Begin your creative journey by posting your first requirement
                and connecting with talented creators.
              </p>
              <button className={styles.startBtn} onClick={openModal}>Get Started</button>
            </div>
          ) : (
            <div className={styles.projectsGrid}>
              {requirements.map((req) => (
                <div key={req._id} className={styles.projectCard}>
                  <div className={styles.projectCard_top}>
                    <span className={styles.projectStatus}>{req.status || "Open"}</span>
                  </div>
                  <h3 className={styles.projectTitle}>{req.title}</h3>
                  <p className={styles.projectDescClamped}>{req.description}</p>
                  <div className={styles.reqMetas}>
                    {req.budget && <span className={styles.metaTag}>₹{req.budget}</span>}
                    {req.deadline && !isNaN(new Date(req.deadline)) && (
                      <span className={styles.metaTag}>{new Date(req.deadline).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── MODAL ── */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={closeModal}>×</button>
            <p className={styles.modalEyebrow}>New Requirement</p>
            <h2 className={styles.modalTitle}>Create Requirement</h2>
            <p className={styles.modalSubtitle}>Describe your creative requirement and connect with artists.</p>

            <form className={styles.modalForm} onSubmit={handlePostRequirement}>
              <input
                className={styles.modalInput}
                placeholder="Project Title"
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
                required
              />

              <div className={styles.textareaWrap}>
                <textarea
                  className={styles.modalTextarea}
                  rows="4"
                  placeholder="Project Description"
                  value={reqDesc}
                  onChange={(e) => setReqDesc(e.target.value)}
                  required
                />
                <button type="button" onClick={rewriteRequirement} className={styles.aiBtn} disabled={aiLoading}>
                  {aiLoading ? <span className={styles.aiSpinner}>◌</span> : "✨"} {aiLoading ? "Improving..." : "Improve with AI"}
                </button>
              </div>

              <div className={styles.modalRow}>
                <input
                  className={styles.modalInput}
                  placeholder="Budget (₹)"
                  value={reqBudget}
                  onChange={(e) => setReqBudget(e.target.value)}
                />
                <input
                  type="date"
                  className={styles.modalInput}
                  value={reqDeadline}
                  onChange={(e) => setReqDeadline(e.target.value)}
                />
              </div>

              <select
                className={styles.modalInput}
                value={reqCategory}
                onChange={(e) => setReqCategory(e.target.value)}
                required
              >
                <option className={styles.modalselect}
                value="">Select Category</option>
                {categories.map((c, idx) => (
                  <option key={c._id || idx} value={c.type_name}>{c.type_name}</option>
                ))}
              </select>

              <button type="submit" className={styles.modalSubmit}>
                Post Requirement →
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CollaboratorHome;