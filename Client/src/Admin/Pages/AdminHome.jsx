import React from "react";
import style from "./AdminHome.module.css";

const AdminHome = () => {
  return (
    <div className={style.homeWrap}>
      <div className={style.heroBox}>
        <h1>WELCOME, ADMIN</h1>
        <p>Control the system. Shape the platform. Lead the creators.</p>
      </div>

      <div className={style.quickGrid}>
        <div className={style.quickCard}>
          <h3>CREATORS</h3>
          <p>Manage artists and influencers</p>
        </div>
        <div className={style.quickCard}>
          <h3>CATEGORIES</h3>
          <p>Organize content types</p>
        </div>
        <div className={style.quickCard}>
          <h3>COLLABS</h3>
          <p>Track collaborations</p>
        </div>
        <div className={style.quickCard}>
          <h3>REPORTS</h3>
          <p>View platform analytics</p>
        </div>
      </div>
    </div>
  );
};

export default AdminHome;
