import React from "react";
import style from "./ManageCreator.module.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect, useState } from "react";
import axios from "axios";

const ManageCollaboraters = () => {
  const [collabs, setCollabs] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchCollaborators = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/collaborators");
      setCollabs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCollaborators();
  }, []);

  const handleAction = async (id, action) => {
    try {
      if (action === "ban") {
        await axios.put(`http://localhost:5000/admin/collaborator/ban/${id}`);
      }

      if (action === "unban") {
        await axios.put(`http://localhost:5000/admin/collaborator/unban/${id}`);
      }

      if (action === "delete") {
        if (!window.confirm("Delete collaborator?")) return;
        await axios.delete(`http://localhost:5000/admin/collaborator/${id}`);
      }

      fetchCollaborators();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredCollabs = collabs.filter((c) => {
    const matchesSearch =
      (c.collaborater_name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (c.collaborater_email || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "" || c.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className={style.main}>
      {/* Page Header */}
      <div className={style.header}>
        <h2>COLABORATER CONTROL</h2>
        <p>Review activity, manage access, and keep the platform safe</p>
      </div>

      {/* Controls */}
      <div className={style.controls}>
        <div className={style.controls}>
          <input
            type="text"
            placeholder="Search by name or email"
            className="form-control"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Banned">Banned</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className={style.tableWrapper}>
        <table className="table table-hover">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredCollabs.map((c) => (
              <tr key={c._id}>
                <td>{c.collaborater_name}</td>

                <td>{c.collaborater_email}</td>

                <td>Collaborator</td>

                <td>
                  <span
                    className={
                      c.status === "Active" ? style.active : style.banned
                    }
                  >
                    {c.status}
                  </span>
                </td>

                <td>
                  <select
                    className="form-select form-select-sm"
                    onChange={(e) => handleAction(c._id, e.target.value)}
                  >
                    <option value="">Choose</option>

                    {c.status === "Active" && <option value="ban">Ban</option>}

                    {c.status === "Banned" && (
                      <option value="unban">Unban</option>
                    )}

                    <option value="delete">Delete</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageCollaboraters;
