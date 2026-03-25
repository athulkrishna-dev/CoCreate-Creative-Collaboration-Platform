import React from "react";
import style from "./Dashboard.module.css";
import axios from "axios";
import { useEffect, useState } from "react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [recentArtworks, setRecentArtworks] = useState([]);

  useEffect(() => {

  const fetchDashboard = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/dashboard");
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecentArtworks = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/recent-artworks");
      setRecentArtworks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  fetchDashboard();
  fetchRecentArtworks();

}, []);
  return (
    <div className={style.dashWrap}>
      {/* Header */}
      <div className={style.dashHeader}>
        <h2>DASHBOARD CORE</h2>
        <p>Overview of platform activity and performance</p>
      </div>

      {/* Stats */}
      <div className={style.statsGrid}>
        <div className={style.statCard}>
          <h3>Total Creators</h3>
          <span>{stats.creators || 0}</span>
        </div>
        <div className={style.statCard}>
          <h3>Active Collaborations</h3>
          <span>{stats.collaborations || 0}</span>
        </div>
        <div className={style.statCard}>
          <h3>Categories</h3>
          <span>{stats.categories || 0}</span>
        </div>
        <div className={style.statCard}>
         <h3>Total Collaborators</h3>
<span>{stats.collaborators || 0}</span>
        </div>
      </div>

      {/* Recent Activity */}
      {/* Recent Activity */}
      <div className={style.activityBox}>
        <h3>RECENT ARTWORKS</h3>

        {recentArtworks.length === 0 ? (
          <p>No recent uploads.</p>
        ) : (
          <ul>
            {recentArtworks.map((art) => (
              <li key={art.id}>
                Artwork uploaded: <strong>{art.title}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>

    </div>   

  );
};

export default AdminDashboard;