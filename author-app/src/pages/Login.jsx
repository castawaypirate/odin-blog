import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router";
import styles from "./AuthForm.module.css";

export default function Login() {
  const { login, fetchAuthor } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [errors, setErrors] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSubmitting(true);
    if (await login(formData, setErrors)) {
      const response = await fetchAuthor();
      if (response.ok) {
        navigate("/", { replace: true });
        return;
      }
      setErrors(response.errors);
    }
    setSubmitting(false);
    setFormData((prev) => ({
      ...prev,
      password: "",
    }));
  };

  return (
    <>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1>Login</h1>
        {errors.length
          ? errors.map((error, index) => (
              <p key={index} className={styles.error}>
                {error.msg}
              </p>
            ))
          : ""}
        <div>
          <label htmlFor="username">Username</label>
          <input
            onChange={handleChange}
            type="text"
            name="username"
            id="username"
            value={formData.username}
            autoComplete="username"
          />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            onChange={handleChange}
            type="password"
            name="password"
            id="password"
            value={formData.password}
            autoComplete="current-password"
          />
        </div>
        <button disabled={submitting} type="submit">
          Login
        </button>
      </form>
    </>
  );
}
