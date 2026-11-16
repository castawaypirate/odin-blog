import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { format } from "date-fns";
import { usePosts } from "../hooks/usePosts";

import styles from "./ViewPost.module.css";

export default function ViewPost() {
  const { getAuthorPost, deletePost } = usePosts();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deletingError, setDeletingError] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    async function getPost() {
      setLoading(true);
      const res = await getAuthorPost(id, signal);
      if (res.aborted) return;
      if (res.ok) {
        setPost(res.post);
        setLoading(false);
      } else if (res.status === 404) {
        setError(new Error("Post not found"));
      } else {
        setError(new Error("Failed to load post"));
      }
    }
    getPost();

    return () => {
      controller.abort();
    };
  }, [getAuthorPost, id]);

  const handleDeletePost = async (id) => {
    setDeletingError(null);
    setDeleteSubmitting(true);
    const response = await deletePost(id);
    setDeleteSubmitting(false);
    if (response.ok || response.status === 404) {
      navigate("/", { replace: true });
      return;
    }

    setDeletingError({ errors: response.errors });
  };

  if (error) throw error;

  if (loading) return <></>;

  return (
    <article className={styles.post}>
      <h1 className={styles.title}>{post.title}</h1>
      <div className={styles.meta}>
        <span>{post.state}</span>
        <span>created {format(post.createdAt, "MMM d, yyyy")}</span>
        <span>updated {format(post.updatedAt, "MMM d, yyyy")}</span>
        <Link to={`/edit/${post.id}`}>edit</Link>
        <button
          disabled={deleteSubmitting}
          onClick={() => handleDeletePost(post.id)}
        >
          delete
        </button>
      </div>
      {deletingError &&
        deletingError.errors.map((error, index) => (
          <p key={index} className={styles.error}>
            {error.msg}
          </p>
        ))}
      <p className={styles.body}>{post.body}</p>
      <Link to="/" className={styles.back}>
        ← back to dashboard
      </Link>
    </article>
  );
}
