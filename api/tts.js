export const config = { runtime: 'edge' };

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
    const { text, voiceId = '21m00Tcm4TlvDq8ikWAM' } = await request.json();
    const key = process.env.ELEVENLABS_API_KEY;
    if (!key) {
      return new Response(JSON.stringify({ error: 'Missing ELEVENLABS_API_KEY' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2' })
    });
    if (!res.ok) {
      const t = await res.text();
      return new Response(JSON.stringify({ error: 'ElevenLabs TTS error', detail: t }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
    const audio = await res.arrayBuffer();
    return new Response(audio, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e?.message || e) }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}


