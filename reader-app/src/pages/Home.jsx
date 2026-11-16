import { useEffect, useState } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import usePosts from "../hooks/usePosts";

import styles from "./Home.module.css";

export default function Home() {
  const { getPosts } = usePosts();
  const [search, setSearch] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    async function getPublishedPosts() {
      setLoading(true);
      const res = await getPosts(signal);
      if (res.aborted) return;
      if (res.ok) {
        setPosts(res.posts);

        setLoading(false);
      } else {
        setError(new Error("Failed to load posts"));
      }
    }
    getPublishedPosts();

    return () => controller.abort();
  }, [getPosts]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const searchedPosts = (title, body, username) => {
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

  if (error) {
    throw error;
  }

  if (loading) {
    return <></>;
  }

  const visiblePosts = posts.filter((p) =>
    searchedPosts(p.title, p.body, p.user.username),
  );

  return (
    <div>
      <h1>Posts</h1>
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
          <>
            {visiblePosts.length > 0 ? (
              <>
                {visiblePosts.map((p) => (
                  <div key={p.id}>
                    <Link to={`/post/${p.id}`} className={styles.postTitle}>
                      {p.title}
                    </Link>
                    <div className={styles.postMeta}>
                      <span>by {p.user.username}</span>
                      {p.publishedAt && (
                        <span>{format(p.publishedAt, "MMM d, yyyy")}</span>
                      )}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div>No posts found</div>
            )}
          </>
        ) : (
          <div>No posts yet</div>
        )}
      </div>
    </div>
  );
}
