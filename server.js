
require("dotenv").config();

const express = require("express");
const Groq = require("groq-sdk");
const path = require("path");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

app.use(express.static(path.join(__dirname, "public")));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    configured: Boolean(process.env.GROQ_API_KEY)
  });
});

// Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        error: "Groq API key is missing."
      });
    }

    const messages = req.body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Please send a message."
      });
    }

    const safeMessages = messages
      .filter(m =>
        m &&
        ["user", "assistant"].includes(m.role) &&
        typeof m.content === "string"
      )
      .slice(-30)
      .map(m => ({
        role: m.role,
        content: m.content.slice(0, 12000)
      }));

    if (
      !safeMessages.length ||
      safeMessages[safeMessages.length - 1].role !== "user"
    ) {
      return res.status(400).json({
        error: "The latest message must be from the user."
      });
    }

    const groq = new Groq({ apiKey });

    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content:
            "You are Nova AI, a helpful general-purpose assistant. Answer clearly and accurately. Help with explanations, advice, creative tasks, and programming. Do not browse the web unless explicitly requested."
        },
        ...safeMessages
      ],
      temperature: 0.7,
      max_tokens: 2048
    });

    const answer = completion.choices?.[0]?.message?.content;

    if (!answer) {
      return res.status(502).json({
        error: "Groq returned an empty response."
      });
    }

    return res.status(200).json({ answer });

  } catch (error) {
    console.error("Groq request failed:", error);

    return res.status(500).json({
      error: error?.status === 401
        ? "Groq rejected the API key. Check your environment settings."
        : error?.message || "The request failed."
    });
  }
});

// Unknown API routes return JSON, not HTML
app.use("/api", (req, res) => {
  res.status(404).json({
    error: "API endpoint not found."
  });
});

// Start server
app.listen(port, () => {
  console.log(`Nova AI running at http://localhost:${port}`);
});
