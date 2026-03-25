import { useState } from "react";
import axios from "axios";
import styles from "./CollaboratorSignup.module.css";

const CollaboratorSignup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload = {
        collaborater_name: formData.name,
        collaborater_email: formData.email,
        collaborater_password: formData.password,
      };

      const res = await axios.post(
        "http://localhost:5000/collaborater/register",
        payload
      );

      alert(res.data.message);

      window.location.href = "/guest/Login";
    } catch (err) {
      setErrors({
        api: err.response?.data?.message || "Signup failed. Try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Accent Background */}
      <div className={styles.accentWrapper}>
        <div className={`${styles.accentCircle} ${styles.circleOne}`} />
        <div className={`${styles.accentCircle} ${styles.circleTwo}`} />
        <div className={`${styles.accentCircle} ${styles.circleThree}`} />
      </div>

      {/* Left Section */}
      <div className={styles.leftSection}>
        <div className={styles.content}>
          <div className={styles.header}>
            <h1 className={styles.title}>Join as a Collaborator</h1>
            <p className={styles.subtitle}>
              Where imagination meets execution. Create, collaborate, and
              showcase your work to the world.
            </p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`${styles.input} ${
                  errors.name ? styles.inputError : ""
                }`}
                placeholder="Enter your full name"
              />
              {errors.name && <span className={styles.error}>{errors.name}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`${styles.input} ${
                  errors.email ? styles.inputError : ""
                }`}
                placeholder="your.email@example.com"
              />
              {errors.email && <span className={styles.error}>{errors.email}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`${styles.input} ${
                  errors.password ? styles.inputError : ""
                }`}
                placeholder="Minimum 8 characters"
              />
              {errors.password && (
                <span className={styles.error}>{errors.password}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`${styles.input} ${
                  errors.confirmPassword ? styles.inputError : ""
                }`}
                placeholder="Re-enter your password"
              />
              {errors.confirmPassword && (
                <span className={styles.error}>{errors.confirmPassword}</span>
              )}
            </div>

            {errors.api && <p className={styles.error}>{errors.api}</p>}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? "Creating account..." : "JOIN AS COLLABORATOR →"}
            </button>
          </form>

          <p className={styles.loginText}>
            Already have an account?{" "}
            <a href="/guest/Login" className={styles.loginLink}>
              Login to CoCreate
            </a>
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className={styles.rightSection}>
        <img src="/statue.png" alt="Classical statue" className={styles.statueImage} />
      </div>
    </div>
  );
};

export default CollaboratorSignup;
