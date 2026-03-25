import React from "react";
import { Routes, Route } from "react-router-dom";
import AdminLayout from "../Admin/Component/AdminLayout";

import AdminHome from "../Admin/Pages/AdminHome";
import AdminDashboard from "../Admin/Pages/AdminDashboard";
import ManageCreators from "../Admin/Pages/ManageCreators";
import ManageType from "../Admin/Pages/ManageType";
import ManageCollaboraters from "../Admin/Pages/ManageCollaboraters";
import ManageCollabs from "../Admin/Pages/ManageCollabs";
import ManageReports from "../Admin/Pages/ManageReports";
import Settings from "../Admin/Pages/Settings";

const AdminRouter = () => {
  return (
    <Routes>
      
      <Route element={<AdminLayout />}>
        
        
        <Route index element={<AdminHome />} />

       
        <Route path="dashboard" element={<AdminDashboard />} />

       
        <Route path="creators" element={<ManageCreators />} />
        <Route path="categories" element={<ManageType />} />
        <Route path="collaborators" element={<ManageCollaboraters />} />
        <Route path="collabs" element={<ManageCollabs/>} />
        <Route path="reports" element={<ManageReports/>} />
        <Route path="settings" element={<Settings/>}/>





      </Route>
    </Routes>
  );
};

export default AdminRouter;
