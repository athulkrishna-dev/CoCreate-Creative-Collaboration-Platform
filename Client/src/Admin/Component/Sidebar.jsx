import React from "react";

import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Handshake,
  FileBarChart,
  Settings,
  LogOut,
  Tag,
} from "lucide-react";

import style from "./Sidebar.module.css";

const Sidebar = () => {

  const handleLogout = () => {
  sessionStorage.removeItem("crid");
  sessionStorage.removeItem("clid");
  sessionStorage.removeItem("aid");
  sessionStorage.removeItem("creator_name");
  sessionStorage.removeItem("collaborater_name");
  sessionStorage.removeItem("creator_avatar");
  sessionStorage.removeItem("collaborater_avatar");

  window.location.href = "/guest/";
};
  return (
    <aside className={`${style.sidebar} d-flex flex-column`}>
      {/* Logo */}
      {/* <div className={`${style.top} text-center`}>
        <span className={style.logoText}>COCREATE</span>
      </div> */}

      {/* Nav */}
      <nav className={`${style.items} flex-grow-1`}>
        <NavLink to="/admin/dashboard">
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/admin/creators">
          <Users size={20} />
          <span>Creators</span>
        </NavLink>

        <NavLink to="/admin/categories">
          <Tag size={20} />
          <span>Categories</span>
        </NavLink>

        <NavLink to="/admin/collaborators">
          <Users size={20} />
          <span>Collaborators</span>
        </NavLink>

        <NavLink to="/admin/collabs">
          <Handshake size={20} />
          <span>Collaborations</span>
        </NavLink>

        <NavLink to="/admin/reports">
          <FileBarChart size={20} />
          <span>Reports</span>
        </NavLink>
      </nav>

      {/* Bottom */}
      <div className={style.bottom}>
        <NavLink to="/admin/settings">
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>

        <button  onClick={handleLogout} className={style.logout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
