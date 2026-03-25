import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import styles from "./CollaboratorCollaborations.module.css";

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

/* ── Confirm Dialog ── */
const ConfirmDialog = ({ msg, onConfirm, onCancel }) => (
  <div className={styles.modalOverlay} onClick={onCancel}>
    <div className={styles.modal} style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
      <p className={styles.modalEyebrow}>Confirm Action</p>
      <h2 className={styles.modalTitle} style={{ fontSize: 22 }}>{msg}</h2>
      <div className={styles.actionsRow} style={{ marginTop: 24 }}>
        <button className={styles.btnGhost} onClick={onCancel}>Cancel</button>
        <button className={styles.btnReject} onClick={onConfirm}>Delete</button>
      </div>
    </div>
  </div>
);

function CollaboratorCollaborations() {
  const navigate = useNavigate();
  const toast = useToast();

  const [postedCollabs, setPostedCollabs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [ongoing, setOngoing] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [requirements, setRequirements] = useState([]);
  const [createModal, setCreateModal] = useState(false);
  const [viewModal, setViewModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null); // stores reqId to delete

  const [newListing, setNewListing] = useState({
    title: "", details: "", category: "", estimateddate: "",
  });

  const [reqTitle, setReqTitle] = useState("");
  const [reqDesc, setReqDesc] = useState("");
  const [reqBudget, setReqBudget] = useState("");
  const [reqDeadline, setReqDeadline] = useState("");
  const [reqCategory, setReqCategory] = useState("");
  const [categories, setCategories] = useState([]);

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
    fetchData();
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
  const closeModal = () => setShowModal(false);

  const fetchData = async () => {
    const clid = sessionStorage.getItem("clid");
    if (!clid) return;
    try {
      const postsRes = await axios.get(`http://localhost:5000/api/collabs/collaborator/posts/${clid}`);
      setPostedCollabs(postsRes.data);

      const appRes = await axios.get(`http://localhost:5000/collabs/collaborator/applicants/${clid}`);
      setApplicants(appRes.data);

      const ongRes = await axios.get(`http://localhost:5000/api/collabs/collaborator/ongoing/${clid}`);
      setOngoing(ongRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRequirement = async (reqId) => {
    setConfirmDelete(reqId);
  };

  const confirmDeleteAction = async () => {
    try {
      await axios.delete(`http://localhost:5000/collaborater/requirment/${confirmDelete}`);
      setRequirements((prev) => prev.filter((req) => req._id !== confirmDelete));
      toast.success("Requirement deleted successfully.");
    } catch (err) {
      console.error("Delete failed", err);
      toast.error("Failed to delete requirement.");
    }
    setConfirmDelete(null);
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    const clid = sessionStorage.getItem("clid");
    if (!clid) return;
    try {
      await axios.post("http://localhost:5000/collaborater/requirement", {
        collaborater_id: clid,
        title: newListing.title,
        description: newListing.details,
        deadline: newListing.estimateddate,
        category: newListing.category,
      });
      toast.success("Listing published successfully!");
      setCreateModal(false);
      setNewListing({ title: "", details: "", category: "", estimateddate: "" });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to publish listing.");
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

  const filteredPosts = postedCollabs
    .filter((p) => {
      const term = searchTerm.toLowerCase();
      return (
        p.requirement_title?.toLowerCase().includes(term) ||
        p.category?.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term)
      );
    })
    .filter((p) => categoryFilter === "All" ? true : p.category === categoryFilter);

  return (
    <div className={styles.page}>
      <Toast toasts={toast.toasts} remove={toast.remove} />

      {/* Confirm delete dialog */}
      {confirmDelete && (
        <ConfirmDialog
          msg="Are you sure you want to delete this requirement?"
          onConfirm={confirmDeleteAction}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {/* Ambient orbs */}
      <div className={styles.orb1} />
      <div className={styles.orb2} />

      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroLeft}>
          <p className={styles.heroEyebrow}>Collaborator Dashboard</p>
          <h1 className={styles.heroTitle}>YOUR COLLABORATIONS</h1>
          <p className={styles.heroSubtitle}>Manage your posted projects and review creator applications.</p>
        </div>

        <div className={styles.heroRight}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>⌕</span>
            <input
              type="text"
              placeholder="Search projects..."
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
            {categories.map((c, idx) => (
              <option key={c._id || idx} value={c.type_name}>{c.type_name}</option>
            ))}
          </select>

          <button className={styles.btnPrimary} onClick={() => setCreateModal(true)}>
            + New Listing
          </button>
        </div>
      </div>

      {/* Your Requests */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Your Requests</h2>
          <span className={styles.sectionCount}>{requirements.length}</span>
        </div>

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
            <p className={styles.emptyText}>Begin your creative journey by posting your first requirement and connecting with talented creators.</p>
            <button className={styles.btnPrimary} onClick={openModal}>Get Started</button>
          </div>
        ) : (
          <div className={styles.grid}>
            {requirements.map((req, i) => (
              <div key={req._id} className={`${styles.card} ${styles.cardAccent}`} style={{ animationDelay: `${i * 0.07}s` }}>
                <div className={styles.cardTop}>
                  <span className={styles.tag}>{req.status || "Active"}</span>
                  <span className={styles.cardGlow} />
                </div>
                <h3 className={styles.cardTitle}>{req.title}</h3>
                <p className={styles.descClamped}>{req.description}</p>
                <div className={styles.modalMetas} style={{ marginTop: 12 }}>
                  {req.budget && <span className={styles.modalTag}>₹{req.budget}</span>}
                  {req.deadline && !isNaN(new Date(req.deadline)) && (
                    <span className={styles.modalTag}>{new Date(req.deadline).toLocaleDateString()}</span>
                  )}
                </div>
                <div className={styles.actionsRow}>
                  <button className={styles.btnReject} onClick={() => handleDeleteRequirement(req._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Applicants */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Applicants</h2>
          <span className={styles.sectionCount}>{applicants.length}</span>
        </div>

        <div className={styles.grid}>
          {applicants.map((req, i) => (
            <div key={req._id} className={`${styles.card} ${styles.cardBeige}`} style={{ animationDelay: `${i * 0.07}s` }}>
              <h3 className={styles.cardTitle}>{req.creator_id?.creator_name || "Unknown Creator"}</h3>
              <p className={styles.creator}>✦ Applying for: {req.requirement_id?.title}</p>
              <p className={styles.desc}>{req.message}</p>
              <div className={styles.actionsRow}>
                <button className={styles.btnGhost} onClick={() => {
                  if (req.creator_id?._id) navigate(`/creator/view/${req.creator_id._id}`);
                }}>Profile</button>
                <button className={styles.btnAccept} onClick={() => handleRespond(req._id, "Accepted")}>Accept</button>
                <button className={styles.btnReject} onClick={() => handleRespond(req._id, "Rejected")}>Reject</button>
              </div>
            </div>
          ))}
          {applicants.length === 0 && <p className={styles.empty}>No new applicants right now.</p>}
        </div>
      </section>

      {/* Ongoing */}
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
              <h3 className={styles.cardTitle}>{item.requirement_id?.requirement_title || "Direct Collab"}</h3>
              <p className={styles.creator}>✦ With {item.creator_id?.creator_name}</p>
              <div className={styles.actionsRow}>
                <button className={styles.btnGhost} onClick={() => setViewModal({
                  title: item.requirement_id?.requirement_title || "Direct",
                  desc: "Accepted collaboration with " + item.creator_id?.creator_name,
                })}>Details</button>
                <button className={styles.btnGhost} onClick={() => navigate(`/collaborator/workshop/${item._id}`)}>Workshop</button>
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
            <p className={styles.modalEyebrow}>Collaboration Details</p>
            <h2 className={styles.modalTitle}>{viewModal.title || viewModal.name}</h2>
            <p className={styles.modalBody}>{viewModal.desc || viewModal.message}</p>
            <div className={styles.actionsRow}>
              <button className={styles.btnGhost} onClick={() => setViewModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Create Listing Modal */}
      {createModal && (
        <div className={styles.modalOverlay} onClick={() => setCreateModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={() => setCreateModal(false)}>×</button>
            <p className={styles.modalEyebrow}>New Listing</p>
            <h2 className={styles.modalTitle}>Create Collaboration Listing</h2>
            <form className={styles.modalForm} onSubmit={handleCreateListing}>
              <input
                className={styles.modalInput}
                placeholder="Project Title"
                required
                value={newListing.title}
                onChange={(e) => setNewListing({ ...newListing, title: e.target.value })}
              />
              <textarea
                className={styles.modalInput}
                rows="4"
                required
                placeholder="Describe the collaboration, expectations, timeline..."
                value={newListing.details}
                onChange={(e) => setNewListing({ ...newListing, details: e.target.value })}
              />
              <select
                className={styles.modalInput}
                value={newListing.category}
                onChange={(e) => setNewListing({ ...newListing, category: e.target.value })}
                required
              >
                <option value="">Select Category</option>
                {categories.map((c, idx) => (
                  <option key={c._id || idx} value={c.type_name}>{c.type_name}</option>
                ))}
              </select>
              <input
                className={styles.modalInput}
                placeholder="Timeline / Deadline"
                value={newListing.estimateddate}
                onChange={(e) => setNewListing({ ...newListing, estimateddate: e.target.value })}
              />
              <button type="submit" className={styles.btnPrimary} style={{ alignSelf: "flex-start" }}>
                Publish Listing →
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Post Requirement Modal */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={closeModal}>×</button>
            <p className={styles.modalEyebrow}>New Requirement</p>
            <h2 className={styles.modalTitle}>Create Requirement</h2>
            <p className={styles.modalBody} style={{ marginBottom: 4 }}>Describe your creative requirement and connect with artists.</p>
            <form className={styles.modalForm} onSubmit={handlePostRequirement}>
              <input
                className={styles.modalInput}
                placeholder="Project Title"
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
                required
              />
              <textarea
                className={styles.modalInput}
                rows="4"
                placeholder="Project Description"
                value={reqDesc}
                onChange={(e) => setReqDesc(e.target.value)}
                required
              />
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
                <option value="">Select Category</option>
                {categories.map((c, idx) => (
                  <option key={c._id || idx} value={c.type_name}>{c.type_name}</option>
                ))}
              </select>
              <button type="submit" className={styles.btnPrimary} style={{ alignSelf: "flex-start" }}>
                Post Requirement →
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CollaboratorCollaborations;