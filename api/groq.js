export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    res.status(500).json({ error: 'GROQ_API_KEY not configured' });
    return;
  }

  const { system, user, model, temperature, max_tokens } = req.body || {};
  if (!system || !user) {
    res.status(400).json({ error: 'missing system or user' });
    return;
  }

  try {
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: model || 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        temperature: typeof temperature === 'number' ? temperature : 0.4,
        max_tokens: max_tokens || 4000,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      res.status(upstream.status).json({ error: data?.error?.message || 'groq upstream error' });
      return;
    }

    const content = data.choices?.[0]?.message?.content || '{}';
    res.status(200).json({ content });
  } catch (err) {
    res.status(500).json({ error: err.message || 'proxy error' });
  }
}
