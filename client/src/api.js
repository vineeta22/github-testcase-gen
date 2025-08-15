// Base URL of backend
const BASE = 'http://localhost:5050/api';

// Get list of files from GitHub repo
export async function getFiles(owner, repo, branch, token) {
  const res = await fetch(
    `${BASE}/list-files?owner=${owner}&repo=${repo}&branch=${branch}&token=${token || ''}`
  );
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Get a single file’s content
export async function getFileContent(owner, repo, branch, token, path) {
  const res = await fetch(
    `${BASE}/get-file?owner=${owner}&repo=${repo}&branch=${branch}&token=${token || ''}&path=${encodeURIComponent(path)}`
  );
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Create a pull request
export async function createPullRequest(owner, repo, branch, token, title, body, changes) {
  const res = await fetch(`${BASE}/create-pr`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ owner, repo, branch, token, title, body, changes }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
