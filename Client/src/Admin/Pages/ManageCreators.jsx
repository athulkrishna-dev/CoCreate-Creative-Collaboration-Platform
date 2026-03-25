import React from "react";
import style from "./ManageCreator.module.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect, useState } from "react";
import axios from "axios";

const ManageCreators = () => {
  const [creators, setCreators] = useState([]);
const [search, setSearch] = useState("");
const [typeFilter, setTypeFilter] = useState("");
const [statusFilter, setStatusFilter] = useState("");
const [types, setTypes] = useState([]);

const fetchTypes = async () => {
  try {
    const res = await axios.get("http://localhost:5000/admin/fetchCategory");
    setTypes(res.data.Categories);
  } catch (err) {
    console.error(err);
  }
};

const fetchCreators = async () => {
  try {
    const res = await axios.get("http://localhost:5000/admin/creators");
    setCreators(res.data);
  } catch (err) {
    console.error(err);
  }
};

useEffect(() => {
  fetchTypes();
  fetchCreators();

}, []);
const handleAction = async (creatorId, action) => {
  try {

    if (action === "delete") {
      if (!window.confirm("Delete this creator?")) return;
      await axios.delete(`http://localhost:5000/admin/creator/${creatorId}`);
    }

    if (action === "ban") {
      await axios.put(`http://localhost:5000/admin/creator/ban/${creatorId}`);
    }

    if (action === "unban") {
      await axios.put(`http://localhost:5000/admin/creator/unban/${creatorId}`);
    }

    fetchCreators();

  } catch (err) {
    console.error(err);
  }
};

const filteredCreators = creators.filter((c) => {

const matchesSearch =
(c.creator_name || "").toLowerCase().includes(search.toLowerCase()) ||
(c.creator_email || "").toLowerCase().includes(search.toLowerCase());

const matchesType =
typeFilter === "" ||
c.type_id?.type_name === typeFilter;

const matchesStatus =
statusFilter === "" ||
c.status === statusFilter;

return matchesSearch && matchesType && matchesStatus;

});
  return (
    <div className={style.main}>
      {/* Page Header */}
      <div className={style.header}>
        <h2>CREATOR CONTROL</h2>
        <p>Review activity, manage access, and keep the platform safe</p>
      </div>

      {/* Controls */}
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
value={typeFilter}
onChange={(e) => setTypeFilter(e.target.value)}
>

<option value="">All Types</option>

{types.map((type) => (

<option key={type._id} value={type.type_name}>
{type.type_name}
</option>

))}

</select>

<select
className="form-select"
value={statusFilter}
onChange={(e) => setStatusFilter(e.target.value)}
>
  <option value="">All Status</option>
  <option>Active</option>
  <option>Banned</option>
</select>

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

{filteredCreators.map((creator) => (

<tr key={creator._id}>

<td>{creator.creator_name}</td>

<td>{creator.creator_email}</td>

<td>{creator.type_id?.type_name}</td>

<td>
<span className={
creator.status === "Active"
? style.active
: style.banned
}>
{creator.status}
</span>
</td>

<td>

<select
className="form-select form-select-sm"
onChange={(e) =>
handleAction(creator._id, e.target.value)
}
>

<option value="">Choose</option>

{creator.status === "Active" && (
<option value="ban">Ban</option>
)}

{creator.status === "Banned" && (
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

export default ManageCreators;
