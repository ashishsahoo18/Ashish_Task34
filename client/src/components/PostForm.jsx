import { useEffect, useState } from "react";
import { createPost } from "../api.js";

export default function PostForm({ users, onPostCreated }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [userId, setUserId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Clear stale selection if the selected user is no longer in the list
  useEffect(() => {
    if (userId && !users.some((u) => u._id === userId)) {
      setUserId("");
    }
  }, [users, userId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !content.trim() || !userId) {
      setError("Title, content, and author are required.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPost({
        title: title.trim(),
        content: content.trim(),
        user: userId,
      });
      onPostCreated(created);
      setTitle("");
      setContent("");
      setSuccess(`Post "${created.title}" published.`);
    } catch (err) {
      setError(err.message || "Could not create post.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card" aria-labelledby="add-post-heading">
      <div className="card-header">
        <h2 id="add-post-heading">Create Post</h2>
        <span className="pill">POST /posts</span>
      </div>
      <p className="card-subtitle">
        Link a new post to an existing user via an <code>ObjectId</code> ref.
      </p>

      <form onSubmit={handleSubmit} noValidate className="form">
        <div className="field">
          <label htmlFor="post-author">Author</label>
          <select
            id="post-author"
            name="user"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            disabled={submitting || users.length === 0}
          >
            <option value="">
              {users.length === 0
                ? "Add a user first..."
                : "Select an author"}
            </option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="post-title">Title</label>
          <input
            id="post-title"
            name="title"
            type="text"
            placeholder="e.g. Understanding Mongoose Populate"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="field">
          <label htmlFor="post-content">Content</label>
          <textarea
            id="post-content"
            name="content"
            rows="4"
            placeholder="Write your post content..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={submitting}
          />
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Publishing..." : "Publish Post"}
        </button>
      </form>
    </section>
  );
}
