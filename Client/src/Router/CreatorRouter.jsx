import React from "react";
import CreatorHome from "../Creator/pages/CreatorHome";
import CreatorProfile from "../Creator/pages/Creatorprofile";
import CreatorCollaborations from "../Creator/pages/CreatorCollaborations";
import { Route, Routes } from "react-router";
import ExhibitionPage from "../Collaborater/Pages/ExhibitionPage";
import ViewArtwork from "../Collaborater/Pages/Viewartwork";
// import CollabWorkshop from "../Collaborater/Pages/CollabWorkshop";

import Footer from "../Guest/Pages/Footer";
import styles from "./GuestLayout.module.css";
import CrNavbar from "../Creator/Components/CrNavbar";
import CollabWorkshop from "../Creator/pages/CollabWorkshop";

const CreatorRouter = () => {
  return (
    <>
      <div className={styles.guestLayout}>
        <div>
          <CrNavbar />
          <Routes>
            <Route path="/home" element={<CreatorHome />} />
            <Route path="profile" element={<CreatorProfile />} />

            {/* Public portfolio route */}
            <Route path="view/:id" element={<CreatorProfile />} />
            <Route path="collaborations" element={<CreatorCollaborations />} />
            <Route path="exhibition" element={<ExhibitionPage />} />
            <Route path="artwork/:id" element={<ViewArtwork />} />
            <Route path="workshop/:requestId" element={<CollabWorkshop />} />

          </Routes>
          <Footer />
        </div>
      </div>
    </>
  );
};

export default CreatorRouter;
