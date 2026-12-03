const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function authRequest(path, values) {
  let response;

  try {
    response = await fetch(`${API_URL}/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
  } catch {
    throw new Error("Cannot connect to the server. Make sure the backend is running.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "The request could not be completed.");
  }

  return data;
}

export function signup(values) {
  return authRequest("signup", values);
}

export function login(values) {
  return authRequest("login", values);
}
