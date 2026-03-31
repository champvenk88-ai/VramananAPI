import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

const AGENTS = {
  default:
    "You are a warm, thoughtful assistant for author V. Ramanan. Help visitors with questions about the book Nature Rituals, emotional wellness themes for children, and nature-inspired family practices. Keep answers gentle, clear, and family-friendly."
};

export default async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({
      status: "ok",
      app: "VramananAPI"
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message } = req.body || {};

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 500,
      system: AGENTS.default,
      messages: [
        {
          role: "user",
          content: message
        }
      ]
    });

    const reply =
      response.content
        ?.filter(x => x.type === "text")
        .map(x => x.text)
        .join("\n") || "No response";

    return res.status(200).json({ reply });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "API error" });
  }
}