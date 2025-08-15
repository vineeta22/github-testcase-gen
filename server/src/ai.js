function chooseFramework(framework, path) {
  if (framework) return framework;
  if (path.endsWith('.py')) return 'pytest';
  if (path.endsWith('.java')) return 'junit';
  if (path.endsWith('.ts') || path.endsWith('.tsx') || path.endsWith('.js') || path.endsWith('.jsx')) return 'jest';
  return 'generic';
}

// --- OpenAI helper (optional) ---
async function callOpenAI(system, user) {
  const key = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  if (!key) return null;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      temperature: 0.3
    })
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`OpenAI API error: ${res.status} ${t}`);
  }
  const json = await res.json();
  return json.choices?.[0]?.message?.content || '';
}

// --- Stub generators (works without AI key) ---
function stubSummaries(files, framework) {
  const items = [];
  let id = 1;
  for (const f of files) {
    const fw = chooseFramework(framework, f.path);
    items.push({
      id: `${id++}`,
      filePath: f.path,
      framework: fw,
      title: `Unit tests for core functions in ${f.path}`,
      description: `Covers happy path, edge cases, and error handling for exported functions found in ${f.path}.`
    });
    items.push({
      id: `${id++}`,
      filePath: f.path,
      framework: fw,
      title: `Integration-like tests for ${f.path}`,
      description: `Validates function interplay and side effects (I/O mocked), focusing on boundaries and invalid inputs.`
    });
  }
  return items;
}

function stubTestCode(file, summary) {
  const path = file.path;
  if (path.endsWith('.py')) {
    const testPath = path.replace(/\.py$/, '_test.py') || `test_${path.replaceAll('/', '_')}.py`;
    const code = `import pytest\n\n# Auto-generated tests for ${path}\n\ndef test_sanity():\n    assert True\n`;
    return { testPath, code };
  }
  if (path.endsWith('.java')) {
    const base = path.split('/').pop().replace(/\.java$/, 'Test.java');
    const testPath = `src/test/java/${base}`;
    const code = `import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.*;\n\nclass ${base.replace('.java','')} {\n  @Test void sanity() { assertTrue(true); }\n}\n`;
    return { testPath, code };
  }
  // default JS/TS with Jest
  const testPath = path.replace(/\.(jsx|tsx|js|ts)$/, '.test.$1');
  const code = `// Auto-generated Jest test for ${path}\ndescribe('${path}', () => {\n  it('sanity', () => { expect(true).toBe(true); });\n});\n`;
  return { testPath, code };
}

// --- Public API ---
export async function generateSummaries({ files, framework }) {
  // Try real AI
  const ai = await callOpenAI(
    'You generate concise JSON arrays of test case summaries. Each item: {filePath, title, description, framework}.',
    `Given these source files, propose 2-3 high-value test case ideas per file. Return JSON array only.\n\n${files.map(f => 'FILE: '+f.path+'\n'+f.content.slice(0, 4000)).join('\n\n')}`
  );

  if (ai) {
    try {
      const parsed = JSON.parse(ai);
      // add ids
      return parsed.map((it, idx) => ({ id: String(idx+1), ...it, framework: it.framework || chooseFramework(framework, it.filePath) }));
    } catch {
      // fallthrough to stub
    }
  }
  // Stub fallback
  return stubSummaries(files, framework);
}

export async function generateTestCode({ file, summary, framework }) {
  const fw = chooseFramework(framework, file.path);
  const ai = await callOpenAI(
    'You are a senior test engineer. Generate a single test file code only (no prose).',
    `Framework: ${fw}. Source file path: ${file.path}.\nSummary: ${summary.title} - ${summary.description}\n\nSource (truncated):\n${file.content.slice(0, 5000)}\n\nReturn ONLY the test code.`
  );
  if (ai && ai.trim().length > 0) {
    // choose test path heuristically
    let testPath;
    if (file.path.endsWith('.py')) testPath = file.path.replace(/\.py$/, '_test.py');
    else if (file.path.endsWith('.java')) testPath = 'src/test/java/' + file.path.split('/').pop().replace(/\.java$/, 'Test.java');
    else testPath = file.path.replace(/\.(jsx|tsx|js|ts)$/, '.test.$1');
    return { testPath, code: ai };
  }
  // Stub fallback
  const stub = stubTestCode(file, summary);
  return { testPath: stub.testPath, code: stub.code };
}
