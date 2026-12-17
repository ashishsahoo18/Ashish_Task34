# Refs & Populate (Task 34) — Authors & Posts

A full-stack MERN-style application (Express.js, Mongoose, MongoDB, React + Vite) demonstrating how **Mongoose schema references (`ObjectId` + `ref`)** and **`.populate()`** link documents across collections and resolve relational data cleanly.

In production, the Express server serves the compiled React (`client/dist`) build so the frontend and API run together from **one deployed URL**.

---

## Live Demo

- **Live App (Render):** [https://ashish-task34.onrender.com](https://ashish-task34.onrender.com)

---

## Tech Stack

- **Backend:** Node.js, Express.js, Mongoose, dotenv, cors
- **Database:** MongoDB Atlas
- **Frontend:** React 18, Vite, Vanilla CSS
- **Deployment:** Render (Single Web Service serving both API and React static build)

---

## Project Structure

```text
Ashish_Task34/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── PostForm.jsx
│   │   │   ├── PostList.jsx
│   │   │   └── UserForm.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js       # Proxies /users and /posts to Express in dev
├── server/                  # Express + Mongoose backend
│   ├── src/
│   │   ├── models/
│   │   │   ├── Post.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── posts.js
│   │   │   └── users.js
│   │   ├── utils/
│   │   │   └── errorHandler.js
│   │   ├── app.js           # Express app + static React serving
│   │   └── index.js         # Env loading, MongoDB connection, server listen
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## How Refs and Populate Work

MongoDB is document-oriented, so instead of embedding an entire `User` object inside every `Post`, the `Post` schema stores only the author's `ObjectId` and declares which Mongoose model it references:

```js
// server/src/models/Post.js
user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: [true, "Author (user) is required."],
}
```

When a client calls `POST /posts`, the backend:
1. Validates that `user` is a valid MongoDB `ObjectId` (`400` if malformed).
2. Verifies the referenced `User` exists in the `users` collection (`404` if missing).
3. Saves the `Post` with `user` set to that `ObjectId`, then populates `user` (`name`, `email`) in the `201` response.

When a client calls `GET /posts`, Mongoose runs:

```js
const posts = await Post.find()
  .populate("user", "name email")
  .sort({ createdAt: -1 });
```

`.populate("user", "name email")` looks up each referenced `User` document and replaces the `user` ID field in the response with `{ _id, name, email }`. If a referenced user has been deleted from MongoDB, Mongoose sets `post.user` to `null`, and the React UI safely renders **"Unknown user"** instead of crashing.

---

## Environment Variables

Create `server/.env` (never commit this file). See `.env.example`:

| Variable | Description | Example |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB Atlas (or local MongoDB) connection string | `mongodb+srv://user:pass@cluster0.xxxx.mongodb.net/task34_refs?retryWrites=true&w=majority` |
| `PORT` | Port for the Express server (optional, defaults to `5000`) | `5000` |

---

## Local Setup & Running

### 1. Install dependencies
```bash
npm install --prefix server
npm install --prefix client
```

### 2. Configure environment variables
Copy `.env.example` values into `server/.env` and insert your MongoDB Atlas URI:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/task34_refs?retryWrites=true&w=majority
PORT=5000
```

### 3. Run in development (with Vite proxy)
In terminal 1 (Express API on `http://localhost:5000`):
```bash
npm run dev --prefix server
```
In terminal 2 (Vite React app on `http://localhost:5173`, proxying `/users` and `/posts` to `:5000`):
```bash
npm run dev --prefix client
```

### 4. Run production build locally (single URL)
```bash
npm run build --prefix client
npm start --prefix server
```
Then open `http://localhost:5000`.

### 5. Render Single Web Service Configuration
- **Build Command:** `npm install --prefix server && npm install --prefix client --include=dev && npm run build --prefix client`
- **Start Command:** `npm start --prefix server`
- **Environment Variables:** `MONGODB_URI`, `NODE_ENV=production`

---

## API Endpoints

All API routes are mounted directly at `/users` and `/posts`.

### `GET /users`
Returns all users sorted newest first (used to populate the author dropdown).

- **200 OK**
```json
[
  {
    "_id": "6761b1f2c9a12e0012345678",
    "name": "Ashish Sahoo",
    "email": "ashish@example.com",
    "createdAt": "2026-12-17T18:30:00.000Z",
    "updatedAt": "2026-12-17T18:30:00.000Z"
  }
]
```

### `POST /users`
Creates a new user (`name` required, `email` required and unique).

- **Request Body**
```json
{
  "name": "Ashish Sahoo",
  "email": "ashish@example.com"
}
```
- **201 Created**: Returns the created user object.
- **400 Bad Request**: `{ "message": "Name and email are required." }` or invalid email message.
- **409 Conflict**: `{ "message": "A user with this email already exists." }`
- **500 Internal Server Error**: `{ "message": "Internal server error." }`

### `GET /posts`
Returns all posts sorted newest first, with `user` populated (`name` and `email`).

- **200 OK**
```json
[
  {
    "_id": "6761b235c9a12e0012345679",
    "title": "Understanding Mongoose Populate",
    "content": "ObjectId refs keep collections normalized while populate resolves author info.",
    "user": {
      "_id": "6761b1f2c9a12e0012345678",
      "name": "Ashish Sahoo",
      "email": "ashish@example.com"
    },
    "createdAt": "2026-12-17T18:32:00.000Z",
    "updatedAt": "2026-12-17T18:32:00.000Z"
  }
]
```

### `POST /posts`
Creates a post linked to an existing user.

- **Request Body**
```json
{
  "title": "Understanding Mongoose Populate",
  "content": "ObjectId refs keep collections normalized while populate resolves author info.",
  "user": "6761b1f2c9a12e0012345678"
}
```
- **201 Created**: Returns the created post with populated `user` (`name`, `email`).
- **400 Bad Request**: `{ "message": "Title, content, and author are required." }` or `{ "message": "Invalid user ID." }`
- **404 Not Found**: `{ "message": "User not found." }`
- **500 Internal Server Error**: `{ "message": "Internal server error." }`
