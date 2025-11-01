const API_BASE = "http://localhost:4000/api";

// Fetch all entries (optionally filter by month)
export async function fetchEntries(month) {
  let url = `${API_BASE}/entries`;
  if (month) url += `?month=${month}`;
  const res = await fetch(url);
  return await res.json();
}

// Create a new entry
export async function createEntry(payload) {
  const res = await fetch(`${API_BASE}/entries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return await res.json();
}

// Update an entry by ID
export async function updateEntry(id, payload) {
  const res = await fetch(`${API_BASE}/entries/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return await res.json();
}

// Delete an entry by ID
export async function deleteEntry(id) {
  await fetch(`${API_BASE}/entries/${id}`, { method: "DELETE" });
}
