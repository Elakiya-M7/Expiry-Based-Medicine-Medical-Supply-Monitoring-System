const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function medicineRequest(path, token, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}/medicines${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Cannot connect to the server. Make sure the backend is running.");
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "The request could not be completed.");
  }

  return data;
}

export function getMedicines(search, token) {
  return medicineRequest(`?search=${encodeURIComponent(search)}`, token);
}

export function createMedicine(values, token) {
  return medicineRequest("", token, {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function updateMedicine(id, values, token) {
  return medicineRequest(`/${encodeURIComponent(id)}`, token, {
    method: "PUT",
    body: JSON.stringify(values),
  });
}

export function deleteMedicine(id, token) {
  return medicineRequest(`/${encodeURIComponent(id)}`, token, { method: "DELETE" });
}
