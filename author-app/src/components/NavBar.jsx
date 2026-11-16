import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../contexts/AuthContext";

import styles from "./NavBar.module.css";

export default function NavBar() {
  const { user, logout, loading, isAuthorized } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (await logout()) {
      navigate("/", { replace: true });
      return;
    }
    alert("Something went wrong");
  };

  return (
    <nav className={styles.nav}>
      <div className={styles.navContent}>
        {loading ? (
          <></>
        ) : (
          <>
            {user ? (
              <div className={styles.dashboardHeader}>
                <div className={styles.links}>
                  {isAuthorized("Author") && (
                    <NavLink to="/">Dashboard</NavLink>
                  )}
                  {isAuthorized("Author") && (
                    <NavLink to="/create">Create</NavLink>
                  )}
                </div>
                <div className={styles.account}>
                  <span className={styles.username}>{user.username}</span>
                  <button className={styles.logout} onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.authHeader}>
                <div className={styles.links}>
                  <NavLink to="/login">Login</NavLink>
                  <NavLink to="/register">Register</NavLink>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </nav>
  );
}
