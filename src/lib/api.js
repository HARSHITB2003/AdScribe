import { wasteAnalystPrompt, patternEnginePrompt, copyWriterPrompt, buildUserMessage } from './prompts';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const CLAUDE_ENDPOINT = 'https://api.anthropic.com/v1/messages';
const PROXY_ENDPOINT = '/api/groq';

function getProvider() {
  const groqKey = import.meta.env.VITE_GROQ_API_KEY;
  const claudeKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (groqKey) return { kind: 'groq', key: groqKey };
  if (claudeKey) return { kind: 'claude', key: claudeKey };
  if (import.meta.env.PROD) return { kind: 'groq-proxy' };
  return null;
}

async function callGroqProxy(system, user) {
  const res = await fetch(PROXY_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, user }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Proxy ${res.status}: ${txt}`);
  }
  const data = await res.json();
  return JSON.parse(data.content || '{}');
}

async function callGroq(system, user, key) {
  const res = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
      temperature: 0.4,
      max_tokens: 4000,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Groq ${res.status}: ${txt}`);
  }
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || '{}';
  return JSON.parse(content);
}

async function callClaude(system, user, key) {
  const res = await fetch(CLAUDE_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system,
      messages: [{ role: 'user', content: user + '\n\nReturn the JSON object only, no prose.' }],
    }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Claude ${res.status}: ${txt}`);
  }
  const data = await res.json();
  const text = data.content?.[0]?.text || '{}';
  const match = text.match(/\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : '{}');
}

async function runAgent(system, userMessage) {
  const provider = getProvider();
  if (!provider) throw new Error('no api key configured');
  if (provider.kind === 'groq') return callGroq(system, userMessage, provider.key);
  if (provider.kind === 'groq-proxy') return callGroqProxy(system, userMessage);
  return callClaude(system, userMessage, provider.key);
}

export function hasApiKey() {
  return Boolean(getProvider());
}

export function providerName() {
  const p = getProvider();
  return p ? p.kind : 'none';
}

export async function runWasteAnalyst(summary) {
  return runAgent(wasteAnalystPrompt, buildUserMessage(summary));
}
export async function runPatternEngine(summary) {
  return runAgent(patternEnginePrompt, buildUserMessage(summary));
}
export async function runCopyWriter(summary) {
  return runAgent(copyWriterPrompt, buildUserMessage(summary));
}

export async function runAllAgents(summary, onStatus) {
  const safe = async (name, fn) => {
    try {
      onStatus?.(name, 'running');
      const result = await fn(summary);
      onStatus?.(name, 'done');
      return result;
    } catch (err) {
      onStatus?.(name, 'failed', err.message);
      return null;
    }
  };

  const [waste, patterns, copy] = await Promise.all([
    safe('waste', runWasteAnalyst),
    safe('patterns', runPatternEngine),
    safe('copy', runCopyWriter),
  ]);

  return { waste, patterns, copy };
}
