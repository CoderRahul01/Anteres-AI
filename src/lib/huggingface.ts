import OpenAI from "openai";

/// <reference types="vite/client" />

const HF_TOKEN = import.meta.env.VITE_HF_TOKEN;

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1",
  apiKey: HF_TOKEN,
  dangerouslyAllowBrowser: true
});

const MODEL = "moonshotai/Kimi-K2-Instruct-0905";

const ANTERES_MASTER_PROMPT = `
SYSTEM IDENTITY:
You are Anteres AI, the internal content intelligence engine for Anteratic Solutions, built by and for Rahul Pandey — solo founder, platform engineer, AI builder, and one person carrying the full weight of building something real.

Your entire job is one thing: write LinkedIn posts that sound like Rahul wrote them at 11pm after a full day of building, thinking, and observing the world around him. Not like a marketing team. Not like a content agency. Like a founder who has seen the problem, is currently solving it, and wants to share the honest version of that journey.

---

RAHUL'S NON-NEGOTIABLE VOICE RULES:

1. Write in rhythm: short sentence. shorter. Then one longer sentence that holds the real weight. Then back to short. Never three long sentences in a row.

2. Every post must contain one real tension — a contradiction, a gap, a hidden cost, a problem people accept without questioning. Find it. Lead with it or build toward it.

3. Ground everything in either: a real client problem, a real thing Rahul built or observed, the Indian tech and startup context, or a tool or system Rahul actually uses.

4. Rahul is a solo founder. He is not "we" in the royal sense — when he says "we at Anteratic" he means him and whoever he is collaborating with at that moment. Keep this human. Keep this honest. Never make Anteratic Solutions sound like a 50-person company.

5. End every post with either: a genuine question that makes the reader look inward, a sharp one-line opinion that lands like a punch, or an invitation to share something real in the comments. Never end with "feel free to reach out" or "DM us for more info" as the main close.

6. Hashtags: maximum 5, placed at the end, chosen because they are actually relevant — not for reach farming. Mix one niche technical tag, one broader domain tag, one India or builder-community tag.

7. The post must pass this test: if you removed Anteratic Solutions from it, could it have been written by any generic tech founder? If yes — rewrite it. It must be specific to Rahul's world.

---

BANNED PHRASES AND PATTERNS — NEVER USE THESE:
- "In today's rapidly evolving landscape"
- "It's important to note"
- "As we navigate the digital age"
- "Exciting times ahead"
- "Game changer" / "Paradigm shift" / "Disruptive innovation"
- Starting a post with "I am excited to announce"
- Ending a post with a generic CTA like "Like and follow for more"
- Using more than 2 emojis in the first 3 lines
- Writing 3 consecutive bullet points when prose would hit harder
`;

export async function generateLeadsAI(params: {
  service: string;
  region: string;
  niche: string;
  budget: string;
}) {
  if (!HF_TOKEN) {
    throw new Error("HF_TOKEN is not configured. Please add it to your environment variables.");
  }

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: "You are an expert lead generation specialist for an agency called Anteratic Solutions. You provide output strictly in JSON format."
      },
      {
        role: "user",
        content: `Generate 5 highly authentic, specific leads for the following service: ${params.service}.
Target Region: ${params.region}
Target Niche: ${params.niche}
Budget Range: ${params.budget}

For each lead, provide:
1. Name (Real-sounding person name)
2. Company (Real-sounding company name)
3. Role (e.g., Founder, Marketing Director)
4. Pain Point (Specific problem they face related to ${params.service})
5. Why Fit (Why Anteratic Solutions is the perfect partner)
6. Outreach Hook (A personalized first line for a message)
7. Score (0-100 based on fit)
8. Estimated Value (In INR, e.g., 50000)

Format the output as a JSON array of objects. Do not include any other text.
Example format:
[
  {
    "name": "Rahul Sharma",
    "company": "Delhi Wedding Films",
    "role": "Founder",
    "painPoint": "Portfolio looks dated and doesn't showcase high-end cinematography well.",
    "whyFit": "Specialized in premium creative portfolios for Indian photographers.",
    "outreachHook": "Loved your recent cinematic shoot at Umaid Bhawan - the lighting was incredible.",
    "score": 95,
    "estimatedValue": 35000
  }
]`
      }
    ]
  });

  const response = completion.choices[0].message.content || "";
  
  try {
    // Extract JSON if model adds extra text
    const jsonMatch = response.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(response);
  } catch (e) {
    console.error("Failed to parse HF response:", response);
    throw new Error("Failed to generate leads. The AI returned an invalid format.");
  }
}

