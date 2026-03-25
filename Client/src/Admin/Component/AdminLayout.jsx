import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";
import style from "./AdminLayout.module.css";

const AdminLayout = () => {
  return (
    <div className={style.layout}>
      <Sidebar />
      <div className={style.main}>
        <Navbar />
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
