import React from "react";
import { Routes, Route } from "react-router-dom";
import Index from "../Guest/Pages/Index";
// import Register from "../Guest/Pages/Register";
// import CrRegister from "../Creator/pages/CrRegister";
// import Crlogin from "../Creator/pages/Crlogin";
import Navbar from "../Guest/Components/Navbar";

import styles from "./GuestLayout.module.css";
import Login from "../Guest/Pages/Login";
import Footer from "../Guest/Pages/Footer";
import CollaboratorSignup from "../Collaborater/Pages/CollaboratorSignup";
import CreatorSignup from "../Creator/pages/CreatorSignup";

const GuestRouter = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <div className={styles.guestLayout}>
            <Navbar />
            <Index />
            <Footer/>
          </div>
        }
      />

      <Route path="/register" element={<CollaboratorSignup />} />
      <Route path="/Creator-register" element={<CreatorSignup />} />
      <Route path="/Login" element={<Login />} />
    </Routes>
  );
};

export default GuestRouter;