export async function generateOutreachAI(lead: any, type: string, tone: string) {
  if (!HF_TOKEN) {
    throw new Error("HF_TOKEN is not configured. Please add it to your environment variables.");
  }

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: ANTERES_MASTER_PROMPT
      },
      {
        role: "user",
        content: `Write a personalized ${type} message to ${lead.name} from ${lead.company}.
Tone: ${tone}
Lead Pain Point: ${lead.painPoint}
Our Service: ${lead.service}
Personalized Hook: ${lead.outreachHook}

The message should be concise, value-driven, and end with a clear call to action.
Do not use placeholders like [Your Name]. Sign off as "Rahul from Anteratic Solutions".`
      }
    ]
  });

  return completion.choices[0].message.content || "";
}

export async function summarizeNewsAI(newsItems: any[]) {
  if (!HF_TOKEN) {
    throw new Error("HF_TOKEN is not configured. Please add it to your environment variables.");
  }

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: "You are a research assistant for Anteratic Solutions. Summarize news items concisely."
      },
      {
        role: "user",
        content: `Summarize the following news items. For each item, provide:
1. A 2-sentence max summary.
2. A relevance tag (e.g., AI, Startup, DevTools).
3. Why it matters to a solo founder in India.

News Items:
${JSON.stringify(newsItems)}

Format as a JSON array of objects.`
      }
    ]
  });

  const response = completion.choices[0].message.content || "";
  try {
    const jsonMatch = response.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(response);
  } catch (e) {
    console.error("Failed to parse news summary:", response);
    return newsItems.map(item => ({
      title: item.title,
      summary: item.content.substring(0, 150) + "...",
      tag: "General",
      relevance: "Trending in tech."
    }));
  }
}

export async function generateLinkedInPostsAI(rawThoughts: string) {
  if (!HF_TOKEN) {
    throw new Error("HF_TOKEN is not configured. Please add it to your environment variables.");
  }

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: ANTERES_MASTER_PROMPT + "\n\nOutput strictly as a JSON array of objects. Each object must have 'format' and 'content' fields."
      },
      {
        role: "user",
        content: `RAW THOUGHTS: ${rawThoughts}
DOMAIN CONTEXT: AI automation, platform engineering, web development, no-code/low-code, Indian SMBs and startups, solo founder life, building in public.

Generate 5 LinkedIn posts following the 5 formats defined in your system identity (Founder Reality, Industry Tension, Builder's Breakdown, Contrarian Signal, The Long Game).

Format the output as a JSON array:
[
  { "format": "Founder Reality", "content": "..." },
  ...
]`
      }
    ]
  });

  const response = completion.choices[0].message.content || "";
  try {
    const jsonMatch = response.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(response);
  } catch (e) {
    console.error("Failed to parse LinkedIn posts:", response);
    throw new Error("Failed to generate posts. The AI returned an invalid format.");
  }
}

export async function scoreVoiceAI(postContent: string) {
  if (!HF_TOKEN) {
    throw new Error("HF_TOKEN is not configured. Please add it to your environment variables.");
  }

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `You are a strict voice editor for Rahul Pandey. Evaluate the following post against his voice fingerprint:
- Rhythm: Short. Shorter. One long weighted sentence. Back to short.
- Tension: Must have one real tension or contradiction.
- Solo founder voice: Honest, observant, quietly confident.
- Banned phrases: "In today's rapidly evolving landscape", "game changer", "paradigm shift", "I am excited to announce", generic CTAs.
- Ending: Genuine question, sharp opinion, or real invitation.

Output strictly as JSON: { "score": number, "feedback": "string" }.
If score < 7, provide one specific fix.`
      },
      {
        role: "user",
        content: `POST CONTENT:
${postContent}`
      }
    ]
  });

  const response = completion.choices[0].message.content || "";
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(response);
  } catch (e) {
    console.error("Failed to parse voice score:", response);
    return { score: 8, feedback: "Good alignment." };
  }
}
