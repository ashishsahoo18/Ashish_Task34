function formatDate(dateString) {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function PostList({ posts, loading, error, onRetry }) {
  return (
    <section className="card posts-card" aria-labelledby="posts-heading">
      <div className="card-header">
        <div className="header-group">
          <h2 id="posts-heading">Published Posts</h2>
          <span className="count-badge">{posts.length}</span>
        </div>
        <span className="pill">GET /posts</span>
      </div>
      <p className="card-subtitle">
        Newest first, populated with author <code>name</code> and{" "}
        <code>email</code>.
      </p>

      {loading && (
        <div className="state-box" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Loading posts and authors...</p>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error state-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="state-box empty-state">
          <p className="empty-title">No posts yet</p>
          <p className="empty-subtitle">
            Add a user and create your first post to see populated author
            details here.
          </p>
        </div>
      )}

      {!loading && !error && posts.length > 0 && (
        <ul className="post-list">
          {posts.map((post) => {
            const hasUser = post.user && typeof post.user === "object";
            const authorName = hasUser ? post.user.name : "Unknown user";
            const authorEmail = hasUser ? post.user.email : null;

            return (
              <li key={post._id} className="post-item">
                <div className="post-top">
                  <h3 className="post-title">{post.title}</h3>
                  {post.createdAt && (
                    <time
                      className="post-date"
                      dateTime={post.createdAt}
                    >
                      {formatDate(post.createdAt)}
                    </time>
                  )}
                </div>

                <p className="post-content">{post.content}</p>

                <div className="post-author">
                  <span
                    className={`author-avatar ${hasUser ? "" : "avatar-unknown"}`}
                    aria-hidden="true"
                  >
                    {authorName.charAt(0).toUpperCase()}
                  </span>
                  <div className="author-meta">
                    <span className="author-name">{authorName}</span>
                    {authorEmail ? (
                      <span className="author-email">{authorEmail}</span>
                    ) : (
                      <span className="author-missing">User no longer exists</span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
