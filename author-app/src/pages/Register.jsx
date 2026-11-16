import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import styles from "./AuthForm.module.css";

export default function Register() {
  const { register, fetchAuthor } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirm: "",
    secret: "",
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
    if (!formData.secret) {
      setErrors([{ msg: "Secret cannot be empty" }]);
    } else if (await register(formData, setErrors)) {
      const response = await fetchAuthor();
      if (response.ok) {
        navigate("/", { replace: true });
        return;
      }
      setErrors([{ msg: "Account was created, please log in" }]);
      return;
    }
    setSubmitting(false);
    setFormData((prev) => ({
      ...prev,
      password: "",
      confirm: "",
      secret: "",
    }));
  };

  return (
    <>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1>Register</h1>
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
            autoComplete="new-password"
          />
        </div>
        <div>
          <label htmlFor="confirm">Confirm password</label>
          <input
            onChange={handleChange}
            type="password"
            name="confirm"
            id="confirm"
            value={formData.confirm}
            autoComplete="new-password"
          />
        </div>
        <div>
          <label htmlFor="secret">Secret</label>
          <input
            onChange={handleChange}
            type="password"
            name="secret"
            id="secret"
            value={formData.secret}
            autoComplete="off"
          />
        </div>
        <button disabled={submitting} type="submit">
          Register
        </button>
      </form>
    </>
  );
}
