import React from "react";
import { Routes, Route } from "react-router-dom";
import CollaboratorHome from "../Collaborater/Pages/CollaboratorHome";
import CollaboratorProfile from "../Collaborater/Pages/Collaboratorprofile";
import CollaboratorCollaborations from "../Collaborater/Pages/CollaboratorCollaborations";
import ExhibitionPage from "../Collaborater/Pages/ExhibitionPage";
import ViewArtwork from "../Collaborater/Pages/Viewartwork";
import CollabWorkshop_Collab  from "../Collaborater/Pages/CollabWorkshop_Collab";

import Footer from "../Guest/Pages/Footer";
import CoNavbar from "../Collaborater/Components/CoNavbar";
import styles from "./GuestLayout.module.css";

const CollaboratorRouter = () => {
  return (
    <div className={styles.guestLayout}>
      <CoNavbar />
      <Routes>
        <Route path="/home" element={<CollaboratorHome />} />
        <Route path="/profile" element={<CollaboratorProfile />} />
        <Route path="/view/:id" element={<CollaboratorProfile />} />
        <Route path="/collaborations" element={<CollaboratorCollaborations />} />
        <Route path="/exhibition" element={<ExhibitionPage />} />
        <Route path="/artwork/:id" element={<ViewArtwork />} />
        <Route path="/workshop/:requestId" element={<CollabWorkshop_Collab />} />

      </Routes>
      <Footer />
    </div>
  );
};

export default CollaboratorRouter;
