import { Link, useRouteError } from "react-router";

import styles from "./ErrorPage.module.css";

export default function ErrorPage() {
  const error = useRouteError();
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Error</h1>
      <p className={styles.message}>
        {error.status ? `${error.status} ${error.statusText}` : error.message}
      </p>
      <Link to="/" className={styles.back}>
        ← back to dashboard
      </Link>
    </main>
  );
}
