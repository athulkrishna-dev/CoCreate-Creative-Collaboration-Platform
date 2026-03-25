import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import styles from "./ExhibitionGallery.module.css";

const FILTERS = [
  "All",
  "Painting",
  "Digital",
  "Sculpture",
  "Photography",
  "Mixed Media",
];

/* ─── COMPONENT ───────────────────────────────────────────────── */
export default function ExhibitionPage() {
  const navigate = useNavigate();
  const [artworks, setArtworks] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [liked, setLiked] = useState({});
  const [hovered, setHovered] = useState(null);
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("recent");

  useEffect(() => {
    // Determine user session
    const crId = sessionStorage.getItem("crid");
    const clId = sessionStorage.getItem("clid");
    if (crId) {
      setUserId(crId);
      setUserRole("creator");
    } else if (clId) {
      setUserId(clId);
      setUserRole("collaborater");
    }

    // Fetch all artworks
    const fetchArtworks = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5000/api/artworks/all");
        // Randomly assign sizings for the masonry grid since they aren't stored in DB
        const sizes = ["small", "medium", "tall", "wide", "square"];
        const data = res.data.map((art, idx) => {
          art.size = sizes[idx % sizes.length];
          return art;
        });
        setArtworks(data);

        // Fetch like status for each artwork if user is logged in
        if (crId || clId) {
          const uId = crId || clId;
          const uRole = crId ? "creator" : "collaborator";
          const likeStatuses = {};

          await Promise.all(
            res.data.map(async (art) => {
              try {
                const likeRes = await axios.post(
                  `http://localhost:5000/api/artworks/${art.id}/likestatus`,
                  {
                    user_id: uId,
                    user_role: uRole,
                  },
                );
                if (likeRes.data.liked) {
                  likeStatuses[art.id] = true;
                }
              } catch (err) {
                console.error("Failed to check like status:", err);
              }
            }),
          );

          setLiked(likeStatuses);
        }
      } catch (err) {
        console.error("Failed to fetch artworks:", err);
      }finally {
    setLoading(false);
  }
    };
    fetchArtworks();
  }, []);

  const toggleLike = async (e, id) => {
    e.stopPropagation();
    if (!userId || !userRole) {
      alert("Please log in to like artworks.");
      return;
    }

    try {
      const res = await axios.post(
        `http://localhost:5000/api/artworks/${id}/like`,
        {
          user_id: userId,
          user_role: userRole,
        },
      );

      setLiked((prev) => ({ ...prev, [id]: res.data.liked }));
      setArtworks((prev) =>
        prev.map((art) =>
          art.id === id ? { ...art, likes: res.data.totalLikes } : art,
        ),
      );
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const handleView = (e, id) => {
    e.stopPropagation();
    navigate(`../artwork/${id}`);
  };

  const filteredArtworks = artworks.filter((art) => {
    if (activeFilter === "All") return true;
    if (!art.category) return false;
    return art.category.toLowerCase().includes(activeFilter.toLowerCase());
  });
  const sortedArtworks = [...filteredArtworks].sort((a,b)=>{
  if(sort==="liked") return b.likes - a.likes;
  if(sort==="az") return a.title.localeCompare(b.title);
  return new Date(b.date) - new Date(a.date);
});

  return (
    <div className={styles.page}>
      {/* grain texture */}
      <div className={styles.grain} aria-hidden="true" />

      {/* ── HEADER ── */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <p className={styles.headerEye}>Exhibition — Spring 2026</p>
          <h1 className={styles.headerTitle}>
            Works in
            <br />
            <em>Progress</em>
          </h1>
        </div>
        <div className={styles.headerRight}>
          <p className={styles.headerDesc}>
            A living exhibition of works submitted by artists on the CoCreate
            platform. Every piece here is available to collect, commission, or
            simply to witness.
          </p>
          <p className={styles.headerMeta}>
            {artworks.length} works ·{" "}
            {new Set(artworks.map((a) => a.creator?.id)).size} artists
          </p>
        </div>
      </header>

      {/* ── FILTERS ── */}
      <div className={styles.filterRow}>
        <div className={styles.filters}>
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`${styles.filter} ${activeFilter === f ? styles.filterOn : ""}`}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className={styles.sortRow}>
          <span className={styles.sortLabel}>Sort by</span>
          <select
  className={styles.sortSelect}
  value={sort}
  onChange={(e)=>setSort(e.target.value)}
>
            <option value="recent">Most Recent</option>
            <option value="liked">Most Liked</option>
            <option value="az">A – Z</option>
          </select>
        </div>
      </div>

      {/* ── MASONRY GRID ── */}
      {loading && (
  <div className={styles.loading}>
    Loading exhibition...
  </div>
)}
      <main className={styles.grid}>
        {sortedArtworks.map((art) => (
          <article
            key={art.id}
            className={`${styles.card} ${styles[`card__${art.size}`]}`}
            onMouseEnter={() => setHovered(art.id)}
            onMouseLeave={() => setHovered(null)}
          >
            {/* image */}
            <div className={styles.cardMedia}>
              <img
                src={
                  art.image
                    ? `http://localhost:5000${art.image}`
                    : "https://via.placeholder.com/800"
                }
                alt={art.title}
                className={styles.cardImg}
                loading="lazy"
              />
              <div className={styles.cardScrim} />
            </div>

            {/* hover overlay */}
            <div
              className={`${styles.cardOverlay} ${hovered === art.id ? styles.cardOverlayOn : ""}`}
            >
              <button
                className={styles.viewBtn}
                onClick={(e) => handleView(e, art.id)}
              >
                View Work
              </button>
            </div>

            {/* bottom info strip */}
            <footer className={styles.cardFooter}>
              <div className={styles.cardMeta}>
                <img
                  src={
                    art.creator?.avatar
                      ? `http://localhost:5000${art.creator.avatar}`
                      : "https://i.pravatar.cc/40?img=1"
                  }
                  alt={art.creator?.name}
                  className={styles.avatar}
                />
                <div className={styles.cardText}>
                  <p className={styles.cardTitle}>{art.title}</p>
                  <p className={styles.cardCreator}>
                    {art.creator?.name || "Unknown"} ·{" "}
                    {new Date(art.date).getFullYear()}
                  </p>
                </div>
              </div>
              <button
                className={`${styles.likeBtn} ${liked[art.id] ? styles.likeBtnOn : ""}`}
                onClick={(e) => toggleLike(e, art.id)}
                aria-label="Like"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill={liked[art.id] ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span>{art.likes}</span>
              </button>
            </footer>
          </article>
        ))}
      </main>
    </div>
  );
}
