import { Outlet } from "react-router";
import NavBar from "./components/NavBar";
import { AuthProvider } from "./contexts/AuthContext";

import styles from "./App.module.css";

function App() {
  return (
    <AuthProvider>
      <NavBar />
      <main className={styles.main}>
        <Outlet />
      </main>
    </AuthProvider>
  );
}

export default App;
