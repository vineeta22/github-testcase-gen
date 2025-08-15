/*import { useEffect, useMemo, useState } from 'react'
import { fetchFiles, generateSummaries, generateCode, createPr } from './api'

function RepoForm({ value, onChange, onLoad }) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);

  const update = (k,v)=>setLocal(p=>({...p,[k]:v}));
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">GitHub Repository</h2>
        <span className="badge">{local.branch || 'main'}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <input className="input" placeholder="Owner (e.g. vercel)" value={local.owner} onChange={e=>update('owner',e.target.value)} />
        <input className="input" placeholder="Repo (e.g. next.js)" value={local.repo} onChange={e=>update('repo',e.target.value)} />
        <input className="input" placeholder="Branch (default main)" value={local.branch} onChange={e=>update('branch',e.target.value)} />
        <input className="input" placeholder="GitHub Token (optional if set on server)" value={local.token} onChange={e=>update('token',e.target.value)} />
      </div>
      <div className="flex gap-3 mt-4">
        <button className="btn btn-primary" onClick={()=>onLoad(local)}>Load Files</button>
        <button className="btn" onClick={()=>onChange(local)}>Save</button>
      </div>
    </div>
  )
}

function FileList({ files, selected, setSelected, onGenerate }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(()=>files.filter(f=>f.path.toLowerCase().includes(query.toLowerCase())),[files,query]);

  const toggle = (p)=>{
    setSelected(s=> s.includes(p) ? s.filter(x=>x!==p) : [...s,p])
  }
  const allPaths = filtered.map(f=>f.path);
  const allSelected = allPaths.length>0 && allPaths.every(p=>selected.includes(p));
  const toggleAll = ()=>{
    if (allSelected) setSelected((s)=>s.filter(p=>!allPaths.includes(p)));
    else setSelected((s)=>Array.from(new Set([...s, ...allPaths])));
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Files</h2>
        <div className="flex gap-2">
          <input className="input" placeholder="Search files..." value={query} onChange={e=>setQuery(e.target.value)} />
          <button className="btn" onClick={toggleAll}>{allSelected?'Unselect':'Select'} All</button>
        </div>
      </div>
      <div className="max-h-80 overflow-auto border border-slate-200 rounded-xl">
        {filtered.map(f=>(
          <label key={f.path} className="flex items-center gap-3 px-3 py-2 border-b last:border-0">
            <input type="checkbox" className="checkbox" checked={selected.includes(f.path)} onChange={()=>toggle(f.path)} />
            <span className="font-mono text-sm">{f.path}</span>
            <span className="ml-auto text-xs text-slate-500">{f.size || ''}</span>
          </label>
        ))}
        {filtered.length===0 && <div className="p-6 text-slate-500">No files found.</div>}
      </div>
      <div className="flex justify-end mt-3">
        <button disabled={selected.length===0} className="btn btn-primary disabled:opacity-50" onClick={onGenerate}>Generate Summaries</button>
      </div>
    </div>
  )
}

function Summaries({ items, onPick }) {
  if (!items || items.length===0) return null;
  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-3">AI Test Case Summaries</h2>
      <div className="grid gap-3">
        {items.map(it=>(
          <div key={it.id} className="border border-slate-200 rounded-xl p-4">
            <div className="text-sm text-slate-500 mb-1">{it.filePath} • {it.framework}</div>
            <div className="font-medium">{it.title}</div>
            <div className="text-sm text-slate-600">{it.description}</div>
            <div className="mt-3">
              <button className="btn btn-primary" onClick={()=>onPick(it)}>Generate Test Code</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CodeModal({ open, onClose, code, onStage, testPath }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
      <div className="card max-w-3xl w-full max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Generated Test: <span className="font-mono">{testPath}</span></h3>
          <button className="btn" onClick={onClose}>Close</button>
        </div>
        <pre className="bg-slate-950 text-slate-100 rounded-xl p-4 overflow-auto max-h-[60vh] text-sm"><code>{code}</code></pre>
        <div className="flex gap-2 mt-3">
          <button className="btn" onClick={()=>navigator.clipboard.writeText(code)}>Copy</button>
          <button className="btn btn-primary" onClick={onStage}>Add to PR Staging</button>
        </div>
      </div>
    </div>
  )
}

function PRStaging({ changes, setChanges, onCreate }) {
  const [title, setTitle] = useState('Add AI-generated tests');
  const [branch, setBranch] = useState(`tests/ai-${Date.now()}`);

  const remove = (idx)=> setChanges(changes.filter((_,i)=>i!==idx));

  if (changes.length===0) return null;
  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-3">PR Staging</h2>
      <div className="grid gap-3">
        {changes.map((ch,i)=>(
          <div key={i} className="border rounded-xl p-3">
            <div className="text-sm font-mono">{ch.path}</div>
            <div className="text-xs text-slate-600">{(ch.message)||''}</div>
            <div className="mt-2">
              <button className="btn" onClick={()=>remove(i)}>Remove</button>
            </div>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-3 mt-3">
        <input className="input" value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="PR Title" />
        <input className="input" value={branch} onChange={(e)=>setBranch(e.target.value)} placeholder="New Branch" />
        <button className="btn btn-primary" onClick={()=>onCreate({ title, newBranch: branch })}>Create Pull Request</button>
      </div>
    </div>
  )
}

export default function App() {
  const [repo, setRepo] = useState(()=>{
    const saved = localStorage.getItem('repo');
    return saved ? JSON.parse(saved) : { owner:'', repo:'', branch:'main', token:'' };
  });
  const [files, setFiles] = useState([]);
  const [selected, setSelected] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [picked, setPicked] = useState(null);
  const [gen, setGen] = useState({ open:false, code:'', path:'' });
  const [changes, setChanges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [framework, setFramework] = useState(''); // optional

  useEffect(()=>{
    localStorage.setItem('repo', JSON.stringify(repo));
  }, [repo]);

  const loadFiles = async (cfg) => {
    try {
      setRepo(cfg);
      setLoading(true);
      const res = await fetchFiles(cfg);
      setFiles(res.files);
      setSelected([]);
      setSummaries([]);
    } catch (e) {
      alert('Error: ' + e);
    } finally {
      setLoading(false);
    }
  };

  const onGenerateSummaries = async () => {
    try {
      setLoading(true);
      const res = await generateSummaries({ ...repo, files: selected, framework });
      setSummaries(res.summaries);
      setPicked(null);
    } catch (e) {
      alert('Error: ' + e);
    } finally {
      setLoading(false);
    }
  };

  const onPick = async (it) => {
    setPicked(it);
    try {
      setLoading(true);
      const res = await generateCode({
        ...repo,
        filePath: it.filePath,
        summary: { title: it.title, description: it.description },
        framework: it.framework
      });
      setGen({ open:true, code: res.code, path: res.testPath });
    } catch (e) {
      alert('Error: ' + e);
    } finally {
      setLoading(false);
    }
  };

  const onStage = () => {
    setChanges(ch => [...ch, { path: gen.path, content: gen.code, message: `Add tests for ${gen.path}` }]);
    setGen(g => ({ ...g, open:false }));
  };

  const onCreatePR = async ({ title, newBranch }) => {
    try {
      setLoading(true);
      const res = await createPr({
        owner: repo.owner, repo: repo.repo,
        baseBranch: repo.branch || 'main',
        newBranch, title, body: 'AI generated tests',
        changes, token: repo.token
      });
      alert('PR created: ' + res.url);
      setChanges([]);
    } catch (e) {
      alert('Error: ' + e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">GitHub Test Case Generator</h1>
        <div className="text-sm text-slate-500">{loading ? 'Working...' : ''}</div>
      </header>

      <RepoForm value={repo} onChange={setRepo} onLoad={loadFiles} />

      {files.length>0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold">Select Files</h2>
              <select className="input" value={framework} onChange={e=>setFramework(e.target.value)}>
                <option value="">Auto framework</option>
                <option value="jest">Jest (JS/TS/React)</option>
                <option value="pytest">PyTest (Python)</option>
                <option value="junit">JUnit (Java)</option>
              </select>
            </div>
            <div className="text-sm text-slate-500">{selected.length} selected</div>
          </div>
          <FileList files={files} selected={selected} setSelected={setSelected} onGenerate={onGenerateSummaries} />
        </div>
      )}

      <Summaries items={summaries} onPick={onPick} />

      <PRStaging changes={changes} setChanges={setChanges} onCreate={onCreatePR} />

      <CodeModal open={gen.open} code={gen.code} testPath={gen.path} onClose={()=>setGen(g=>({...g, open:false}))} onStage={onStage} />

      <footer className="text-center text-xs text-slate-500 pt-6">
        Made for the assignment • Clean UI with Tailwind • Demo works without an AI key
      </footer>
    </div>
  )
}
*/
// import { useState } from "react";

