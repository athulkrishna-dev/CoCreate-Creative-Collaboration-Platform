// CreatorCollaborations.jsx (React + Vite, JavaScript)
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import styles from "./CreatorCollaborations.module.css";

/* ── Toast Notification System ── */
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

function CreatorCollaborations() {
  const navigate = useNavigate();
  const toast = useToast();

  const [availableCollabs, setAvailableCollabs] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [ongoing, setOngoing] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [applyModal, setApplyModal] = useState(null);
  const [message, setMessage] = useState("");
  const [viewModal, setViewModal] = useState(null);

  useEffect(() => {
    fetchCategories();
    fetchData();
  }, []);

  const fetchData = async () => {
    const crid = sessionStorage.getItem("crid");
    if (!crid) return;
    try {
      const avRes = await axios.get("http://localhost:5000/collabs/available");
      setAvailableCollabs(avRes.data);

      const inRes = await axios.get(`http://localhost:5000/collabs/creator/requests/${crid}`);
      setIncomingRequests(inRes.data);
    } catch (err) {
      console.error(err);
    }

    const ongRes = await axios.get(`http://localhost:5000/api/collabs/creator/ongoing/${crid}`);
    setOngoing(ongRes.data);
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://localhost:5000/collabs/categories");
      setCategories(res.data);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  const handleApply = async () => {
    const crid = sessionStorage.getItem("crid");
    if (!crid || !applyModal) return;
    try {
      await axios.post("http://localhost:5000/collabs/apply", {
        type: "Application",
        requirement_id: applyModal._id,
        creator_id: crid,
        collaborater_id: applyModal.collaborater_id._id,
        message: message || "I am interested in this collaboration.",
      });
      toast.success("Application sent successfully!");
      setApplyModal(null);
      setMessage("");
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to send application.");
      console.error(err);
    }
  };

  const handleRespond = async (requestId, status) => {
    try {
      await axios.put(`http://localhost:5000/api/collabs/respond/${requestId}`, { status });
      toast.success(`Request ${status.toLowerCase()} successfully.`);
      fetchData();
    } catch (err) {
      toast.error("Action failed. Please try again.");
      console.error(err);
    }
  };

  const filteredCollabs = availableCollabs
    .filter((c) => c.title && c.description)
    .filter(
      (c) =>
        c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((c) => (categoryFilter === "All" ? true : c.category === categoryFilter));

  return (
    <div className={styles.page}>
      <Toast toasts={toast.toasts} remove={toast.remove} />

      {/* Ambient background orbs */}
      <div className={styles.orb1} />
      <div className={styles.orb2} />

      {/* Hero Header */}
      <div className={styles.hero}>
        <div className={styles.heroLeft}>
          <p className={styles.heroEyebrow}>Creator Dashboard</p>
          <h1 className={styles.heroTitle}>COLLABORATIONS</h1>
          <p className={styles.heroSubtitle}>Discover projects and manage incoming requests.</p>
        </div>

        <div className={styles.heroRight}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>⌕</span>
            <input
              type="text"
              placeholder="Search collaborations..."
              className={styles.search}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className={styles.filter}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Available Collaborations */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Available</h2>
          <span className={styles.sectionCount}>{filteredCollabs.length}</span>
        </div>

        <div className={styles.grid}>
          {filteredCollabs.map((item, i) => (
            <div key={item._id} className={styles.card} style={{ animationDelay: `${i * 0.07}s` }}>
              <div className={styles.cardTop}>
                <span className={styles.tag}>{item.deadline}</span>
                <span className={styles.cardGlow} />
              </div>
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.creator}>✦ {item.collaborater_id?.collaborater_name}</p>
              <p className={styles.desc}>{item.details}</p>

              <div className={styles.actionsRow}>
                <button className={styles.btnGhost} onClick={() => {
                  if (item.collaborater_id?._id) navigate(`/Collaborator/view/${item.collaborater_id._id}`);
                }}>Profile</button>
                <button className={styles.btnGhost} onClick={() => setViewModal(item)}>Details</button>
                <button className={styles.btnPrimary} onClick={() => setApplyModal(item)}>Apply →</button>
              </div>
            </div>
          ))}
          {filteredCollabs.length === 0 && (
            <p className={styles.empty}>No available collaborations at this time.</p>
          )}
        </div>
      </section>

      {/* Incoming Requests */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Incoming Requests</h2>
          <span className={styles.sectionCount}>{incomingRequests.length}</span>
        </div>

        <div className={styles.grid}>
          {incomingRequests.map((req, i) => (
            <div key={req._id} className={`${styles.card} ${styles.cardAccent}`} style={{ animationDelay: `${i * 0.07}s` }}>
              <h3 className={styles.cardTitle}>{req.collaborater_id?.collaborater_name}</h3>
              <p className={styles.desc}>{req.message}</p>

              <div className={styles.actionsRow}>
                <button className={styles.btnGhost} onClick={() => {
                  if (req.collaborater_id?._id) navigate(`/Collaborator/view/${req.collaborater_id._id}`);
                }}>Profile</button>
                <button className={styles.btnAccept} onClick={() => handleRespond(req._id, "Accepted")}>Accept</button>
                <button className={styles.btnReject} onClick={() => handleRespond(req._id, "Rejected")}>Reject</button>
              </div>
            </div>
          ))}
          {incomingRequests.length === 0 && <p className={styles.empty}>No pending requests.</p>}
        </div>
      </section>

      {/* Ongoing Collaborations */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Ongoing</h2>
          <span className={styles.sectionCount}>{ongoing.length}</span>
        </div>

        <div className={styles.grid}>
          {ongoing.map((item, i) => (
            <div key={item._id} className={`${styles.card} ${styles.cardOngoing}`} style={{ animationDelay: `${i * 0.07}s` }}>
              <div className={styles.cardTop}>
                <span className={styles.tagOngoing}>{item.status}</span>
              </div>
              <h3 className={styles.cardTitle}>{item.requirement_id?.title || "Direct Collaboration"}</h3>
              <p className={styles.creator}>✦ With {item.collaborater_id?.collaborater_name}</p>

              <div className={styles.actionsRow}>
                <button className={styles.btnGhost} onClick={() => {
                  if (item.collaborater_id?._id) navigate(`/Collaborator/view/${item.collaborater_id._id}`);
                }}>Profile</button>
                <button className={styles.btnGhost} onClick={() => setViewModal(item)}>Details</button>
                <button className={styles.btnGhost} onClick={() => navigate(`/creator/workshop/${item._id}`)}>Workshop</button>
                <button className={styles.btnAccept} onClick={() => handleRespond(item._id, "Completed")}>Complete ✓</button>
              </div>
            </div>
          ))}
          {ongoing.length === 0 && <p className={styles.empty}>No ongoing collaborations right now.</p>}
        </div>
      </section>

      {/* View Modal */}
      {viewModal && (
        <div className={styles.modalOverlay} onClick={() => setViewModal(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setViewModal(null)}>×</button>
            <p className={styles.modalEyebrow}>Project Details</p>
            <h2 className={styles.modalTitle}>{viewModal.title}</h2>
            <p className={styles.modalMeta}>By {viewModal.collaborater_id?.collaborater_name}</p>
            <p className={styles.modalBody}>{viewModal.description}</p>
            <div className={styles.modalMetas}>
              <span className={styles.modalTag}>₹{viewModal.budget}</span>
              <span className={styles.modalTag}>{new Date(viewModal.deadline).toLocaleDateString()}</span>
            </div>
            <div className={styles.actionsRow}>
              <button className={styles.btnGhost} onClick={() => setViewModal(null)}>Close</button>
              <button className={styles.btnPrimary} onClick={() => { setApplyModal(viewModal); setViewModal(null); }}>Apply →</button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {applyModal && (
        <div className={styles.modalOverlay} onClick={() => setApplyModal(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setApplyModal(null)}>×</button>
            <p className={styles.modalEyebrow}>Send Application</p>
            <h2 className={styles.modalTitle}>{applyModal.title}</h2>
            <textarea
              className={styles.modalInput}
              rows="4"
              placeholder="Why are you a good fit for this project?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <div className={styles.actionsRow}>
              <button className={styles.btnGhost} onClick={() => setApplyModal(null)}>Cancel</button>
              <button className={styles.btnPrimary} onClick={handleApply}>Send Application →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreatorCollaborations;