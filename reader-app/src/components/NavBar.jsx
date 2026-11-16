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
        <div className={styles.links}>
          <NavLink to="/">Posts</NavLink>
          {loading ? (
            <></>
          ) : (
            <>
              {isAuthorized("Author") && <NavLink to="/review">Review</NavLink>}
            </>
          )}
        </div>

        <div className={styles.account}>
          {loading ? (
            <></>
          ) : (
            <>
              {user ? (
                <>
                  <span className={styles.username}>{user.username}</span>
                  {/* <NavLink onClick={handleLogout}>Logout</NavLink> */}
                  <button className={styles.logout} onClick={handleLogout}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login">Login</NavLink>
                  <NavLink to="/register">Register</NavLink>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
