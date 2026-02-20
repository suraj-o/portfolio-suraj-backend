import { Router } from "express";
import type { Request } from "express";
import OpenAI from "openai";
import { DATA } from "../data.js";
import type { AIRequest, AIResponse } from "../types.js";

const router = Router();

const openai = new OpenAI({
    apiKey: process.env["OPENAI_API_KEY"],
});

// ─── Rate Limiting (5 AI requests per day per IP) ───
const DAILY_LIMIT = 5;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function getClientIP(req: Request): string {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string") return forwarded.split(",")[0]?.trim() ?? "unknown";
    return req.ip ?? req.socket.remoteAddress ?? "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const entry = rateLimitMap.get(ip);

    // Reset if past midnight or no entry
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

// Clean up expired entries every hour
setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of rateLimitMap.entries()) {
        if (now >= entry.resetAt) rateLimitMap.delete(ip);
    }
}, 60 * 60 * 1000);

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

router.post("/", async (req, res) => {
    try {
        const { message } = req.body as AIRequest;

        if (!message || typeof message !== "string") {
            res.status(400).json({ error: "message is required and must be a string" });
            return;
        }

        // ─── Rate limit check ───
        const ip = getClientIP(req);
        const { allowed, remaining } = checkRateLimit(ip);

        if (!allowed) {
            const response: AIResponse = {
                message: "You've used all 5 AI prompts for today! Don't worry — you can still explore everything using CLI commands. Type 'help' to see all available commands, or use '/' to browse them. Your AI credits will reset at midnight.",
                equivalentCmd: "help",
                remaining: 0,
            };
            res.status(429).json(response);
            return;
        }

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            max_tokens: 400,
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: message },
            ],
        });

        const rawText = completion.choices[0]?.message?.content ?? "";

        // Parse OPEN_URL from the response
        let openUrl: string | undefined;
        let textWithoutUrl = rawText;
        const urlMatch = rawText.match(/OPEN_URL:\s*(.+)/i);
        if (urlMatch?.[1]) {
            openUrl = urlMatch[1].trim();
            textWithoutUrl = rawText.replace(/OPEN_URL:\s*.+/i, "").trim();
        }

        // Parse EQUIVALENT_CMD from the response
        const parts = textWithoutUrl.split("EQUIVALENT_CMD:");
        const aiMessage = (parts[0] ?? "").trim();
        const equivalentCmd = (parts[1] ?? "help").trim().toLowerCase();

        const response: AIResponse = {
            message: aiMessage,
            equivalentCmd,
            remaining,
            ...(openUrl ? { openUrl } : {}),
        };

        res.json(response);
    } catch (error: unknown) {
        console.error("OpenAI API error:", error);

        const errorMessage =
            error instanceof Error ? error.message : "Unknown error occurred";

        res.status(500).json({
            message:
                "I couldn't connect to my brain right now. Try a direct command instead! Type 'help' to see all available commands.",
            equivalentCmd: "help",
            remaining: -1,
            error: errorMessage,
        });
    }
});

export default router;
