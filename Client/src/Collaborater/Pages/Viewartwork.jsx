import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import styles from "./ViewArtwork.module.css";

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);

  const intervals = [
    { label: "year", secs: 31536000 },
    { label: "month", secs: 2592000 },
    { label: "day", secs: 86400 },
    { label: "hour", secs: 3600 },
    { label: "minute", secs: 60 },
  ];

  for (const i of intervals) {
    const count = Math.floor(seconds / i.secs);
    if (count >= 1) return `${count} ${i.label}${count > 1 ? "s" : ""} ago`;
  }

  return "Just now";
}

export default function ViewArtwork() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [artwork, setArtwork] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [following, setFollowing] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [saved, setSaved] = useState(false);

  const [reportModal, setReportModal] = useState(false);

  const [reportData, setReportData] = useState({
    title: "",
    message: "",
  });

  const [moreWorks, setMoreWorks] = useState([]);

  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState(null);
  const [userAvatar, setUserAvatar] = useState(
    "https://i.pravatar.cc/40?img=70",
  );

  useEffect(() => {
    const crId = sessionStorage.getItem("crid");
    const clId = sessionStorage.getItem("clid");

    if (crId) {
      setUserId(crId);
      setUserRole("creator");

      const savedAvatar = sessionStorage.getItem("creator_avatar");
      const savedName = sessionStorage.getItem("creator_name");

      if (savedAvatar) setUserAvatar(`http://localhost:5000${savedAvatar}`);
      if (savedName) setUserName(savedName);
    } else if (clId) {
      setUserId(clId);
      setUserRole("collaborater");

      const savedAvatar = sessionStorage.getItem("collaborater_avatar");
      const savedName = sessionStorage.getItem("collaborater_name");

      if (savedAvatar) setUserAvatar(`http://localhost:5000${savedAvatar}`);
      if (savedName) setUserName(savedName);
    }

   

    const fetchData = async () => {
      try {
        const artRes = await axios.get(
          `http://localhost:5000/api/artworks/${id}`,
        );
        console.log("CREATOR DATA:", artRes.data.creator);
        setArtwork(artRes.data);
        setLikeCount(artRes.data.likes || 0);

        const creatorId = artRes.data.creator?.id;

        if (creatorId) {
          const moreRes = await axios.get(
            `http://localhost:5000/api/artworks/creator/${creatorId}`,
          );

          setMoreWorks(
            moreRes.data.filter((a) => a._id.toString() !== id).slice(0, 4),
          );
        }

        if (crId || clId) {
          const uId = crId || clId;
          const uRole = crId ? "creator" : "collaborater";

          const likeRes = await axios.post(
            `http://localhost:5000/api/artworks/${id}/likestatus`,
            {
              user_id: uId,
              user_role: uRole,
            },
          );

          setLiked(likeRes.data.liked);
        }

        const commentRes = await axios.get(
          `http://localhost:5000/api/artworks/${id}/comments`,
        );

        setComments(commentRes.data);
      } catch (err) {
        console.error("Failed to fetch artwork data", err);
      }
    };

    fetchData();
  }, [id]);
   const submitReport = async () => {
      if (!userId) {
        alert("Login required");
        return;
      }

      try {
        await axios.post("http://localhost:5000/report", {
          complaint_title: reportData.title,
          complaint_content: reportData.message,

          post_id: artwork._id,

          reporter_role: userRole,
          reporter_id: userId,
        });

        alert("Report submitted");

        setReportModal(false);
      } catch (err) {
        console.error(err);
        alert("Failed to submit report");
      }
    };

  const handleLike = async () => {
    if (!userId) {
      alert("Please log in to like this artwork.");
      return;
    }

    // optimistic UI update
    const prevLiked = liked;
    const prevCount = likeCount;

    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);

    try {
      await axios.post(`http://localhost:5000/api/artworks/${id}/like`, {
        user_id: userId,
        user_role: userRole,
      });
    } catch (err) {
      // revert if API fails
      setLiked(prevLiked);
      setLikeCount(prevCount);
      console.error("Failed to toggle like", err);
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    if (!userId) {
      alert("Please log in to comment.");
      return;
    }

    try {
      const res = await axios.post(
        `http://localhost:5000/api/artworks/${id}/comment`,
        {
          user_id: userId,
          user_role: userRole,
          user_name: userName || "Creator User",
          user_avatar: userAvatar || "",
          text: commentText.trim(),
        },
      );

      setComments((prev) => [res.data, ...prev]);
      setCommentText("");
    } catch (err) {
      console.error("Failed to post comment", err);
    }
  };

  if (!artwork) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Loading artwork...</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.grain} aria-hidden="true" />

      {/* ── BACK ── */}
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          Exhibition
        </button>
        <div className={styles.topActions}>
          <button
            className={styles.iconBtn}
            title="Report"
            onClick={() => setReportModal(true)}
          >
            ⚠
          </button>
          <button
            className={`${styles.iconBtn} ${saved ? styles.iconBtnOn : ""}`}
            onClick={() => setSaved((p) => !p)}
            title="Save"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill={saved ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button className={styles.iconBtn} title="Share">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </button>
        </div>
      </div>

      <div className={styles.split}>
        {/* ── LEFT: artwork image ── */}
        <div className={styles.imageCol}>
          <div
            className={styles.imageWrap}
            onClick={() => setLightbox(true)}
            onDoubleClick={handleLike}
          >
            <img
              src={
                artwork.image
                  ? `http://localhost:5000${artwork.image}`
                  : "https://via.placeholder.com/800"
              }
              alt={artwork.title}
              className={styles.artImage}
            />
            <div className={styles.imageHint}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
              Expand
            </div>
          </div>

          <div className={styles.likeStrip}>
            <button
              className={`${styles.likeBtn} ${liked ? styles.likeBtnOn : ""}`}
              onClick={handleLike}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={liked ? "#e05a5a" : "none"}
                stroke={liked ? "#e05a5a" : "currentColor"}
                strokeWidth="1.6"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span>{likeCount}</span>
            </button>
            <span className={styles.likeLabel}>
              {liked ? "Liked" : "Like this work"}
            </span>
            <span className={styles.commentCount}>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {comments.length}
            </span>
          </div>
        </div>

        {/* ── RIGHT: info panel ── */}
        <div className={styles.infoCol}>
          <div className={styles.titleBlock}>
            <div className={styles.titleTags}>
              {artwork.category && (
                <span className={styles.tag}>{artwork.category}</span>
              )}
              <span className={styles.tag}>Original</span>
            </div>
            <h1 className={styles.title}>{artwork.title}</h1>
            <p className={styles.titleSub}>
              {new Date(artwork.date).getFullYear()} · {artwork.medium}
            </p>
          </div>

          <div className={styles.divider} />

          <dl className={styles.metaGrid}>
            <div className={styles.metaItem}>
              <dt>Medium</dt>
              <dd>{artwork.medium}</dd>
            </div>
            <div className={styles.metaItem}>
              <dt>Dimensions</dt>
              <dd>Varies</dd>
            </div>
            <div className={styles.metaItem}>
              <dt>Year</dt>
              <dd>{new Date(artwork.date).getFullYear()}</dd>
            </div>
            <div className={styles.metaItem}>
              <dt>Category</dt>
              <dd>{artwork.category}</dd>
            </div>
          </dl>

          <div className={styles.divider} />

          <p className={styles.description}>{artwork.description}</p>

          <div className={styles.divider} />

          {/* ── CREATOR CARD ── */}
          <div className={styles.creatorCard}>
            <img
              src={
                artwork.creator?.avatar
                  ? `http://localhost:5000${artwork.creator.avatar}`
                  : "https://i.pravatar.cc/150?img=1"
              }
              alt={artwork.creator?.name}
              className={styles.creatorAvatar}
            />
            <div className={styles.creatorInfo}>
              <p className={styles.creatorName}>
                {artwork.creator?.name || "Unknown Creator"}
              </p>
              <p className={styles.creatorHandle}>
                @
                {artwork.creator?.name
                  ? artwork.creator.name.replace(/\s+/g, "").toLowerCase()
                  : "unknown"}
              </p>
              <p className={styles.creatorDiscipline}>
                {artwork.creator?.title || "Artist"} ·{" "}
                {artwork.creator?.location || "Global"}
              </p>
            </div>
            <button
              className={styles.followBtn}
              onClick={() => navigate(`/creator/view/${artwork.creator.id}`)} // ✅ FIXED: correct path + _id
            >
              View Profile
            </button>
          </div>

          <p className={styles.creatorBio}>
            {artwork.creator?.bio ||
              "A brilliant mind exploring new creative horizons on Creo."}
          </p>
        </div>
      </div>

      <section className={styles.moreSection}>
        <div className={styles.moreSectionHead}>
          <h2 className={styles.sectionTitle}>
            More by <em>{artwork.creator?.name || "this artist"}</em>
          </h2>
          <button
            className={styles.seeAllBtn}
            onClick={() => navigate("../exhibition")}
          >
            See all works →
          </button>
        </div>
        <div className={styles.moreGrid}>
          {moreWorks.map((work) => (
            <div
              key={work._id}
              className={styles.moreCard}
              onClick={() => navigate(`/artwork/${work._id}`)}
            >
              <div className={styles.moreImgWrap}>
                <img
                  src={`http://localhost:5000${work.image}`}
                  alt={work.title}
                  className={styles.moreImg}
                  loading="lazy"
                />
              </div>

              <p className={styles.moreTitle}>{work.title}</p>
              <p className={styles.moreYear}>
                {new Date(work.date).getFullYear()}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.commentsSection}>
        <h2 className={styles.sectionTitle}>
          Responses{" "}
          <span className={styles.commentCountBadge}>{comments.length}</span>
        </h2>

        <div className={styles.composeBox}>
          <img src={userAvatar} alt="You" className={styles.composeAvatar} />
          <div className={styles.composeInput}>
            <textarea
              className={styles.textarea}
              placeholder="Leave a response…"
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey))
                  handleComment();
              }}
            />
            <div className={styles.composeFooter}>
              <span className={styles.composeTip}>⌘ + Enter to post</span>
              <button
                className={styles.postBtn}
                onClick={handleComment}
                disabled={!commentText.trim() || !userId || !userName}
              >
                Post
              </button>
            </div>
          </div>
        </div>

        <div className={styles.commentList}>
          {comments.map((c) => (
            <div key={c.id} className={styles.comment}>
              <img
                src={
                  c.avatar
                    ? c.avatar.startsWith("/")
                      ? `http://localhost:5000${c.avatar}`
                      : c.avatar
                    : "https://i.pravatar.cc/40"
                }
                alt={c.user}
                className={styles.commentAvatar}
              />
              <div className={styles.commentBody}>
                <div className={styles.commentHead}>
                  <span className={styles.commentUser}>{c.user}</span>
                  <span className={styles.commentTime}>{timeAgo(c.time)}</span>
                </div>
                <p className={styles.commentText}>{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {lightbox && (
        <div className={styles.lightbox} onClick={() => setLightbox(false)}>
          <button className={styles.lightboxClose}>✕</button>
          <img
            src={
              artwork.image
                ? `http://localhost:5000${artwork.image}`
                : "https://via.placeholder.com/800"
            }
            alt={artwork.title}
            className={styles.lightboxImg}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
      {reportModal && (
        <div className={styles.overlay} onClick={() => setReportModal(false)}>
          <div
            className={styles.modalPanel}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className={styles.modalHeading}>Report Artwork</h2>

            <div className={styles.modalSection}>
              <label className={styles.modalLabel}>Title</label>

              <input
                className={styles.modalInput}
                value={reportData.title}
                onChange={(e) =>
                  setReportData({
                    ...reportData,
                    title: e.target.value,
                  })
                }
              />
            </div>

            <div className={styles.modalSection}>
              <label className={styles.modalLabel}>Description</label>

              <textarea
                className={styles.modalTextarea}
                rows={6}
                value={reportData.message}
                onChange={(e) =>
                  setReportData({
                    ...reportData,
                    message: e.target.value,
                  })
                }
              />
            </div>

            <div className={styles.modalFooterBar}>
              <button
                className={styles.cancelBtn}
                onClick={() => setReportModal(false)}
              >
                Cancel
              </button>

              <button className={styles.saveBtn} onClick={submitReport}>
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
