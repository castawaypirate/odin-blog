import { useState, useEffect } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import usePosts from "../hooks/usePosts";

import styles from "./ReviewPosts.module.css";

export default function PostsReview() {
  const { getReviewPosts } = usePosts();
  const [search, setSearch] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    async function fetchReviewPost() {
      setLoading(true);
      const res = await getReviewPosts(signal);
      if (res.aborted) return;
      if (res.ok) {
        setPosts(res.posts);
        setLoading(false);
      } else {
        setError(new Error("Failed to fetch posts for review"));
      }
    }

    fetchReviewPost();

    return () => controller.abort();
  }, [getReviewPosts]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const searchedReviewPosts = (title, body, username) => {
    if (!search) {
      return true;
    }

    if (
      title.toLowerCase().includes(search.toLowerCase()) ||
      body.toLowerCase().includes(search.toLowerCase()) ||
      username.toLowerCase().includes(search.toLowerCase())
    ) {
      return true;
    }
    return false;
  };

  if (error) throw error;

  if (loading) return <></>;

  const visiblePosts = posts.filter((p) =>
    searchedReviewPosts(p.title, p.body, p.user.username),
  );

  return (
    <div>
      <h1>Review</h1>
      <div className={styles.toolbar}>
        <input
          type="search"
          name="search"
          className={styles.search}
          placeholder="Search posts..."
          value={search}
          onChange={handleSearch}
        />
      </div>

      <div className={styles.postList}>
        {posts.length > 0 ? (
          visiblePosts.length > 0 ? (
            visiblePosts.map((p) => (
              <div key={p.id}>
                <Link to={`/review/${p.id}`} className={styles.postTitle}>
                  {p.title}
                </Link>
                <div className={styles.postMeta}>
                  <span>by {p.user.username}</span>
                  <span>created {format(p.createdAt, "MMM d, yyyy")}</span>
                  <span>updated {format(p.updatedAt, "MMM d, yyyy")}</span>
                </div>
              </div>
            ))
          ) : (
            <div>No posts found</div>
          )
        ) : (
          <div>No posts to review</div>
        )}
      </div>
    </div>
  );
}
