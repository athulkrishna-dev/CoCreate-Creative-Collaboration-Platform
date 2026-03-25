import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import styles from "./CreatorProfile.module.css";

export default function CreatorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const loggedInId = sessionStorage.getItem("crid");
  const profileId = id ? id : loggedInId;
  const isOwner = profileId === loggedInId;

  const collaboratorId = sessionStorage.getItem("clid");
  const isCollaboratorViewing = collaboratorId && !isOwner;

  const [data, setData] = useState({
    name: "",
    title: "",
    location: "",
    tagline: "",
    bio: "",
    categories: [],
    stats: [
      { label: "Artworks", value: "0" },
      { label: "Collaborations", value: "0" },
      { label: "Profile Views", value: "0" },
      { label: "Years Active", value: "0" },
    ],
    skills: [],
    portfolio: [],
    collaborations: [],
    socials: [],
    avatarInitials: "",
    avatarImage: null,
    contact: {
      eyebrow: "OPEN TO COLLABORATION",
      headingLine1: "Let's make",
      headingLine2: "something dark.",
      primaryLabel: "SEND A MESSAGE",
      secondaryLabel: "VIEW FULL GALLERY",
    },
  });

  const [activeTab, setActiveTab] = useState("all");
  const [modal, setModal] = useState(null);

  const [draftIdentity, setDraftIdentity] = useState({});
  const [draftBio, setDraftBio] = useState({});
  const [draftPortfolio, setDraftPortfolio] = useState({});
  const [draftContact, setDraftContact] = useState({});
  const [draftAvatarFile, setDraftAvatarFile] = useState(null);
  const [reportData, setReportData] = useState({ title: "", message: "" });

  // ── BACKEND: unchanged ──
  const submitReport = async () => {
    try {
      await axios.post("http://localhost:5000/report", {
        complaint_title: reportData.title,
        complaint_content: reportData.message,
        creator_id: profileId,
        reporter_role: "collaborator",
        reporter_id: collaboratorId,
      });
      alert("Report submitted");
      setModal(null);
    } catch (err) {
      alert("Failed to submit report");
    }
  };

  useEffect(() => {
    if (!profileId) return;

    axios
      .get(`http://localhost:5000/creator/profile/${profileId}`)
      .then((res) => {
        const c = res.data;
        setData((prev) => ({
          ...prev,
          name: c.creator_name || "",
          title: c.creator_title || "",
          location: c.creator_location || "",
          tagline: c.creator_tagline || "",
          bio: c.creator_bio || "",
          categories: c.creator_categories || [],
          skills: c.creator_skills || [],
          socials: c.creator_socials || [],
          contact:
            c.creator_contact_info &&
            Object.keys(c.creator_contact_info).length > 0
              ? c.creator_contact_info
              : prev.contact,
          avatarImage: c.creator_avatar
            ? `http://localhost:5000${c.creator_avatar}`
            : null,
          avatarInitials: c.creator_name
            ? c.creator_name.substring(0, 2).toUpperCase()
            : "",
        }));
      })
      .catch((err) => console.error("Error fetching creator profile:", err));

    axios
      .get(`http://localhost:5000/creator/artworks/${profileId}`)
      .then((res) => {
        setData((prev) => ({ ...prev, portfolio: res.data || [] }));
      })
      .catch((err) => console.error("Error fetching artworks:", err));

    axios
      .get(`http://localhost:5000/api/collabs/creator/completed/${profileId}`)
      .then((res) => {
        const formatted = res.data.map((c) => ({
          title: c.requirement_id?.title || "Direct Collaboration",
          partner: c.collaborater_id?.collaborater_name || "Collaborator",
          year: new Date(c.updatedAt).getFullYear(),
          status: "Completed",
        }));
        setData((prev) => ({ ...prev, collaborations: formatted }));
      })
      .catch((err) =>
        console.error("Error fetching completed collaborations:", err)
      );
  }, [profileId]);

  // ── UI HELPERS ──
  function ModalClose({ onClick }) {
    return (
      <button className={styles.modalClose} onClick={onClick}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    );
  }

  function EditTrigger({ onClick, label }) {
    return (
      <button className={styles.editTrigger} onClick={onClick} title={label}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        <span>{label}</span>
      </button>
    );
  }

  // ── BACKEND: save/open handlers unchanged ──
  const sendDirectRequest = async () => {
    const clid = sessionStorage.getItem("clid");
    try {
      await axios.post("http://localhost:5000/collabs/direct-request", {
        creator_id: profileId,
        collaborater_id: clid,
        message: "I would like to collaborate with you.",
      });
      alert("Request sent successfully!");
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to send request");
    }
  };

  const openIdentity = () => {
    setDraftIdentity({
      name: data.name,
      title: data.title,
      location: data.location,
      categories: [...data.categories],
      socials: data.socials.map((s) => ({ ...s })),
      avatarInitials: data.avatarInitials,
      avatarImage: data.avatarImage,
    });
    setModal("identity");
  };

  const openBio = () => {
    setDraftBio({
      tagline: data.tagline,
      bio: data.bio,
      skills: data.skills.map((s) => ({ ...s })),
    });
    setModal("bio");
  };

  const openPortfolio = (id) => {
    const work = data.portfolio.find((p) => p.id === id);
    setDraftPortfolio({ ...work });
    setModal(`portfolio:${id}`);
  };

  const openContact = () => {
    setDraftContact({ ...data.contact });
    setModal("contact");
  };

  const closeModal = () => setModal(null);

  const saveIdentity = async () => {
    if (!isOwner) return;
    setData((d) => ({ ...d, ...draftIdentity }));
    const creatorId = sessionStorage.getItem("crid");
    if (creatorId) {
      const formData = new FormData();
      formData.append("creator_name", draftIdentity.name);
      formData.append("creator_title", draftIdentity.title);
      formData.append("creator_location", draftIdentity.location);
      formData.append("creator_categories", JSON.stringify(draftIdentity.categories));
      formData.append("creator_socials", JSON.stringify(draftIdentity.socials));
      if (draftAvatarFile) formData.append("avatar", draftAvatarFile);
      try {
        const res = await axios.put(
          `http://localhost:5000/creator/profile/${creatorId}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        if (res.data.creator_avatar) {
          setData((d) => ({
            ...d,
            avatarImage: `http://localhost:5000${res.data.creator_avatar}`,
          }));
        }
      } catch (err) {
        console.error("Failed to update identity", err);
      }
    }
    closeModal();
  };

  const saveBio = async () => {
    if (!isOwner) return;
    setData((d) => ({ ...d, ...draftBio }));
    const creatorId = sessionStorage.getItem("crid");
    if (creatorId) {
      try {
        await axios.put(`http://localhost:5000/creator/profile/${creatorId}`, {
          creator_tagline: draftBio.tagline,
          creator_bio: draftBio.bio,
          creator_skills: JSON.stringify(draftBio.skills),
        });
      } catch (err) {
        console.error("Failed to update bio", err);
      }
    }
    closeModal();
  };

  const savePortfolio = () => {
    if (!isOwner) return;
    setData((d) => ({
      ...d,
      portfolio: d.portfolio.map((p) =>
        p.id === draftPortfolio.id ? { ...draftPortfolio } : p
      ),
    }));
    closeModal();
  };

  const saveContact = async () => {
    if (!isOwner) return;
    setData((d) => ({ ...d, contact: { ...draftContact } }));
    const creatorId = sessionStorage.getItem("crid");
    if (creatorId) {
      try {
        await axios.put(`http://localhost:5000/creator/profile/${creatorId}`, {
          creator_contact_info: JSON.stringify(draftContact),
        });
      } catch (err) {
        console.error("Failed to update contact info", err);
      }
    }
    closeModal();
  };

  const updateSocial = (i, field, val) => {
    const arr = [...draftIdentity.socials];
    arr[i] = { ...arr[i], [field]: val };
    setDraftIdentity((d) => ({ ...d, socials: arr }));
  };
  const addSocial = () =>
    setDraftIdentity((d) => ({
      ...d,
      socials: [...d.socials, { label: "", handle: "" }],
    }));
  const removeSocial = (i) =>
    setDraftIdentity((d) => ({
      ...d,
      socials: d.socials.filter((_, idx) => idx !== i),
    }));

  const updateCategory = (i, val) => {
    const arr = [...draftIdentity.categories];
    arr[i] = val;
    setDraftIdentity((d) => ({ ...d, categories: arr }));
  };
  const addCategory = () =>
    setDraftIdentity((d) => ({ ...d, categories: [...d.categories, ""] }));
  const removeCategory = (i) =>
    setDraftIdentity((d) => ({
      ...d,
      categories: d.categories.filter((_, idx) => idx !== i),
    }));

  const updateSkill = (i, field, val) => {
    const arr = [...draftBio.skills];
    arr[i] = { ...arr[i], [field]: val };
    setDraftBio((d) => ({ ...d, skills: arr }));
  };

  const handlePortfolioImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) =>
      setDraftPortfolio((d) => ({ ...d, image: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleAvatarImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setDraftAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) =>
      setDraftIdentity((d) => ({ ...d, avatarImage: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const filteredPortfolio =
    activeTab === "all"
      ? data.portfolio
      : data.portfolio.filter((p) =>
          p.category?.toLowerCase().includes(activeTab)
        );

  // ── unique categories for filter tabs ──
  const categoryTabs = [
    "all",
    ...new Set(data.portfolio.map((p) => p.category?.toLowerCase()).filter(Boolean)),
  ].slice(0, 5);

  return (
    <div className={styles.page}>
      <div className={styles.grain} />

      {/* ── MASTHEAD ── */}
      <header className={styles.masthead}>
        <span className={styles.mastheadLeft}>CREATOR PROFILE</span>
        <span className={styles.mastheadTitle}>CoCreate</span>
        <span className={styles.mastheadRight}>
          {isOwner ? "YOUR PROFILE" : isCollaboratorViewing ? "VIEWING AS COLLABORATOR" : ""}
        </span>
      </header>

      {/* ── HERO SPREAD ── */}
      <section className={styles.heroSpread}>

        {/* LEFT — IDENTITY */}
        <div className={styles.identityCol}>
          {isOwner && <EditTrigger onClick={openIdentity} label="Edit Identity" />}

          <div className={styles.avatarFrame}>
            <div className={styles.avatarInner}>
              {data.avatarImage ? (
                <img src={data.avatarImage} alt="avatar" className={styles.avatarImg} />
              ) : (
                <div className={styles.avatarInitials}>{data.avatarInitials}</div>
              )}
              <div className={styles.avatarScanline} />
            </div>
            <div className={styles.avatarLabel}>SUBJECT</div>
          </div>

          <div className={styles.nameBlock}>
            <p className={styles.nameLabel}>KNOWN AS</p>
            <h1 className={styles.creatorName}>{data.name}</h1>
            <p className={styles.creatorTitle}>{data.title}</p>
          </div>

          {data.location && (
            <div className={styles.locationTag}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {data.location}
            </div>
          )}

          {data.categories.length > 0 && (
            <div className={styles.categoriesRow}>
              {data.categories.map((cat, i) => (
                <span key={i} className={styles.categoryPill}>{cat}</span>
              ))}
            </div>
          )}

          <div className={styles.statsGrid}>
            {data.stats.map((s, i) => (
              <div key={i} className={styles.statItem}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
            ))}
          </div>

          {data.socials.length > 0 && (
            <div className={styles.socialsBlock}>
              <p className={styles.socialsLabel}>REACH</p>
              {data.socials.map((s, i) => (
                <div key={i} className={styles.socialRow}>
                  <span className={styles.socialPlatform}>{s.label}</span>
                  <span className={styles.socialHandle}>{s.handle}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT — EDITORIAL */}
        <div className={styles.editorialCol}>
          {isOwner && <EditTrigger onClick={openBio} label="Edit Bio & Skills" />}

          {data.tagline && (
            <div className={styles.taglineBlock}>
              <span className={styles.openQuote}>"</span>
              <blockquote className={styles.tagline}>{data.tagline}</blockquote>
            </div>
          )}

          {data.bio && (
            <>
              <div className={styles.dividerRule}>
                <span className={styles.dividerText}>BIOGRAPHY</span>
              </div>
              <p className={styles.bioText}>{data.bio}</p>
            </>
          )}

          {data.skills.length > 0 && (
            <>
              <div className={styles.dividerRule}>
                <span className={styles.dividerText}>CRAFT & EXPERTISE</span>
              </div>
              <div className={styles.skillsList}>
                {data.skills.map((skill, i) => (
                  <div key={i} className={styles.skillRow}>
                    <div className={styles.skillMeta}>
                      <span className={styles.skillName}>{skill.name}</span>
                      <span className={styles.skillPct}>{skill.level}%</span>
                    </div>
                    <div className={styles.skillTrack}>
                      <div
                        className={styles.skillFill}
                        style={{ "--fill": `${skill.level}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── PORTFOLIO ── */}
      <section className={styles.section}>
        <div className={styles.sectionMasthead}>
          <div className={styles.sectionRule} />
          <h2 className={styles.sectionHeading}>PORTFOLIO</h2>
          <div className={styles.sectionRule} />
        </div>

        <div className={styles.filterRow}>
          {categoryTabs.map((tab) => (
            <button
              key={tab}
              className={`${styles.filterBtn} ${activeTab === tab ? styles.filterActive : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>

        <div className={styles.portfolioGrid}>
          {filteredPortfolio.length === 0 ? (
            <div className={styles.emptyState}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <rect x="3" y="3" width="18" height="18" rx="1" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <p>No artworks yet</p>
            </div>
          ) : (
            filteredPortfolio.map((work, i) => (
              <div
                key={work.id}
                className={`${styles.portfolioCard} ${i === 0 ? styles.cardFeatured : ""}`}
              >
                <div className={styles.portfolioImg}>
                  {work.image ? (
                    <img
                      src={`http://localhost:5000${work.image}`}
                      alt={work.title}
                      className={styles.portfolioImgFile}
                    />
                  ) : (
                    <div className={styles.portfolioImgInner}>
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                        <rect x="3" y="3" width="18" height="18" rx="1" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                    </div>
                  )}
                  <div className={styles.portfolioOverlay}>
                    <button
                      className={styles.viewBtn}
                      onClick={() => navigate(`/Creator/artwork/${work.id}`)}
                    >
                      VIEW WORK
                    </button>
                    {isOwner && (
                      <button
                        className={styles.editWorkBtn}
                        onClick={() => openPortfolio(work.id)}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        EDIT
                      </button>
                    )}
                  </div>
                </div>
                <div className={styles.portfolioMeta}>
                  <span className={styles.portfolioYear}>
                    {work.year || (work.date ? new Date(work.date).getFullYear() : "")}
                  </span>
                  <h3 className={styles.portfolioTitle}>{work.title}</h3>
                  <p className={styles.portfolioCategory}>{work.category}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* ── COLLABORATIONS ── */}
      <section className={styles.section}>
        <div className={styles.sectionMasthead}>
          <div className={styles.sectionRule} />
          <h2 className={styles.sectionHeading}>COLLABORATION DOSSIER</h2>
          <div className={styles.sectionRule} />
        </div>

        {data.collaborations.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No completed collaborations yet</p>
          </div>
        ) : (
          <div className={styles.collabList}>
            {data.collaborations.map((col, i) => (
              <div key={i} className={styles.collabRow}>
                <span className={styles.collabIndex}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className={styles.collabMain}>
                  <h3 className={styles.collabTitle}>{col.title}</h3>
                  <p className={styles.collabPartner}>with {col.partner}</p>
                </div>
                <span className={styles.collabYear}>{col.year}</span>
                <span
                  className={`${styles.collabStatus} ${
                    col.status === "In Progress" ? styles.statusActive : styles.statusDone
                  }`}
                >
                  {col.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── CONTACT STRIP ── */}
      <section className={styles.contactStrip}>
        {isOwner && (
          <EditTrigger onClick={openContact} label="Edit Contact Section" />
        )}

        <div className={styles.contactLeft}>
          <p className={styles.contactEyebrow}>{data.contact.eyebrow}</p>
          <h2 className={styles.contactHeading}>
            {data.contact.headingLine1}
            <br />
            <em>{data.contact.headingLine2}</em>
          </h2>
        </div>

        <div className={styles.contactRight}>
          {/* SEND REQUEST — only collaborators */}
          {isCollaboratorViewing && (
            <button className={styles.contactBtn} onClick={sendDirectRequest}>
              <span>SEND REQUEST</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          )}

          {/* REPORT — only collaborators, never the creator */}
          {isCollaboratorViewing && (
            <button
              className={styles.reportBtn}
              onClick={() => setModal("report")}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              REPORT
            </button>
          )}
        </div>
      </section>

      {/* ════════════════════════════
          MODALS
      ════════════════════════════ */}

      {/* MODAL 1 — IDENTITY */}
      {modal === "identity" && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modalPanel} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>EDIT</p>
            <h2 className={styles.modalHeading}>Identity & Presence</h2>
            <div className={styles.modalScroll}>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>PROFILE PHOTO</label>
                <div className={styles.avatarUploadRow}>
                  <div className={styles.avatarPreview}>
                    {draftIdentity.avatarImage ? (
                      <img src={draftIdentity.avatarImage} alt="preview" className={styles.avatarImg} />
                    ) : (
                      <span className={styles.avatarInitialsLg}>{draftIdentity.avatarInitials}</span>
                    )}
                    <div className={styles.avatarScanline} />
                  </div>
                  <div className={styles.avatarUploadMeta}>
                    <label className={styles.uploadFileBtn}>
                      UPLOAD PHOTO
                      <input type="file" accept="image/*" onChange={handleAvatarImage} hidden />
                    </label>
                    <div className={styles.modalSection} style={{ marginBottom: 0 }}>
                      <label className={styles.modalLabel}>INITIALS (fallback)</label>
                      <input
                        className={styles.modalInput}
                        value={draftIdentity.avatarInitials}
                        maxLength={3}
                        onChange={(e) =>
                          setDraftIdentity((d) => ({
                            ...d,
                            avatarInitials: e.target.value.toUpperCase(),
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>FULL NAME</label>
                <input
                  className={styles.modalInput}
                  value={draftIdentity.name}
                  onChange={(e) => setDraftIdentity((d) => ({ ...d, name: e.target.value }))}
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>TITLE / ROLE</label>
                <input
                  className={styles.modalInput}
                  value={draftIdentity.title}
                  onChange={(e) => setDraftIdentity((d) => ({ ...d, title: e.target.value }))}
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>LOCATION</label>
                <input
                  className={styles.modalInput}
                  value={draftIdentity.location}
                  onChange={(e) => setDraftIdentity((d) => ({ ...d, location: e.target.value }))}
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>CATEGORIES</label>
                {draftIdentity.categories?.map((cat, i) => (
                  <div key={i} className={styles.modalRowInline}>
                    <input
                      className={styles.modalInput}
                      value={cat}
                      placeholder="e.g. Illustration"
                      onChange={(e) => updateCategory(i, e.target.value)}
                    />
                    <button className={styles.removeBtn} onClick={() => removeCategory(i)}>×</button>
                  </div>
                ))}
                <button className={styles.addRowBtn} onClick={addCategory}>+ Add Category</button>
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>SOCIAL LINKS</label>
                {draftIdentity.socials?.map((s, i) => (
                  <div key={i} className={styles.modalRowInline}>
                    <input
                      className={styles.modalInput}
                      value={s.label}
                      placeholder="Platform"
                      onChange={(e) => updateSocial(i, "label", e.target.value)}
                      style={{ flex: "0 0 100px" }}
                    />
                    <input
                      className={styles.modalInput}
                      value={s.handle}
                      placeholder="Handle / URL"
                      onChange={(e) => updateSocial(i, "handle", e.target.value)}
                    />
                    <button className={styles.removeBtn} onClick={() => removeSocial(i)}>×</button>
                  </div>
                ))}
                <button className={styles.addRowBtn} onClick={addSocial}>+ Add Link</button>
              </div>

            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={saveIdentity}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2 — BIO & SKILLS */}
      {modal === "bio" && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modalPanel} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>EDIT</p>
            <h2 className={styles.modalHeading}>Bio & Expertise</h2>
            <div className={styles.modalScroll}>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>SIGNATURE TAGLINE</label>
                <input
                  className={styles.modalInput}
                  value={draftBio.tagline}
                  onChange={(e) => setDraftBio((d) => ({ ...d, tagline: e.target.value }))}
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>BIOGRAPHY</label>
                <textarea
                  className={styles.modalTextarea}
                  rows={8}
                  value={draftBio.bio}
                  onChange={(e) => setDraftBio((d) => ({ ...d, bio: e.target.value }))}
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>SKILLS & PROFICIENCY</label>
                {draftBio.skills?.map((skill, i) => (
                  <div key={i} className={styles.skillEditRow}>
                    <input
                      className={styles.modalInput}
                      value={skill.name}
                      placeholder="Skill name"
                      onChange={(e) => updateSkill(i, "name", e.target.value)}
                    />
                    <div className={styles.levelWrapper}>
                      <input
                        type="range" min="0" max="100"
                        value={skill.level}
                        onChange={(e) => updateSkill(i, "level", Number(e.target.value))}
                        className={styles.levelSlider}
                      />
                      <span className={styles.levelNum}>{skill.level}%</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={saveBio}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3 — PORTFOLIO CARD */}
      {modal && modal.startsWith("portfolio:") && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modalPanel} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>EDIT ARTWORK</p>
            <h2 className={styles.modalHeading}>{draftPortfolio.title || "Untitled Work"}</h2>
            <div className={styles.modalScroll}>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>ARTWORK IMAGE</label>
                <label className={styles.portfolioUploadZone}>
                  {draftPortfolio.image ? (
                    <img src={draftPortfolio.image} alt="preview" className={styles.portfolioPreviewImg} />
                  ) : (
                    <div className={styles.uploadPlaceholder}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="3" y="3" width="18" height="18" rx="1" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                      <span>Click to upload artwork</span>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={handlePortfolioImage} hidden />
                </label>
                {draftPortfolio.image && (
                  <button
                    className={styles.addRowBtn}
                    style={{ marginTop: 8 }}
                    onClick={() => setDraftPortfolio((d) => ({ ...d, image: null }))}
                  >
                    Remove image
                  </button>
                )}
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>TITLE</label>
                <input
                  className={styles.modalInput}
                  value={draftPortfolio.title}
                  onChange={(e) => setDraftPortfolio((d) => ({ ...d, title: e.target.value }))}
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>CATEGORY / MEDIUM</label>
                <input
                  className={styles.modalInput}
                  value={draftPortfolio.category}
                  onChange={(e) => setDraftPortfolio((d) => ({ ...d, category: e.target.value }))}
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>YEAR</label>
                <input
                  className={styles.modalInput}
                  value={draftPortfolio.year}
                  placeholder="e.g. 2024"
                  onChange={(e) => setDraftPortfolio((d) => ({ ...d, year: e.target.value }))}
                />
              </div>

            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={savePortfolio}>Save Artwork</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4 — CONTACT SECTION */}
      {modal === "contact" && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={`${styles.modalPanel} ${styles.modalCompact}`} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>EDIT</p>
            <h2 className={styles.modalHeading}>Contact Section</h2>
            <div className={styles.modalScroll}>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>EYEBROW TEXT</label>
                <input
                  className={styles.modalInput}
                  value={draftContact.eyebrow}
                  onChange={(e) => setDraftContact((d) => ({ ...d, eyebrow: e.target.value }))}
                  placeholder="e.g. OPEN TO COLLABORATION"
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>HEADING — LINE 1</label>
                <input
                  className={styles.modalInput}
                  value={draftContact.headingLine1}
                  onChange={(e) => setDraftContact((d) => ({ ...d, headingLine1: e.target.value }))}
                  placeholder="e.g. Let's make"
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>
                  HEADING — LINE 2{" "}
                  <span className={styles.modalLabelNote}>(italic accent)</span>
                </label>
                <input
                  className={styles.modalInput}
                  value={draftContact.headingLine2}
                  onChange={(e) => setDraftContact((d) => ({ ...d, headingLine2: e.target.value }))}
                  placeholder="e.g. something dark."
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>PRIMARY BUTTON LABEL</label>
                <input
                  className={styles.modalInput}
                  value={draftContact.primaryLabel}
                  onChange={(e) => setDraftContact((d) => ({ ...d, primaryLabel: e.target.value }))}
                  placeholder="e.g. SEND A MESSAGE"
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>SECONDARY BUTTON LABEL</label>
                <input
                  className={styles.modalInput}
                  value={draftContact.secondaryLabel}
                  onChange={(e) => setDraftContact((d) => ({ ...d, secondaryLabel: e.target.value }))}
                  placeholder="e.g. VIEW FULL GALLERY"
                />
              </div>

            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={saveContact}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5 — REPORT */}
      {modal === "report" && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={`${styles.modalPanel} ${styles.modalCompact}`} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>SUBMIT A CONCERN</p>
            <h2 className={styles.modalHeading}>Report Creator</h2>
            <div className={styles.modalScroll}>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>REPORT TITLE</label>
                <input
                  className={styles.modalInput}
                  value={reportData.title}
                  placeholder="Brief summary of the issue"
                  onChange={(e) => setReportData({ ...reportData, title: e.target.value })}
                />
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>DESCRIPTION</label>
                <p className={styles.modalHint}>
                  Please describe the issue clearly. Reports are reviewed by the CoCreate team.
                </p>
                <textarea
                  className={styles.modalTextarea}
                  rows={6}
                  value={reportData.message}
                  placeholder="Describe what happened..."
                  onChange={(e) => setReportData({ ...reportData, message: e.target.value })}
                />
              </div>

            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={submitReport} style={{
                background: "rgba(176,32,32,0.85)",
                color: "#f0e8dc",
                boxShadow: "0 2px 12px rgba(176,32,32,0.3)"
              }}>
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}