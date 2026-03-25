import React, { useState } from "react";
import axios from "axios";
import styles from "./Settings.module.css";
import { useNavigate } from "react-router-dom";

const Settings = () => {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const crid = sessionStorage.getItem("crid");
  const clid = sessionStorage.getItem("clid");

  const role = crid ? "creator" : "collaborater";
  const id = crid || clid;

  /* Update Name */

  const updateName = async () => {
    await axios.put(`http://localhost:5000/settings/update/${role}/${id}`, {
      name,
    });

    alert("Profile updated");
  };

  /* Update Password */

  const updatePassword = async () => {
    await axios.put(`http://localhost:5000/settings/password/${role}/${id}`, {
      password,
    });

    alert("Password updated");
    setPassword("");
  };

  /* Logout */

  const logout = () => {
    sessionStorage.clear();
    navigate("/guest/");
  };

  return (
    <div className={styles.manageWrap}>
      <div className={styles.topBar}>
        <div>
          <h2>SETTINGS</h2>
          <p>Manage account preferences</p>
        </div>
      </div>

      <div className={styles.tableBox}>
        <table className={styles.settingsTable}>
          <thead>
            <tr>
              <th>Setting</th>
              <th>Value</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Name</td>

              <td>
                <input
                  className={styles.input}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </td>

              <td>
                <button className={styles.btnEdit} onClick={updateName}>
                  Update
                </button>
              </td>
            </tr>

            <tr>
              <td>Password</td>

              <td>
                <input
                  type="password"
                  className={styles.input}
                  placeholder="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </td>

              <td>
                <button className={styles.btnEdit} onClick={updatePassword}>
                  Change
                </button>
              </td>
            </tr>

            <tr>
              <td>Logout</td>

              <td>End current session</td>

              <td>
                <button className={styles.logoutBtn} onClick={logout}>
                  Logout
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Settings;
