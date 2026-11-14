import { useState, useEffect } from "react";
import usePosts from "../hooks/usePosts";
import { useParams } from "react-router";
import useComments from "../hooks/useComments";
import { useAuth } from "../contexts/AuthContext";

export default function ViewPost() {
  const { id } = useParams();
  return <ViewPostContent id={id} key={id} />;
}

function ViewPostContent({ id }) {
  const { getPost } = usePosts();
  const { createComment, editComment, deleteComment } = useComments();
  const [post, setPost] = useState(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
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

    async function fetchPublishedPost() {
      setLoading(true);
      const res = await getPost(id, signal);
      if (res.aborted) return;
      if (res.ok) {
        setPost(res.post);
        setLoading(false);
      } else {
        setError(new Error("Failed to load post"));
      }
    }
    fetchPublishedPost();

    return () => controller.abort();
  }, [getPost, id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setCommentErrors([]);
    const data = {
      body: comment,
      review: false,
    };
    const res = await createComment(post.id, data);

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
    const res = await deleteComment({ postId, commentId });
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
  };

  const handleEditChange = (e) => {
    setEditText(e.target.value);
  };

  const submitEdit = async () => {
    setEditSubmitting(true);
    setCommentEditErrors({});
    const data = {
      body: editText,
      review: false,
    };

    const res = await editComment(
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
      <h1>{post?.title}</h1>
      <p>{post?.body}</p>
      <div>{post?.user.username}</div>
      <div>{post?.createdAt}</div>
      <div>{post?.updatedAt}</div>
      {user && (
        <>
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
        </>
      )}
      <div>---</div>
      <div>
        {post?.comments.length > 0 ? (
          <>
            {post?.comments.map((c) => (
              <div key={c.id}>
                {c.id !== editingId ? (
                  <div>{c.body}</div>
                ) : (
                  <input
                    type="text"
                    name="body"
                    value={editText}
                    onChange={handleEditChange}
                  />
                )}
                <div>{c.createdAt}</div>
                <div>{c.updatedAt}</div>
                <div>{c.user.username}</div>
                {commentEditErrors?.id === c.id
                  ? commentEditErrors.errors.map((error, index) => (
                      <p key={index}>{error.msg}</p>
                    ))
                  : ""}
                {commentDeleteErrors?.id === c.id
                  ? commentDeleteErrors.errors.map((error, index) => (
                      <p key={index}>{error.msg}</p>
                    ))
                  : ""}
                {user && c.user.id === user.id && (
                  <>
                    {c.id !== editingId ? (
                      <div>
                        <button
                          onClick={() => handleEdit(c.id, c.body)}
                          type="button"
                        >
                          Edit
                        </button>
                      </div>
                    ) : (
                      <div>
                        <button
                          disabled={editSubmitting}
                          onClick={submitEdit}
                          type="button"
                        >
                          Submit
                        </button>
                        <button onClick={cancelEdit} type="button">
                          Cancel
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={c.id === deletingId}
                      onClick={() => handleCommentDelete(post.id, c.id)}
                    >
                      Delete
                    </button>
                  </>
                )}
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
