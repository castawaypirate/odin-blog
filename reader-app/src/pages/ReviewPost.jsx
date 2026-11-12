import { useState, useEffect } from "react";
import usePosts from "../hooks/usePosts";
import { useParams } from "react-router";
import useComments from "../hooks/useComments";

export default function ReviewPost() {
  const { id } = useParams();
  return <ReviewPostContent id={id} key={id} />;
}

function ReviewPostContent({ id }) {
  const { getReviewPost } = usePosts();
  const { createReviewComment, deleteReviewComment } = useComments();
  const [post, setPost] = useState(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [commentErrors, setCommentErrors] = useState([]);
  const [commentDeleteErrors, setCommentDeleteErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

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

  if (error) throw error;

  if (loading) return <></>;

  return (
    <div>
      <h1>{post?.title}</h1>
      <p>{post?.body}</p>
      <div>{post?.user.username}</div>
      <div>{post?.createdAt}</div>
      <div>{post?.updatedAt}</div>
      <div>---</div>
      <div>
        <form onSubmit={handleCommentSubmit}>
          {commentErrors.length
            ? commentErrors.map((error, index) => (
                <p key={index}>{error.msg}</p>
              ))
            : ""}
          <input
            type="text"
            name="body"
            value={comment}
            onChange={handleCommentChange}
          />
          <button disabled={submitting} type="submit">
            Comment
          </button>
        </form>
      </div>
      <div>---</div>
      <div>
        {post?.comments.length > 0 ? (
          <>
            {post?.comments.map((c) => (
              <div key={c.id}>
                <div>{c.body}</div>
                <div>{c.createdAt}</div>
                <div>{c.updatedAt}</div>
                <div>{c.user.username}</div>
                {commentDeleteErrors?.id === c.id
                  ? commentDeleteErrors.errors.map((error, index) => (
                      <p key={index}>{error.msg}</p>
                    ))
                  : ""}
                <button
                  type="button"
                  disabled={c.id === deletingId}
                  onClick={() => handleCommentDelete(post.id, c.id)}
                >
                  Delete
                </button>
                <div>---</div>
              </div>
            ))}
          </>
        ) : (
          <div>No comments for this post yet</div>
        )}
      </div>
    </div>
  );
}
