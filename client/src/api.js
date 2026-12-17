async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(
      payload?.message || `Request failed with status ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  return payload;
}

export function fetchUsers() {
  return request("/users");
}

export function createUser(data) {
  return request("/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function fetchPosts() {
  return request("/posts");
}

export function createPost(data) {
  return request("/posts", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
