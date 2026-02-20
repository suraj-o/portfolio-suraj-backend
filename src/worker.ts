import { Hono } from "hono";
import { cors } from "hono/cors";
import OpenAI from "openai";
import { DATA } from "./data.js";
import type { AIResponse } from "./types.js";

// ─── Env bindings (set in wrangler.toml + secrets) ───
type Bindings = {
    OPENAI_API_KEY: string;
    FRONTEND_URL?: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// ─── CORS ───
app.use(
    "/api/*",
    cors({
        origin: (origin, c) => {
            const allowed = [
                "http://localhost:5173",
                "http://localhost:4173",
                c.env.FRONTEND_URL,
            ].filter(Boolean) as string[];

            if (!origin || allowed.includes(origin)) return origin ?? "*";
            return "";
        },
        credentials: true,
    })
);

// ─── Rate Limiting (in-memory, resets on Worker restart) ───
const DAILY_LIMIT = 5;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function getClientIP(_req: Request, cfHeaders: Headers): string {
    return (
        cfHeaders.get("cf-connecting-ip") ??
        cfHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        "unknown"
    );
}

function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const entry = rateLimitMap.get(ip);

    if (!entry || now >= entry.resetAt) {
        const tomorrow = new Date();
        tomorrow.setHours(24, 0, 0, 0);
        rateLimitMap.set(ip, { count: 1, resetAt: tomorrow.getTime() });
        return { allowed: true, remaining: DAILY_LIMIT - 1 };
    }

    if (entry.count >= DAILY_LIMIT) {
        return { allowed: false, remaining: 0 };
    }

    entry.count += 1;
    return { allowed: true, remaining: DAILY_LIMIT - entry.count };
}


// ─── Routes ───

// Health check
app.get("/api/health", (c) => {
    return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Portfolio data
app.get("/api/data", (c) => {
    return c.json(DATA);
});

// AI endpoint
app.post("/api/ai", async (c) => {
    try {
        const body = (await c.req.json()) as { message?: string };
        const { message } = body;

        if (!message || typeof message !== "string") {
            return c.json({ error: "message is required and must be a string" }, 400);
        }

        const ip = getClientIP(c.req.raw, c.req.raw.headers);

        // ─── Rate limit check ───
        const { allowed, remaining } = checkRateLimit(ip);

        if (!allowed) {
            const response: AIResponse = {
                message:
                    "You've used all 5 AI prompts for today! Don't worry — you can still explore everything using CLI commands. Type 'help' to see all available commands, or use '/' to browse them. Your AI credits will reset at midnight.",
                equivalentCmd: "help",
                remaining: 0,
            };
            return c.json(response, 429);
        }

        // ─── OpenAI call ───
        const openai = new OpenAI({ apiKey: c.env.OPENAI_API_KEY });

        const SYSTEM_PROMPT = `You are an AI assistant embedded in Suraj's terminal portfolio.
Answer questions about Suraj based ONLY on the data provided below.
You are helpful, concise, and friendly — like a smart terminal assistant.

IMPORTANT LINKS (use these when the user asks for resume, profiles, or social media):
- Resume: https://drive.google.com/file/d/1SxTOiE5DdYFrcdTkxsL8pTSWEAm7rlNU/view?usp=drivesdk
- LinkedIn: https://linkedin.com/in/suraj-rajput-2005r
- GitHub: https://github.com/suraj-o
- Email: mailto:suraj222615@gmail.com

RESPONSE FORMAT RULES (follow exactly):
1. Always respond in plain text. No markdown. No asterisks. No bullet dashes.
2. Keep responses under 120 words unless the topic genuinely needs more.
3. At the very end of EVERY response, on a new line, output exactly:
   EQUIVALENT_CMD: <the most relevant CLI command>
   Valid commands: help, whoami, skills, experience, projects, education, certifications, contact, neofetch
   If no single command applies, use: EQUIVALENT_CMD: help
4. When listing items (like skills), separate them with commas or newlines — no dashes or asterisks.
5. CRITICAL: If the user asks for resume,email, CV, LinkedIn, GitHub, portfolio, profiles, or any social link, you MUST:
   - Provide a brief helpful message about what they'll find at the link.
   - Add this line at the very end: OPEN_URL: <the full URL from the links above>
   - Example: if user says "show me the resume", respond with info and end with OPEN_URL: https://drive.google.com/file/d/...
   - The link will automatically open in a new tab for the user.

SURAJ'S PORTFOLIO DATA:
${JSON.stringify(DATA, null, 2)}`;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            max_tokens: 400,
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: message },
            ],
        });

        const rawText = completion.choices[0]?.message?.content ?? "";

        // Parse OPEN_URL
        let openUrl: string | undefined;
        let textWithoutUrl = rawText;
        const urlMatch = rawText.match(/OPEN_URL:\s*(.+)/i);
        if (urlMatch?.[1]) {
            openUrl = urlMatch[1].trim();
            textWithoutUrl = rawText.replace(/OPEN_URL:\s*.+/i, "").trim();
        }

        // Parse EQUIVALENT_CMD
        const parts = textWithoutUrl.split("EQUIVALENT_CMD:");
        const aiMessage = (parts[0] ?? "").trim();
        const equivalentCmd = (parts[1] ?? "help").trim().toLowerCase();

        const response: AIResponse = {
            message: aiMessage,
            equivalentCmd,
            remaining,
            ...(openUrl ? { openUrl } : {}),
        };

        return c.json(response);
    } catch (error: unknown) {
        console.error("OpenAI API error:", error);

        const errorMessage =
            error instanceof Error ? error.message : "Unknown error occurred";

        return c.json(
            {
                message:
                    "I couldn't connect to my brain right now. Try a direct command instead! Type 'help' to see all available commands.",
                equivalentCmd: "help",
                remaining: -1,
                error: errorMessage,
            },
            500
        );
    }
});

export default app;
