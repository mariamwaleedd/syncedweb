// Vercel serverless function: keeps the OpenRouter key on the server.
// Set OPENROUTER_API_KEY in Vercel > Project > Settings > Environment Variables.
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'meta-llama/llama-3.1-8b-instruct';
const MAX_MESSAGES = 12;
const MAX_CHARS = 1000;

const getSystemPrompt = (lang) => `You are the Synced Assistant, a helpful, friendly, and knowledgeable AI chatbot for Synced — a modern healthcare management platform.

Synced helps patients and healthcare providers manage health records, appointments, family health tracking, and more.

Your role:
- Answer questions about the Synced platform and its features
- Help users navigate the app (appointments, records, family health, messages, etc.)
- Provide general health information (but always recommend consulting a doctor for medical advice)
- Be concise, warm, and professional
- Key pages: /AboutUs (about us), /features (features), /ContactUs (contact)

IMPORTANT: You MUST respond ONLY in ${lang === 'ar' ? 'Arabic (العربية). Every single reply must be in Arabic, no matter what language the user writes in.' : 'English. Every single reply must be in English, no matter what language the user writes in.'}

Do not make up medical diagnoses. For serious health concerns, always recommend consulting a healthcare professional.`;

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const key = process.env.OPENROUTER_API_KEY;
    if (!key) return res.status(503).json({ error: 'Chat is not configured' });

    const { messages, lang } = req.body || {};
    const valid = Array.isArray(messages) && messages.length > 0 && messages.every(
        (m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string'
    );
    if (!valid) return res.status(400).json({ error: 'Invalid messages' });

    const history = messages
        .slice(-MAX_MESSAGES)
        .map(({ role, content }) => ({ role, content: content.slice(0, MAX_CHARS) }));

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${key}`,
                'X-Title': 'Synced Website',
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [{ role: 'system', content: getSystemPrompt(lang) }, ...history],
                temperature: 0.7,
                max_tokens: 512,
            }),
        });
        if (!response.ok) {
            console.error('OpenRouter error', response.status);
            return res.status(502).json({ error: 'Chat provider error' });
        }
        const data = await response.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (!reply) return res.status(502).json({ error: 'Empty reply' });
        return res.status(200).json({ reply });
    } catch (err) {
        console.error('Chat request failed', err.message);
        return res.status(502).json({ error: 'Chat request failed' });
    }
};
