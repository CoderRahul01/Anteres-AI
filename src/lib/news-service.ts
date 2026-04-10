import { summarizeNewsAI } from './huggingface';

const TAVILY_API_KEY = import.meta.env.VITE_TAVILY_KEY;

export interface NewsSignal {
  title: string;
  url: string;
  summary: string;
  tag: string;
  relevance: string;
  approved?: boolean;
}

export async function fetchNewsSignals(): Promise<NewsSignal[]> {
  if (!TAVILY_API_KEY) {
    throw new Error("VITE_TAVILY_KEY is not configured. Please add it to your environment variables.");
  }

  const query = "latest AI automation news Indian startup ecosystem web development tools solo founder life";
  
  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: TAVILY_API_KEY,
        query: query,
        search_depth: "basic",
        include_answer: false,
        include_images: false,
        max_results: 5,
      }),
    });

    if (!response.ok) {
      throw new Error(`Tavily API error: ${response.statusText}`);
    }

    const data = await response.json();
    const results = data.results || [];

    if (results.length === 0) {
      return [];
    }

    // Use AI to summarize and tag the results
    const summarized = await summarizeNewsAI(results.map((r: any) => ({
      title: r.title,
      url: r.url,
      content: r.content
    })));

    return summarized.map((s: any, idx: number) => ({
      ...s,
      url: results[idx]?.url || "#",
      approved: true
    })).slice(0, 3);

  } catch (error) {
    console.error("Failed to fetch news signals:", error);
    throw error;
  }
}
