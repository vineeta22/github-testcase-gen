/*const GITHUB_API = 'https://api.github.com';

function ghHeaders(token) {
  return {
    'Accept': 'application/vnd.github+json',
    'Authorization': token ? `Bearer ${token}` : undefined,
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json'
  };
}

// List files in repo (filters by code extensions)
export async function listFiles({ owner, repo, branch, token }) {
  const commitsRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/commits/${branch}`, {
    headers: ghHeaders(token)
  });
  if (!commitsRes.ok) throw new Error(`Failed to get commit: ${commitsRes.status}`);
  const commitsJson = await commitsRes.json();
  const treeSha = commitsJson.commit?.tree?.sha;
  if (!treeSha) throw new Error('Could not resolve tree SHA');

  const treeRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/trees/${treeSha}?recursive=1`, {
    headers: ghHeaders(token)
  });
  if (!treeRes.ok) throw new Error(`Failed to get tree: ${treeRes.status}`);
  const tree = await treeRes.json();

  const exts = ['.js','.jsx','.ts','.tsx','.py','.java','.rb','.go'];
  const files = (tree.tree || [])
    .filter(n => n.type === 'blob' && exts.some(ext => n.path.endsWith(ext)))
    .map(n => ({ path: n.path, sha: n.sha, size: n.size || 0 }));
  return files;
}

// Fetch raw content for specific paths
export async function getFilesContent({ owner, repo, ref, paths, token }) {
  const results = [];
  for (const p of paths) {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/contents/${encodeURIComponent(p)}?ref=${encodeURIComponent(ref)}`, {
      headers: ghHeaders(token)
    });
    if (!res.ok) throw new Error(`Failed to get content for ${p}: ${res.status}`);
    const json = await res.json();
    const content = Buffer.from(json.content || '', 'base64').toString('utf-8');
    results.push({ path: p, content, encoding: 'utf-8' });
  }
  return results;
}

// Create PR by: create branch -> put files -> open PR
export async function createPullRequest({ owner, repo, baseBranch, newBranch, title, body, changes, token }) {
  // Get base ref
  const refRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(baseBranch)}`, {
    headers: ghHeaders(token)
  });
  if (!refRes.ok) throw new Error(`Failed to get base ref: ${refRes.status}`);
  const refJson = await refRes.json();
  const baseSha = refJson.object?.sha;

  // Create branch
  const createRefRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/refs`, {
    method: 'POST',
    headers: ghHeaders(token),
    body: JSON.stringify({
      ref: `refs/heads/${newBranch}`,
      sha: baseSha
    })
  });
  if (!(createRefRes.ok || createRefRes.status === 422)) { // 422 if already exists
    throw new Error(`Failed to create branch: ${createRefRes.status}`);
  }

  // Commit each change using PUT /contents
  for (const ch of changes) {
    const contentB64 = Buffer.from(ch.content, 'utf-8').toString('base64');
    const putRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/contents/${encodeURIComponent(ch.path)}`, {
      method: 'PUT',
      headers: ghHeaders(token),
      body: JSON.stringify({
        message: ch.message || `Add test: ${ch.path}`,
        content: contentB64,
        branch: newBranch
      })
    });
    if (!putRes.ok) {
      const text = await putRes.text();
      throw new Error(`Failed to commit ${ch.path}: ${putRes.status} ${text}`);
    }
  }

  // Open PR
  const prRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/pulls`, {
    method: 'POST',
    headers: ghHeaders(token),
    body: JSON.stringify({
      title,
      head: newBranch,
      base: baseBranch,
      body
    })
  });
  if (!prRes.ok) throw new Error(`Failed to create PR: ${prRes.status}`);
  const pr = await prRes.json();
  return { url: pr.html_url, number: pr.number };
}
*/
/*const GITHUB_API = 'https://api.github.com';

function ghHeaders(token) {
  const headers = {
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Helper to get default branch name
async function getDefaultBranch({ owner, repo, token }) {
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
    headers: ghHeaders(token)
  });
  if (!res.ok) throw new Error(`Repo not found or inaccessible: ${res.status}`);
  const json = await res.json();
  return json.default_branch;
}

// List files in repo (filters by code extensions)
export async function listFiles({ owner, repo, branch, token }) {
  const branchToUse = branch || await getDefaultBranch({ owner, repo, token });

  const commitsRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/commits/${branchToUse}`, {
    headers: ghHeaders(token)
  });
  if (!commitsRes.ok) throw new Error(`Failed to get commit: ${commitsRes.status}`);
  const commitsJson = await commitsRes.json();
  const treeSha = commitsJson.commit?.tree?.sha;
  if (!treeSha) throw new Error('Could not resolve tree SHA');

  const treeRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/trees/${treeSha}?recursive=1`, {
    headers: ghHeaders(token)
  });
  if (!treeRes.ok) throw new Error(`Failed to get tree: ${treeRes.status}`);
  const tree = await treeRes.json();

  const exts = ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.rb', '.go'];
  const files = (tree.tree || [])
    .filter(n => n.type === 'blob' && exts.some(ext => n.path.endsWith(ext)))
    .map(n => ({ path: n.path, sha: n.sha, size: n.size || 0 }));

  return files;
}

// Fetch raw content for specific paths
export async function getFilesContent({ owner, repo, ref, paths, token }) {
  const results = [];
  for (const p of paths) {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/contents/${encodeURIComponent(p)}?ref=${encodeURIComponent(ref)}`, {
      headers: ghHeaders(token)
    });
    if (!res.ok) throw new Error(`Failed to get content for ${p}: ${res.status}`);
    const json = await res.json();
    const content = Buffer.from(json.content || '', 'base64').toString('utf-8');
    results.push({ path: p, content, encoding: 'utf-8' });
  }
  return results;
}

// Create PR by: create branch -> put files -> open PR
export async function createPullRequest({ owner, repo, baseBranch, newBranch, title, body, changes, token }) {
  if (!token) {
    throw new Error('A token is required to create PRs (private or public repos)');
  }

  // Get base ref
  const refRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(baseBranch)}`, {
    headers: ghHeaders(token)
  });
  if (!refRes.ok) throw new Error(`Failed to get base ref: ${refRes.status}`);
  const refJson = await refRes.json();
  const baseSha = refJson.object?.sha;

  // Create branch
  const createRefRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/git/refs`, {
    method: 'POST',
    headers: ghHeaders(token),
    body: JSON.stringify({
      ref: `refs/heads/${newBranch}`,
      sha: baseSha
    })
  });
  if (!(createRefRes.ok || createRefRes.status === 422)) { // 422 if already exists
    throw new Error(`Failed to create branch: ${createRefRes.status}`);
  }

  // Commit each change using PUT /contents
  for (const ch of changes) {
    const contentB64 = Buffer.from(ch.content, 'utf-8').toString('base64');
    const putRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/contents/${encodeURIComponent(ch.path)}`, {
      method: 'PUT',
      headers: ghHeaders(token),
      body: JSON.stringify({
        message: ch.message || `Add test: ${ch.path}`,
        content: contentB64,
        branch: newBranch
      })
    });
    if (!putRes.ok) {
      const text = await putRes.text();
      throw new Error(`Failed to commit ${ch.path}: ${putRes.status} ${text}`);
    }
  }

  // Open PR
  const prRes = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/pulls`, {
    method: 'POST',
    headers: ghHeaders(token),
    body: JSON.stringify({
      title,
      head: newBranch,
      base: baseBranch,
      body
    })
  });
  if (!prRes.ok) throw new Error(`Failed to create PR: ${prRes.status}`);
  const pr = await prRes.json();
  return { url: pr.html_url, number: pr.number };
}

// Example usage:
(async () => {
  try {
    const files = await listFiles({
      owner: 'YOUR_USERNAME',
      repo: 'YOUR_REPO',
      token: '' // Works without token for public repos, needs token for private
    });
    console.log('Files:', files.map(f => f.path));
  } catch (err) {
    console.error(err.message);
  }
})();
*/
/*const GITHUB_API = "https://api.github.com";

// ✅ Updated: only adds Authorization header if token is provided
function ghHeaders(token) {
  const headers = {
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json"
  };
  if (token && token.trim() !== "") {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

async function listFiles(owner, repo, branch, token) {
  try {
    // ✅ Get the latest commit SHA for the branch
    const commitsRes = await fetch(
      `${GITHUB_API}/repos/${owner}/${repo}/commits?sha=${branch}`,
      { headers: ghHeaders(token) }
    );

    if (!commitsRes.ok) {
      throw new Error(`Failed to get commits: ${commitsRes.status}`);
    }

    const commitsData = await commitsRes.json();
    if (!commitsData.length) {
      throw new Error("No commits found on this branch");
    }

    const sha = commitsData[0].sha;

    // ✅ Get the repo tree (recursive to fetch all files)
    const treeRes = await fetch(
      `${GITHUB_API}/repos/${owner}/${repo}/git/trees/${sha}?recursive=1`,
      { headers: ghHeaders(token) }
    );

    if (!treeRes.ok) {
      throw new Error(`Failed to get tree: ${treeRes.status}`);
    }

    const treeData = await treeRes.json();

    // ✅ Filter to only show code files
    const files = treeData.tree
      .filter(item => item.type === "blob" && /\.(js|jsx|ts|tsx|py|java|rb)$/.test(item.path))
      .map(file => file.path);

    return files;

  } catch (error) {
    console.error("Error loading files:", error);
    alert(`Error: ${error.message}`);
    return [];
  }
}
*/
import express from "express";
import fetch from "node-fetch";

export async function listFiles(owner, repo, branch, token) {
  const url = `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`;
  const headers = token
    ? { Authorization: `token ${token}`, "User-Agent": "node.js" }
    : { "User-Agent": "node.js" };

  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
  const data = await res.json();
  return data.tree.filter(item => item.type === "blob").map(file => file.path);
}

export async function getFilesContent(owner, repo, branch, token, filePath) {
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;
  const headers = token
    ? { Authorization: `token ${token}`, "User-Agent": "node.js" }
    : { "User-Agent": "node.js" };

  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
  return await res.text();
}

export async function createPullRequest(owner, repo, branch, token, title, body) {
  const url = `https://api.github.com/repos/${owner}/${repo}/pulls`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `token ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "node.js",
    },
    body: JSON.stringify({
      title,
      head: branch,
      base: "main",
      body,
    }),
  });

  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
  return await res.json();
}
