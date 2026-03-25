import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./ManageType.css";
import axios from "axios";

const ManageCategory = () => {
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);

  const payload = { type_name: category };

  const openAdd = () => {
    setCategory("");
    setEditId(null);
    setShow(true);
  };

  const openEdit = (cat) => {
    setCategory(cat.type_name);
    setEditId(cat._id);
    setShow(true);
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/fetchCategory");
      setCategories(res.data.Categories);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const saveCategory = async () => {
    if (!category.trim()) return;
    try {
      if (editId) {
        await axios.put(
          `http://localhost:5000/admin/editCategory/${editId}`,
          payload
        );
      } else {
        await axios.post(
          "http://localhost:5000/admin/addCategory",
          payload
        );
      }
      setShow(false);
      setCategory("");
      setEditId(null);
      fetchCategories();
    } catch (err) {
      console.log(err);
    }
  };

  const deleteCategory = async (id) => {
    try {
      await axios.delete(
        `http://localhost:5000/admin/deleteCategory/${id}`
      );
      fetchCategories();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="main-content">
      <div className="manage-wrap">
        <div className="top-bar">
          <div>
            <h2>CATEGORY VAULT</h2>
            <p>Organize, edit and control platform categories</p>
          </div>
          <button className="add-btn" onClick={openAdd}>
            + Add Category
          </button>
        </div>

        <div className="table-box">
          <table className="category-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Category Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 && (
                <tr>
                  <td colSpan="3" className="empty-cell">
                    No categories found.
                  </td>
                </tr>
              )}
              {categories.map((cat, index) => (
                <tr key={cat._id}>
                  <td>{index + 1}</td>
                  <td>{cat.type_name}</td>
                  <td>
                    {/* <button className="btn-view">View</button> */}
                    <button className="btn-edit" onClick={() => openEdit(cat)}>
                      Edit
                    </button>
                    <button
                      className="btn-del"
                      onClick={() => {
  if (window.confirm("Delete this category?")) {
    deleteCategory(cat._id);
  }
}}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {show && (
          <div className="modal-backdrop-custom">
            <div className="modal-box">
              <h4>{editId ? "EDIT CATEGORY" : "ADD CATEGORY"}</h4>
              <input
                type="text"
                placeholder="Category name"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
              <div className="modal-actions">
                <button className="btn-cancel" onClick={() => setShow(false)}>
                  Cancel
                </button>
                <button className="btn-save" onClick={saveCategory}>
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageCategory;
