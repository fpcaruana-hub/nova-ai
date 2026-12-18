require("dotenv").config();

const express = require("express");
const Groq = require("groq-sdk");
const path = require("path");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.GROQ_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: "Groq API key is missing. Add it to the .env file, then restart Nova AI."
      });
    }

    const messages = req.body && req.body.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Please send a message." });
    }

    const safeMessages = messages
      .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
      .slice(-30)
      .map(m => ({ role: m.role, content: m.content.slice(0, 12000) }));

    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
      return res.status(400).json({ error: "The latest message must be from the user." });
    }

    const groq = new Groq({ apiKey });
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: "You are Nova AI, a helpful general-purpose assistant. Answer clearly and accurately. Help with explanations, advice, creative tasks, and programming. Do not browse the web or claim to have searched unless the user explicitly asks for a web search; this local starter does not include web search. If asked to write code, provide complete, usable code and explain how to run it."
        },
        ...safeMessages
      ],
      temperature: 0.7,
      max_tokens: 2048
    });

    const answer = completion.choices?.[0]?.message?.content;
    if (!answer) return res.status(502).json({ error: "Groq returned an empty response." });
    res.json({ answer });
  } catch (error) {
    console.error("Groq request failed:", error?.message || error);
    const message = error?.status === 401
      ? "Groq rejected the API key. Check the key in .env."
      : (error?.message || "The request failed.");
    res.status(500).json({ error: message });
  }
});

app.listen(port, () => {
  console.log(`Nova AI is running at http://localhost:${port}`);
  if (!process.env.GROQ_API_KEY) {
    console.log("Add your Groq API key to .env and restart the server.");
  }
});
