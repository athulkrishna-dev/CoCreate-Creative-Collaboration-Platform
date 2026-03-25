import { useEffect, useState } from "react";
import axios from "axios";
import styles from "./CreatorSignup.module.css";

const CreatorSignup = () => {
  const [categories, setCategories] = useState([]);
  const [categoryid, setCategoryid] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  /* ---------------- FETCH CATEGORIES (UNCHANGED BACKEND) ---------------- */
  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/fetchCategory");
      setCategories(res.data.Categories);
    } catch (err) {
      console.error(err);
      setCategories([]);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  /* ---------------- HANDLE INPUT ---------------- */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  /* ---------------- VALIDATION ---------------- */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!categoryid) newErrors.category = "Please select creator type";

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ---------------- SUBMIT (BACKEND SAME) ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload = {
        creator_name: formData.name,
        creator_email: formData.email,
        creator_password: formData.password,
        type_id: categoryid,
      };

      const res = await axios.post(
        "http://localhost:5000/creator/register",
        payload
      );

      alert(res.data.message);
      window.location.href = "/guest/Login";
    } catch (err) {
      setErrors({
        api: err.response?.data?.message || "Registration failed",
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

      {/* LEFT */}
      <div className={styles.leftSection}>
        <div className={styles.content}>
          <div className={styles.header}>
            <h1 className={styles.title}>Join as a Creator</h1>
            <p className={styles.subtitle}>
              Share your vision, build your audience, and collaborate with
              creators across the world.
            </p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            {/* NAME */}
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
              />
              {errors.name && <span className={styles.error}>{errors.name}</span>}
            </div>

            {/* EMAIL */}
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
              />
              {errors.email && (
                <span className={styles.error}>{errors.email}</span>
              )}
            </div>

            {/* CATEGORY */}
            <div className={styles.formGroup}>
              <label className={styles.label}>Creator Type</label>
              <select
                value={categoryid}
                onChange={(e) => setCategoryid(e.target.value)}
                className={`${styles.input} ${
                  errors.category ? styles.inputError : ""
                }`}
              >
                <option value="">Select creator type</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.type_name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <span className={styles.error}>{errors.category}</span>
              )}
            </div>

            {/* PASSWORD */}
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
              />
              {errors.password && (
                <span className={styles.error}>{errors.password}</span>
              )}
            </div>

            {/* CONFIRM */}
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
              />
              {errors.confirmPassword && (
                <span className={styles.error}>
                  {errors.confirmPassword}
                </span>
              )}
            </div>

            {errors.api && <p className={styles.error}>{errors.api}</p>}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? "Creating account..." : "JOIN AS CREATOR →"}
            </button>
          </form>
          <p className={styles.loginText}>
  Already have an account?{" "}
  <a href="/guest/Login" className={styles.loginLink}>
    Login to Cocreate
  </a>
</p>
        </div>
      </div>

      {/* RIGHT IMAGE */}
      <div className={styles.rightSection}>
        <img src="/statue.png" alt="statue" className={styles.statueImage} />
      </div>
    </div>
  );
};

export default CreatorSignup;
