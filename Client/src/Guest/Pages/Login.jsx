import React, { useState } from "react";
import styles from "./Login.module.css";
import axios from "axios";
import { useNavigate } from "react-router";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();

  const showMessage = (text, type = "success") => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const Loginbtn = async () => {
    if (!email.trim() || !password.trim()) {
      showMessage("Email and password are required", "error");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/Login", {
        email,
        password,
      });
      console.log("LOGIN RESPONSE:", res.data);

      const { role, id, name, avatar, message } = res.data;

      if (!role) {
        showMessage(message || "Invalid email or password", "error");
        return;
      }

     showMessage(message || "Login successful!");

if (role === "creator") {
  sessionStorage.setItem("crid", id);
  sessionStorage.setItem("creator_name", name);
  sessionStorage.setItem("creator_avatar", avatar);

  navigate("/Creator/home");

} else if (role === "collaborater") {
  sessionStorage.setItem("clid", id);
  sessionStorage.setItem("collaborater_name", name);
  sessionStorage.setItem("collaborater_avatar", avatar);

  navigate("/Collaborator/home");

} else if (role === "admin") {
  sessionStorage.setItem("aid", id);
  navigate("/admin/");
}
    } catch (err) {
      showMessage(
        err.response?.data?.message || "Invalid email or password",
        "error",
      );
    }
  };

  return (
    <div className={styles.page}>
      {notification && (
        <div
          className={
            notification.type === "success"
              ? styles.successMessage
              : styles.errorMessage
          }
        >
          {notification.text}
        </div>
      )}

      {/* ── Left: Typography ── */}
      <div className={styles.left}>
        <p className={styles.tagline}>Creative Platform</p>

        <span className={styles.headingWhite}>Welcome</span>
        <span className={styles.headingOrange}>To Creo.</span>

        <p className={styles.description}>
          A space where creators and collaborators connect, build, and bring
          ideas to life. Sign in to access your workspace.
        </p>

        <div className={styles.bottomLabel}>
          <span>Create </span>
          <span>/ Collaborate</span>
        </div>
      </div>

      {/* ── Right: Card ── */}
      <div className={styles.right}>
        <div className={styles.card}>
          <h1 className={styles.cardTitle}>
            Sign<span> In</span>
          </h1>
          <p className={styles.cardSubtitle}>
            Enter your credentials to continue
          </p>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button onClick={Loginbtn}>Log In</button>

          <div className={styles.divider} />

          <p className={styles.register}>
            New here? <span>Create an account</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
