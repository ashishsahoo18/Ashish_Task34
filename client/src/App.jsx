import { useCallback, useEffect, useState } from "react";
import { fetchPosts, fetchUsers } from "./api.js";
import PostForm from "./components/PostForm.jsx";
import PostList from "./components/PostList.jsx";
import UserForm from "./components/UserForm.jsx";

export default function App() {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [usersData, postsData] = await Promise.all([
        fetchUsers(),
        fetchPosts(),
      ]);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setPosts(Array.isArray(postsData) ? postsData : []);
    } catch (err) {
      setLoadError(
        err.message || "Failed to load data from the backend server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleUserCreated(newUser) {
    setUsers((prev) => [newUser, ...prev]);
  }

  function handlePostCreated(newPost) {
    setPosts((prev) => [newPost, ...prev]);
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar-inner">
          <div>
            <span className="eyebrow">Mongoose Refs &amp; Populate</span>
            <h1>Authors &amp; Posts</h1>
            <p className="lead">
              Demonstrating MongoDB <code>ObjectId</code> references between{" "}
              <code>User</code> and <code>Post</code> schemas with live{" "}
              <code>.populate()</code> resolution.
            </p>
          </div>
          <div className="stats" aria-label="Collection counts">
            <div className="stat-chip">
              <span className="stat-value">{users.length}</span>
              <span className="stat-label">Users</span>
            </div>
            <div className="stat-chip">
              <span className="stat-value">{posts.length}</span>
              <span className="stat-label">Posts</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="layout-grid">
          <div className="forms-column">
            <UserForm onUserCreated={handleUserCreated} />
            <PostForm users={users} onPostCreated={handlePostCreated} />
          </div>
          <div className="feed-column">
            <PostList
              posts={posts}
              loading={loading}
              error={loadError}
              onRetry={loadData}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
