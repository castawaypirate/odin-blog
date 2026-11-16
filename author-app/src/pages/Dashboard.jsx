import { useEffect, useState, useRef } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import { usePosts } from "../hooks/usePosts";

import styles from "./Dashboard.module.css";

export default function Dashboard() {
  const { getAuthorPosts, deletePost } = usePosts();
  const [search, setSearch] = useState("");
  const [stateChecked, setStateChecked] = useState(
    new Set(["Draft", "Review", "Publish"]),
  );
  const [posts, setPosts] = useState([]);
  const [deletingId, setDeletingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingError, setDeletingError] = useState(null);
  const controller = useRef(null);

  useEffect(() => {
    controller.current = new AbortController();
    const signal = controller.current.signal;

    async function getPosts() {
      setLoading(true);
      const res = await getAuthorPosts(signal);
      if (res.aborted) return;
      if (res.ok) {
        setPosts(res.posts);
        setLoading(false);
      } else {
        setError(new Error("Failed to load posts"));
      }
    }
    getPosts();

    return () => {
      controller.current.abort();
    };
  }, [getAuthorPosts]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const searchedPosts = (title, body) => {
    if (search === "") {
      return true;
    }
    if (
      title.toLowerCase().includes(search.toLowerCase()) ||
      body.toLowerCase().includes(search.toLowerCase())
    ) {
      return true;
    }
    return false;
  };

  const handleStateChecked = (e) => {
    setStateChecked((prev) => {
      const next = new Set(prev);
      if (next.has(e.target.value)) next.delete(e.target.value);
      else next.add(e.target.value);
      return next;
    });
  };

  const handleDeletePost = async (id) => {
    setDeletingId(id);
    setDeletingError(null);
    const response = await deletePost(id);
    setDeletingId(null);
    if (response.ok || response.status === 404) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
      return;
    }

    setDeletingError({ postId: id, errors: response.errors });
  };

  if (error) throw error;

  if (loading) {
    return <></>;
  }

  const visiblePosts = posts.filter(
    (p) => searchedPosts(p.title, p.body) && stateChecked.has(p.state),
  );

  return (
    <>
      <h1>Dashboard</h1>
      <div className={styles.toolbar}>
        <input
          type="search"
          value={search}
          className={styles.search}
          onChange={handleSearch}
          placeholder="Search posts..."
        />
        <div className={styles.checkboxGroup}>
          <input
            type="checkbox"
            id="draft"
            value="Draft"
            checked={stateChecked.has("Draft")}
            onChange={handleStateChecked}
          />
          <label htmlFor="draft">Draft</label>
          <input
            type="checkbox"
            id="review"
            value="Review"
            checked={stateChecked.has("Review")}
            onChange={handleStateChecked}
          />
          <label htmlFor="review">Review</label>
          <input
            type="checkbox"
            id="publish"
            value="Publish"
            checked={stateChecked.has("Publish")}
            onChange={handleStateChecked}
          />
          <label htmlFor="publish">Publish</label>
        </div>
      </div>
      <div className={styles.postList}>
        {posts?.length > 0 ? (
          visiblePosts.length > 0 ? (
            visiblePosts.map((post) => (
              <div key={post.id} className={styles.postItem}>
                <Link to={`/post/${post.id}`} className={styles.postTitle}>
                  {post.title}
                </Link>
                <div className={styles.postMeta}>
                  <span>{post.state}</span>
                  <span>created {format(post.createdAt, "MMM d, yyyy")}</span>
                  <span>updated {format(post.updatedAt, "MMM d, yyyy")}</span>
                  <Link to={`/edit/${post.id}`}>edit</Link>
                  <button
                    disabled={deletingId === post.id}
                    onClick={() => handleDeletePost(post.id)}
                  >
                    delete
                  </button>
                </div>
                {deletingError?.postId === post.id &&
                  deletingError.errors.map((error, index) => (
                    <p key={index} className={styles.error}>
                      {error.msg}
                    </p>
                  ))}
              </div>
            ))
          ) : (
            <div>No posts found</div>
          )
        ) : (
          <div>No posts yet</div>
        )}
      </div>
    </>
  );
}
