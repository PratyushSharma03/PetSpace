// src/lib/api.js
const BASE = 'http://127.0.0.1:8000'; // quick local dev base

export async function getPets() {
  const res = await fetch(`${BASE}/pets/`);
  if (!res.ok) throw new Error(`getPets failed: ${res.status}`);
  return res.json();
}

export async function createPet(pet) {
  const res = await fetch(`${BASE}/pets/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pet)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`createPet failed: ${res.status} ${text}`);
  }
  return res.json();
}

/* Example: analyze image (file upload) */
export async function analyzeImage(file, petName = 'pet') {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('petName', petName);
  const res = await fetch(`${BASE}/images/analyze`, {
    method: 'POST',
    body: fd
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`analyzeImage failed: ${res.status} ${text}`);
  }
  return res.json();
}
