const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

export async function callClaude({ system, messages, maxTokens = 1024 }) {
  if (!API_KEY || API_KEY === 'sk-ant-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx') {
    throw new Error('API key no configurada. Añade VITE_ANTHROPIC_API_KEY en el archivo .env');
  }

  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      system,
      messages,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 401) throw new Error('API key inválida. Verifica el archivo .env');
    if (response.status === 429) throw new Error('Límite de peticiones excedido. Intenta en unos segundos.');
    throw new Error(errorData.error?.message || `Error de la API (${response.status})`);
  }

  const data = await response.json();
  return data.content[0].text;
}
