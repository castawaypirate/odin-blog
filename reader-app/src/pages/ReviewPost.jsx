import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { format } from "date-fns";
import usePosts from "../hooks/usePosts";
import useComments from "../hooks/useComments";
import { useAuth } from "../contexts/AuthContext";

import styles from "./PostPage.module.css";

export default function ReviewPost() {
  const { id } = useParams();
  return <ReviewPostContent id={id} key={id} />;
}

function ReviewPostContent({ id }) {
  const { getReviewPost } = usePosts();
  const { createReviewComment, editReviewComment, deleteReviewComment } =
    useComments();
  const [post, setPost] = useState(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentErrors, setCommentErrors] = useState([]);
  const [commentDeleteErrors, setCommentDeleteErrors] = useState({});
  const [commentEditErrors, setCommentEditErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    async function fetchReviewPost() {
      setLoading(true);
      const res = await getReviewPost(id, signal);
      if (res.aborted) return;
      if (res.ok) {
        setPost(res.post);
        setLoading(false);
      } else {
        setError(new Error("Failed to load post"));
      }
    }
    fetchReviewPost();

    return () => controller.abort();
  }, [getReviewPost, id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setCommentErrors([]);
    const data = {
      body: comment,
      review: true,
    };
    const res = await createReviewComment(post.id, data);

    setSubmitting(false);
    if (res.ok) {
      setComment("");
      setPost((prev) => ({
        ...prev,
        comments: [res.comment, ...prev.comments],
      }));

      return;
    }

    setCommentErrors(res.errors);
  };

  const handleCommentChange = (e) => {
    setComment(e.target.value);
  };

  const handleCommentDelete = async (postId, commentId) => {
    setCommentDeleteErrors({});
    setDeletingId(commentId);
    const res = await deleteReviewComment({ postId, commentId });
    setDeletingId(null);
    // if (res.ok || res.status === 404) doesn't work because it may indicates the post is missing
    if (res.ok) {
      setPost((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId),
      }));
      return;
    }

    setCommentDeleteErrors({ id: commentId, errors: res.errors });
  };

  const handleEdit = (id, body) => {
    setEditingId(id);
    setEditText(body);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
    setCommentEditErrors(null);
  };

  const handleEditChange = (e) => {
    setEditText(e.target.value);
  };

  const submitEdit = async () => {
    setEditSubmitting(true);
    setCommentEditErrors(null);
    const data = {
      body: editText,
      review: true,
    };

    const res = await editReviewComment(
      { postId: post.id, commentId: editingId },
      data,
    );

    setEditSubmitting(false);
    if (res.ok) {
      setPost((prev) => {
        const updated = {
          ...prev,
          comments: [
            ...prev.comments.filter((x) => x.id !== res.comment.id),
            res.comment,
          ],
        };

        updated.comments = updated.comments.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        );
        return updated;
      });

      setEditingId(null);
      setEditText("");

      return;
    }

    setCommentEditErrors({ id: editingId, errors: res.errors });
  };

  if (error) throw error;

  if (loading) return <></>;

  return (
    <div>
      <article className={styles.post}>
        <h1 className={styles.title}>{post.title}</h1>
        <div className={styles.meta}>
          <span>by {post.user.username}</span>
          <span>created {format(post.createdAt, "MMM d, yyyy")}</span>
          <span>updated {format(post.updatedAt, "MMM d, yyyy")}</span>
        </div>
        <p className={styles.body}>{post.body}</p>
      </article>

      <section className={styles.comments}>
        <h2 className={styles.commentsTitle}>Comments</h2>

        <form className={styles.commentForm} onSubmit={handleCommentSubmit}>
          <div className={styles.row}>
            <input
              type="text"
              name="body"
              className={styles.input}
              value={comment}
              onChange={handleCommentChange}
              placeholder="Add a comment..."
            />
            <button
              className={styles.button}
              disabled={submitting}
              type="submit"
            >
              Comment
            </button>
          </div>

          {commentErrors.length
            ? commentErrors.map((error, index) => (
                <p key={index} className={styles.error}>
                  {error.msg}
                </p>
              ))
            : ""}
        </form>

        <div className={styles.commentList}>
          {post.comments.length > 0 ? (
            post.comments.map((c) => (
              <div key={c.id} className={styles.comment}>
                {c.id !== editingId ? (
                  <p className={styles.commentBody}>{c.body}</p>
                ) : (
                  <div className={styles.row}>
                    <input
                      type="text"
                      name="body"
                      className={styles.input}
                      value={editText}
                      onChange={handleEditChange}
                    />
                    <button
                      className={styles.button}
                      disabled={editSubmitting}
                      onClick={submitEdit}
                      type="button"
                    >
                      Save
                    </button>
                  </div>
                )}

                {commentEditErrors?.id === c.id &&
                  commentEditErrors.errors.map((error, index) => (
                    <p key={index} className={styles.error}>
                      {error.msg}
                    </p>
                  ))}
                {commentDeleteErrors?.id === c.id &&
                  commentDeleteErrors.errors.map((error, index) => (
                    <p key={index} className={styles.error}>
                      {error.msg}
                    </p>
                  ))}

                <div className={styles.meta}>
                  <span className={styles.author}>{c.user.username}</span>
                  <span>{format(c.createdAt, "MMM d, yyyy")}</span>
                  {user &&
                    c.user.id === user.id &&
                    (c.id !== editingId ? (
                      <button
                        type="button"
                        onClick={() => handleEdit(c.id, c.body)}
                      >
                        edit
                      </button>
                    ) : (
                      <button type="button" onClick={cancelEdit}>
                        cancel
                      </button>
                    ))}
                  {user && c.user.id === user.id && (
                    <button
                      type="button"
                      disabled={c.id === deletingId}
                      onClick={() => handleCommentDelete(post.id, c.id)}
                    >
                      delete
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div>No comments for this post yet</div>
          )}
        </div>
      </section>
    </div>
  );
}
