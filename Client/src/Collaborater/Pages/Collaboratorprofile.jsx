import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import styles from "./CollaboratorProfile.module.css";

export default function CollaboratorProfile() {
  const { id } = useParams();

  const loggedInId = sessionStorage.getItem("clid");
  const creatorId = sessionStorage.getItem("crid");
  const profileId = id ? id : loggedInId;

  const isOwner = profileId === loggedInId;
  // Report button visible only to creators viewing someone else's profile
  const isCreatorViewing = !!creatorId && !isOwner;

  const [data, setData] = useState({
    name: "",
    title: "",
    location: "",
    tagline: "",
    bio: "",
    company: "",
    companyType: "",
    categories: [],
    stats: [
      { label: "Projects Posted", value: "0" },
      { label: "Creators Hired", value: "0" },
      { label: "Active Briefs", value: "0" },
      { label: "Years Active", value: "0" },
    ],
    needs: [],
    activeCollabs: [],
    pastCollabs: [],
    socials: [],
    avatarInitials: "",
    avatarImage: null,
    contact: {
      eyebrow: "OPEN TO APPLICATIONS",
      headingLine1: "Bring me",
      headingLine2: "something I've never seen.",
      primaryLabel: "PITCH YOUR WORK",
      secondaryLabel: "VIEW OPEN BRIEFS",
    },
  });

  const [modal, setModal] = useState(null);
  const [draftIdentity, setDraftIdentity] = useState({});
  const [draftBio, setDraftBio] = useState({});
  const [draftNeeds, setDraftNeeds] = useState([]);
  const [draftCollab, setDraftCollab] = useState({});
  const [draftContact, setDraftContact] = useState({});
  const [draftAvatarFile, setDraftAvatarFile] = useState(null);
  const [reportData, setReportData] = useState({ title: "", message: "" });

  useEffect(() => {
    if (!profileId) return;

    axios
      .get(`http://localhost:5000/collaborater/profile/${profileId}`)
      .then((res) => {
        const c = res.data;
        setData((prev) => ({
          ...prev,
          name: c.collaborater_name || "",
          title: c.collaborater_title || "",
          location: c.collaborater_location || "",
          tagline: c.collaborater_tagline || "",
          bio: c.collaborater_bio || "",
          categories: c.collaborater_categories || [],
          socials: c.collaborater_socials || [],
          contact:
            c.collaborater_contact_info &&
            Object.keys(c.collaborater_contact_info).length > 0
              ? c.collaborater_contact_info
              : prev.contact,
          avatarImage: c.collaborater_avatar
            ? `http://localhost:5000${c.collaborater_avatar}`
            : null,
          avatarInitials: c.collaborater_name
            ? c.collaborater_name.substring(0, 2).toUpperCase()
            : "",
        }));
      })
      .catch((err) => console.error("Error fetching collaborator profile:", err));

    axios
      .get(`http://localhost:5000/collaborater/requirements/${profileId}`)
      .then((res) => {
        setData((prev) => ({ ...prev, activeCollabs: res.data || [] }));
      })
      .catch((err) => console.error("Error fetching collaborator requirements:", err));

    axios
      .get(`http://localhost:5000/api/collabs/collaborator/completed/${profileId}`)
      .then((res) => {
        const formatted = res.data.map((c) => ({
          title: c.requirement_id?.title || "Direct Collaboration",
          creator: c.creator_id?.creator_name || "Creator",
          year: new Date(c.updatedAt).getFullYear(),
          outcome: "Completed",
        }));
        setData((prev) => ({ ...prev, pastCollabs: formatted }));
      })
      .catch((err) => console.error(err));
  }, [profileId]);

  // ── BACKEND: unchanged ──
  const submitReport = async () => {
    try {
      await axios.post("http://localhost:5000/report", {
        complaint_title: reportData.title,
        complaint_content: reportData.message,
        collaborater_id: profileId,
        reporter_role: "creator",
        reporter_id: creatorId,
      });
      alert("Report submitted successfully");
      setModal(null);
    } catch (err) {
      alert("Failed to submit report");
    }
  };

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

  function PriorityBadge({ priority }) {
    if (priority === "HIGH") return <span className={styles.priorityHigh}>{priority}</span>;
    if (priority === "MEDIUM") return <span className={styles.priorityMedium}>{priority}</span>;
    return <span className={styles.priorityOpen}>{priority}</span>;
  }

  function StatusBadge({ status }) {
    if (status === "Accepting Applications") return <span className={styles.statusOpen}>{status}</span>;
    if (status === "Shortlisting") return <span className={styles.statusShortlisting}>{status}</span>;
    return <span className={styles.statusClosed}>{status}</span>;
  }

  // ── MODAL OPEN/CLOSE/SAVE: all backend logic unchanged ──
  const openIdentity = () => {
    setDraftIdentity({
      name: data.name,
      title: data.title,
      location: data.location,
      company: data.company,
      companyType: data.companyType,
      categories: [...data.categories],
      socials: data.socials.map((s) => ({ ...s })),
      avatarInitials: data.avatarInitials,
      avatarImage: data.avatarImage,
    });
    setModal("identity");
  };
  const openBio = () => {
    setDraftBio({ tagline: data.tagline, bio: data.bio });
    setModal("bio");
  };
  const openNeeds = () => {
    setDraftNeeds(data.needs.map((n) => ({ ...n })));
    setModal("needs");
  };
  const openCollab = (id) => {
    const c = data.activeCollabs.find((c) => c._id === id);
    if (!c) return;
    setDraftCollab({ ...c, tags: c.category ? c.category.split(",") : [] });
    setModal(`collab:${id}`);
  };
  const openContact = () => {
    setDraftContact({ ...data.contact });
    setModal("contact");
  };
  const closeModal = () => setModal(null);

  const saveIdentity = async () => {
    setData((d) => ({ ...d, ...draftIdentity }));
    const clid = sessionStorage.getItem("clid");
    if (clid) {
      const formData = new FormData();
      formData.append("collaborater_name", draftIdentity.name);
      formData.append("collaborater_title", draftIdentity.title);
      formData.append("collaborater_location", draftIdentity.location);
      formData.append("collaborater_categories", JSON.stringify(draftIdentity.categories));
      formData.append("collaborater_socials", JSON.stringify(draftIdentity.socials));
      if (draftAvatarFile) formData.append("avatar", draftAvatarFile);
      try {
        const res = await axios.put(
          `http://localhost:5000/collaborater/profile/${clid}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        if (res.data.collaborater_avatar) {
          setData((d) => ({
            ...d,
            avatarImage: `http://localhost:5000${res.data.collaborater_avatar}`,
          }));
        }
      } catch (err) {
        console.error("Failed to update identity", err);
      }
    }
    closeModal();
  };

  const saveBio = async () => {
    setData((d) => ({ ...d, ...draftBio }));
    const clid = sessionStorage.getItem("clid");
    if (clid) {
      try {
        await axios.put(`http://localhost:5000/collaborater/profile/${clid}`, {
          collaborater_tagline: draftBio.tagline,
          collaborater_bio: draftBio.bio,
        });
      } catch (err) {
        console.error("Failed to update bio", err);
      }
    }
    closeModal();
  };

  const saveNeeds = () => {
    setData((d) => ({ ...d, needs: [...draftNeeds] }));
    closeModal();
  };

  const saveCollab = () => {
    setData((d) => ({
      ...d,
      activeCollabs: d.activeCollabs.map((c) =>
        c._id === draftCollab._id ? { ...draftCollab } : c
      ),
    }));
    closeModal();
  };

  const saveContact = async () => {
    setData((d) => ({ ...d, contact: { ...draftContact } }));
    const clid = sessionStorage.getItem("clid");
    if (clid) {
      try {
        await axios.put(`http://localhost:5000/collaborater/profile/${clid}`, {
          collaborater_contact_info: JSON.stringify(draftContact),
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
  const updateCategory = (i, val) => {
    const arr = [...draftIdentity.categories];
    arr[i] = val;
    setDraftIdentity((d) => ({ ...d, categories: arr }));
  };
  const updateNeed = (i, field, val) => {
    const arr = [...draftNeeds];
    arr[i] = { ...arr[i], [field]: val };
    setDraftNeeds(arr);
  };
  const updateCollabTag = (i, val) => {
    const arr = [...draftCollab.tags];
    arr[i] = val;
    setDraftCollab((d) => ({ ...d, tags: arr }));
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

  return (
    <div className={styles.page}>
      <div className={styles.grain} />

      {/* ── MASTHEAD ── */}
      <header className={styles.masthead}>
        <span className={styles.mastheadIssue}>COLLABORATOR PROFILE</span>
        <span className={styles.mastheadTitle}>COCREATE</span>
        <span className={styles.mastheadRight}>
          {isOwner ? "YOUR PROFILE" : isCreatorViewing ? "VIEWING AS CREATOR" : ""}
        </span>
      </header>

      {/* ── HERO SPREAD ── */}
      <section className={styles.heroSpread}>

        {/* LEFT — IDENTITY */}
        <div className={styles.identityCol}>
          {isOwner && <EditTrigger onClick={openIdentity} label="Edit Identity" />}

          <div>
            <span className={styles.collaboratorBadge}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Collaborator
            </span>
          </div>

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

          {(data.company || data.companyType) && (
            <div className={styles.companyBlock}>
              <p className={styles.companyLabel}>Representing</p>
              <p className={styles.companyName}>{data.company}</p>
              <p className={styles.companyType}>{data.companyType}</p>
            </div>
          )}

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
          {isOwner && <EditTrigger onClick={openBio} label="Edit Bio" />}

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

          <div className={styles.dividerRuleWithAction}>
            <span className={styles.dividerText}>LOOKING FOR</span>
            {isOwner && <EditTrigger onClick={openNeeds} label="Edit" />}
          </div>

          {data.needs.length > 0 && (
            <div className={styles.needsList}>
              {data.needs.map((need, i) => (
                <div key={i} className={styles.needRow}>
                  <div className={styles.needMeta}>
                    <span className={styles.needName}>{need.skill}</span>
                    <PriorityBadge priority={need.priority} />
                  </div>
                  <p className={styles.needDescription}>{need.description}</p>
                  <div className={styles.needDivider} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── ACTIVE BRIEFS ── */}
      <section className={styles.section}>
        <div className={styles.sectionMasthead}>
          <div className={styles.sectionRule} />
          <h2 className={styles.sectionHeadingTeal}>OPEN COLLABORATION BRIEFS</h2>
          <div className={styles.sectionRule} />
        </div>

        <div className={styles.briefGrid}>
          {data.activeCollabs.length === 0 ? (
            <div className={styles.emptyState}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
              <p>No active briefs posted yet</p>
            </div>
          ) : (
            data.activeCollabs.map((col, i) => (
              <div
                key={col._id}
                className={`${styles.briefCard} ${i === 0 ? styles.briefCardFeatured : ""}`}
              >
                <div className={styles.briefCardBody}>
                  <div className={styles.briefCardHeader}>
                    <StatusBadge status={col.status} />
                    <span className={styles.briefBudget}>{col.budget}</span>
                  </div>
                  <div>
                    <p className={styles.briefType}>{col.category}</p>
                    <h3 className={`${styles.briefTitle} ${i === 0 ? styles.briefTitleFeatured : ""}`}>
                      {col.title}
                    </h3>
                    <p className={styles.briefDescription}>{col.description}</p>
                  </div>
                  <div className={styles.briefTags}>
                    {col.category &&
                      col.category.split(",").map((t, ti) => (
                        <span key={ti} className={styles.briefTag}>{t.trim()}</span>
                      ))}
                  </div>
                </div>
                <div className={styles.briefCardFooter}>
                  <span className={styles.briefDeadline}>
                    DEADLINE:{" "}
                    {col.deadline && !isNaN(new Date(col.deadline))
                      ? new Date(col.deadline).toLocaleDateString()
                      : "—"}
                  </span>
                  {isOwner && (
                    <button className={styles.editBriefBtn} onClick={() => openCollab(col._id)}>
                      Edit Brief
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* ── PAST COLLABS ── */}
      <section className={styles.section}>
        <div className={styles.sectionMasthead}>
          <div className={styles.sectionRule} />
          <h2 className={styles.sectionHeadingGold}>COLLABORATION HISTORY</h2>
          <div className={styles.sectionRule} />
        </div>

        {data.pastCollabs.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No completed collaborations yet</p>
          </div>
        ) : (
          <div className={styles.collabList}>
            {data.pastCollabs.map((col, i) => (
              <div key={i} className={styles.collabRow}>
                <span className={styles.collabIndex}>{String(i + 1).padStart(2, "0")}</span>
                <div className={styles.collabMain}>
                  <h3 className={styles.collabTitle}>{col.title}</h3>
                  <p className={styles.collabPartner}>with {col.creator}</p>
                </div>
                <span className={styles.collabYear}>{col.year}</span>
                <span className={styles.outcomeBadge}>{col.outcome}</span>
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
          <button className={styles.contactBtn}>
            <span>{data.contact.primaryLabel}</span>
          </button>

          {/* REPORT — only shown to creators viewing someone else's profile */}
          {isCreatorViewing && (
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
                        value={draftIdentity.avatarInitials || ""}
                        maxLength={3}
                        onChange={(e) =>
                          setDraftIdentity((d) => ({ ...d, avatarInitials: e.target.value.toUpperCase() }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>

              {[
                ["FULL NAME", "name"],
                ["TITLE / ROLE", "title"],
                ["COMPANY", "company"],
                ["COMPANY TYPE", "companyType"],
                ["LOCATION", "location"],
              ].map(([label, key]) => (
                <div key={key} className={styles.modalSection}>
                  <label className={styles.modalLabel}>{label}</label>
                  <input
                    className={styles.modalInput}
                    value={draftIdentity[key] || ""}
                    onChange={(e) => setDraftIdentity((d) => ({ ...d, [key]: e.target.value }))}
                  />
                </div>
              ))}

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>CATEGORIES</label>
                {(draftIdentity.categories || []).map((cat, i) => (
                  <div key={i} className={styles.modalRowInline}>
                    <input
                      className={styles.modalInput}
                      value={cat}
                      onChange={(e) => updateCategory(i, e.target.value)}
                    />
                    <button
                      className={styles.removeBtn}
                      onClick={() =>
                        setDraftIdentity((d) => ({
                          ...d,
                          categories: d.categories.filter((_, idx) => idx !== i),
                        }))
                      }
                    >×</button>
                  </div>
                ))}
                <button
                  className={styles.addRowBtn}
                  onClick={() => setDraftIdentity((d) => ({ ...d, categories: [...d.categories, ""] }))}
                >
                  + Add Category
                </button>
              </div>

              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>SOCIAL LINKS</label>
                {(draftIdentity.socials || []).map((s, i) => (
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
                    <button
                      className={styles.removeBtn}
                      onClick={() =>
                        setDraftIdentity((d) => ({
                          ...d,
                          socials: d.socials.filter((_, idx) => idx !== i),
                        }))
                      }
                    >×</button>
                  </div>
                ))}
                <button
                  className={styles.addRowBtn}
                  onClick={() => setDraftIdentity((d) => ({ ...d, socials: [...d.socials, { label: "", handle: "" }] }))}
                >
                  + Add Link
                </button>
              </div>
            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={saveIdentity}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2 — BIO */}
      {modal === "bio" && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modalPanel} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>EDIT</p>
            <h2 className={styles.modalHeading}>Bio & Tagline</h2>
            <div className={styles.modalScroll}>
              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>SIGNATURE TAGLINE</label>
                <input
                  className={styles.modalInput}
                  value={draftBio.tagline || ""}
                  onChange={(e) => setDraftBio((d) => ({ ...d, tagline: e.target.value }))}
                />
              </div>
              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>BIOGRAPHY</label>
                <textarea
                  className={styles.modalTextarea}
                  rows={8}
                  value={draftBio.bio || ""}
                  onChange={(e) => setDraftBio((d) => ({ ...d, bio: e.target.value }))}
                />
              </div>
            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={saveBio}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3 — CREATIVE NEEDS */}
      {modal === "needs" && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modalPanel} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>EDIT</p>
            <h2 className={styles.modalHeading}>Creative Needs</h2>
            <div className={styles.modalScroll}>
              {draftNeeds.map((need, i) => (
                <div key={i} className={`${styles.modalSection} ${styles.needEditBlock}`}>
                  <label className={styles.modalLabel}>SKILL {i + 1}</label>
                  <input
                    className={styles.modalInput}
                    value={need.skill}
                    placeholder="Skill name"
                    onChange={(e) => updateNeed(i, "skill", e.target.value)}
                  />
                  <label className={styles.modalLabel}>PRIORITY</label>
                  <select
                    className={styles.modalSelect}
                    value={need.priority}
                    onChange={(e) => updateNeed(i, "priority", e.target.value)}
                  >
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="OPEN">OPEN</option>
                  </select>
                  <label className={styles.modalLabel}>DESCRIPTION</label>
                  <input
                    className={styles.modalInput}
                    value={need.description}
                    placeholder="Brief description"
                    onChange={(e) => updateNeed(i, "description", e.target.value)}
                  />
                </div>
              ))}
              <button
                className={styles.addRowBtn}
                onClick={() => setDraftNeeds((n) => [...n, { skill: "", priority: "OPEN", description: "" }])}
              >
                + Add Skill Need
              </button>
            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={saveNeeds}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4 — COLLAB BRIEF */}
      {modal && modal.startsWith("collab:") && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modalPanel} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>EDIT BRIEF</p>
            <h2 className={styles.modalHeading}>{draftCollab.title || "Untitled Brief"}</h2>
            <div className={styles.modalScroll}>
              {[
                ["TITLE", "title"],
                ["TYPE / CATEGORY", "type"],
                ["BUDGET", "budget"],
                ["DEADLINE", "deadline"],
              ].map(([label, key]) => (
                <div key={key} className={styles.modalSection}>
                  <label className={styles.modalLabel}>{label}</label>
                  <input
                    className={styles.modalInput}
                    value={draftCollab[key] || ""}
                    onChange={(e) => setDraftCollab((d) => ({ ...d, [key]: e.target.value }))}
                  />
                </div>
              ))}
              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>STATUS</label>
                <select
                  className={styles.modalSelect}
                  value={draftCollab.status}
                  onChange={(e) => setDraftCollab((d) => ({ ...d, status: e.target.value }))}
                >
                  <option>Accepting Applications</option>
                  <option>Shortlisting</option>
                  <option>Closed</option>
                </select>
              </div>
              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>DESCRIPTION</label>
                <textarea
                  className={styles.modalTextarea}
                  rows={5}
                  value={draftCollab.description || ""}
                  onChange={(e) => setDraftCollab((d) => ({ ...d, description: e.target.value }))}
                />
              </div>
              <div className={styles.modalSection}>
                <label className={styles.modalLabel}>TAGS</label>
                {(draftCollab.tags || []).map((tag, i) => (
                  <div key={i} className={styles.modalRowInline}>
                    <input
                      className={styles.modalInput}
                      value={tag}
                      onChange={(e) => updateCollabTag(i, e.target.value)}
                    />
                    <button
                      className={styles.removeBtn}
                      onClick={() =>
                        setDraftCollab((d) => ({ ...d, tags: d.tags.filter((_, idx) => idx !== i) }))
                      }
                    >×</button>
                  </div>
                ))}
                <button
                  className={styles.addRowBtn}
                  onClick={() => setDraftCollab((d) => ({ ...d, tags: [...d.tags, ""] }))}
                >
                  + Add Tag
                </button>
              </div>
            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={saveCollab}>Save Brief</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5 — CONTACT */}
      {modal === "contact" && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={`${styles.modalPanel} ${styles.modalCompact}`} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>EDIT</p>
            <h2 className={styles.modalHeading}>Contact Section</h2>
            <div className={styles.modalScroll}>
              {[
                ["EYEBROW TEXT", "eyebrow"],
                ["HEADING — LINE 1", "headingLine1"],
                ["HEADING — LINE 2 (italic accent)", "headingLine2"],
                ["PRIMARY BUTTON LABEL", "primaryLabel"],
                ["SECONDARY BUTTON LABEL", "secondaryLabel"],
              ].map(([label, key]) => (
                <div key={key} className={styles.modalSection}>
                  <label className={styles.modalLabel}>{label}</label>
                  <input
                    className={styles.modalInput}
                    value={draftContact[key] || ""}
                    onChange={(e) => setDraftContact((d) => ({ ...d, [key]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
            <div className={styles.modalFooterBar}>
              <button className={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button className={styles.saveBtn} onClick={saveContact}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6 — REPORT */}
      {modal === "report" && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={`${styles.modalPanel} ${styles.modalCompact}`} onClick={(e) => e.stopPropagation()}>
            <ModalClose onClick={closeModal} />
            <p className={styles.modalEyebrow}>SUBMIT A CONCERN</p>
            <h2 className={styles.modalHeading}>Report Collaborator</h2>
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
              <button
                className={styles.saveBtn}
                onClick={submitReport}
                style={{
                  background: "rgba(176,32,32,0.85)",
                  color: "#f0e8dc",
                  boxShadow: "0 2px 12px rgba(176,32,32,0.3)",
                }}
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}