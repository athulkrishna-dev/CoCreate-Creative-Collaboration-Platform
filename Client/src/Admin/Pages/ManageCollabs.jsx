import React from "react";
import style from "./ManageCollabs.module.css";
import { useEffect, useState } from "react";
import axios from "axios";

const ManageCollabs = () => {
  const [collabs, setCollabs] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedCollab, setSelectedCollab] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchCollabs = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/collabs");

      setCollabs(res.data);
    } catch (err) {
      console.error(err);
    }
  };
  

  useEffect(() => {
    fetchCollabs();
  }, []);

  const filteredCollabs = collabs.filter((c) => {
    const matchesSearch =
(c.creator_id?.creator_name || "")
.toLowerCase()
.includes(search.toLowerCase()) ||

(c.requirement_id?.title || "")
.toLowerCase()
.includes(search.toLowerCase());

    const matchesStatus = statusFilter === "" || c.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

const openModal = (collab) => {
  setSelectedCollab(collab);
  setShowModal(true);
};

const closeModal = () => {
  setShowModal(false);
  setSelectedCollab(null);
};

const terminateCollab = async (id) => {
  if (!window.confirm("Terminate this collaboration?")) return;

  try {
    await axios.put(`http://localhost:5000/api/collabs/respond/${id}`, {
      status: "Rejected",
    });

    fetchCollabs();
  } catch (err) {
    console.error(err);
  }
};
  return (
    <div className={style.collabWrap}>
      {/* Header */}
      <div className={style.collabHeader}>
        <h2>COLLAB CONTROL</h2>
        <p>Track, manage and monitor creator collaborations</p>
      </div>

      {/* Filters */}
      <div className={style.collabFilters}>
        <input
type="text"
placeholder="Search by creator or project"
value={search}
onChange={(e) => setSearch(e.target.value)}
/>

       <select
value={statusFilter}
onChange={(e) => setStatusFilter(e.target.value)}
>
<option value="">All Status</option>
<option value="Pending">Pending</option>
<option value="Ongoing">Ongoing</option>
<option value="Completed">Completed</option>
<option value="Rejected">Rejected</option>
</select>

      </div>
      {/* <select>
          <option>All Types</option>
          <option>Brand</option>
          <option>Creator</option>
          <option>Agency</option>
        </select> */}

      {/* Table */}
      <div className={style.collabTableBox}>
        <table className={style.collabTable}>
          <thead>
            <tr>
              <th>#</th>
              <th>Creator</th>
              <th>Collaborator</th>
              <th>Project</th>
              <th>Started At</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCollabs.map((collab, index) => (
              <tr key={collab._id}>
                <td>{index + 1}</td>

                <td>{collab.creator_id?.creator_name}</td>

                <td>{collab.collaborater_id?.collaborater_name}</td>

                <td>{collab.requirement_id?.title}</td>

                <td>{new Date(collab.created_at).toLocaleDateString()}</td>

                <td
                  className={`${style.status} ${
                    collab.status === "Ongoing"
                      ? style.active
                      : collab.status === "Completed"
                        ? style.done
                        : style.cancel
                  }`}
                >
                  {collab.status}
                </td>

                <td>
                  <button
                    className={style.btnView}
                    onClick={() => openModal(collab)}
                  >
                    View
                  </button>

                  <button
                    className={style.btnTerminate}
                    onClick={() => terminateCollab(collab._id)}
                  >
                    Terminate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {showModal && selectedCollab && (
          <div className={style.modalOverlay}>
            <div className={style.modalBox}>
              <h3>Collaboration Details</h3>

              <div className={style.modalContent}>
                <p>
                  <strong>Creator:</strong>
                  {selectedCollab.creator_id?.creator_name}
                </p>

                <p>
                  <strong>Collaborator:</strong>
                  {selectedCollab.collaborater_id?.collaborater_name}
                </p>

                <p>
                  <strong>Project:</strong>
                  {selectedCollab.requirement_id?.title}
                </p>

                <p>
                  <strong>Started At:</strong>
                  {new Date(selectedCollab.created_at).toLocaleString()}
                </p>

                <p>
                  <strong>Status:</strong>
                  {selectedCollab.status}
                </p>
              </div>

              <button className={style.btnClose} onClick={closeModal}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageCollabs;
