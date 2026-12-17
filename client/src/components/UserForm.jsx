import { useState } from "react";
import { createUser } from "../api.js";

export default function UserForm({ onUserCreated }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createUser({
        name: name.trim(),
        email: email.trim(),
      });
      onUserCreated(created);
      setName("");
      setEmail("");
      setSuccess(`User "${created.name}" added.`);
    } catch (err) {
      setError(err.message || "Could not add user.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card" aria-labelledby="add-user-heading">
      <div className="card-header">
        <h2 id="add-user-heading">Add User</h2>
        <span className="pill">POST /users</span>
      </div>
      <p className="card-subtitle">
        Create an author record stored in the <code>users</code> collection.
      </p>

      <form onSubmit={handleSubmit} noValidate className="form">
        <div className="field">
          <label htmlFor="user-name">Name</label>
          <input
            id="user-name"
            name="name"
            type="text"
            placeholder="e.g. Ashish Sahoo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="field">
          <label htmlFor="user-email">Email</label>
          <input
            id="user-email"
            name="email"
            type="email"
            placeholder="e.g. ashish@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
          {submitting ? "Adding user..." : "Add User"}
        </button>
      </form>
    </section>
  );
}
