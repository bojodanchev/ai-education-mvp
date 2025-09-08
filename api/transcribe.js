export const config = { runtime: 'edge' };

function b64ToUint8Array(base64) {
  const binary_string = atob(base64);
  const len = binary_string.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary_string.charCodeAt(i);
  }
  return bytes;
}

export default async function handler(request) {
  if (request.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      {
        status: 405,
        headers: { 'Allow': 'POST', 'Content-Type': 'application/json' }
      }
    );
  }
  try {
    const { audioBase64, mimeType = 'audio/webm', language } = await request.json();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Missing OPENAI_API_KEY' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }

    const bytes = b64ToUint8Array(audioBase64);
    const blob = new Blob([bytes], { type: mimeType });
    const form = new FormData();
    form.append('file', new File([blob], 'speech.webm', { type: mimeType }));
    form.append('model', 'whisper-1');
    if (language && language !== 'auto') {
      form.append('language', language);
    }

    const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}` },
      body: form
    });
    if (!res.ok) {
      const t = await res.text();
      return new Response(JSON.stringify({ error: 'Transcription error', detail: t }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
    const data = await res.json();
    return new Response(JSON.stringify({ text: data.text || '' }), { headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e?.message || e) }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}