// export default function App() {
//   const [files, setFiles] = useState([]);

//   async function listFiles(owner, repo, branch, token) {
//     const url = `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`;
//     const headers = token ? { Authorization: `token ${token}` } : {};
//     const res = await fetch(url, { headers });
//     const data = await res.json();
//     return data.tree.filter(item => item.type === "blob").map(item => item.path);
//   }

//   async function handleLoadFiles() {
//     const owner = document.getElementById("owner").value;
//     const repo = document.getElementById("repo").value;
//     const branch = document.getElementById("branch").value;
//     const token = document.getElementById("token").value;

//     const files = await listFiles(owner, repo, branch, token);
//     console.log("Files found:", files);
//     setFiles(files);
//   }

//   return (
//     <div>
//       <input id="owner" placeholder="Owner" />
//       <input id="repo" placeholder="Repo" />
//       <input id="branch" placeholder="Branch" />
//       <input id="token" placeholder="Token (optional)" />
//       <button onClick={handleLoadFiles}>Load Files</button>

//       <ul>
//         {files.map(file => (
//           <li key={file}>{file}</li>
//         ))}
//       </ul>
//     </div>
//   );
// }

import React, { useState } from "react";
import { getFiles } from "./api";
import "./styles.css";

export default function App() {
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("main");
  const [token, setToken] = useState("");
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLoadFiles = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getFiles(owner, repo, branch, token); // Fixed name
      setFiles(result.files || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1 className="title">GitHub File Loader</h1>

        {/* Input Fields */}
        <div className="form-grid">
          <input
            className="input"
            placeholder="Owner"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
          />
          <input
            className="input"
            placeholder="Repository"
            value={repo}
            onChange={(e) => setRepo(e.target.value)}
          />
          <input
            className="input"
            placeholder="Branch (optional)"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
          />
          <input
            className="input"
            placeholder="Token (optional)"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </div>

        {/* Button */}
        <div className="button-container">
          <button
            className="btn-primary"
            onClick={handleLoadFiles}
            disabled={loading}
          >
            {loading ? "Loading..." : "Load Files"}
          </button>
        </div>

        {/* Error */}
        {error && <p className="error">{error}</p>}
      </div>

      {/* Files List */}
      {files.length > 0 && (
        <div className="card file-list">
          <h2>Files:</h2>
          <ul>
            {files.map((file, i) => (
              <li key={i}>
                <span>{file}</span>
                <span className="badge">.js</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
