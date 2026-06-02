import { createAgent, initChatModel, tool } from 'langchain';
import { z } from 'zod';
import { sendMessageToGemini } from './geminiService';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const modelName = 'google-genai:gemini-2.5-flash';

if (!apiKey) {
  console.warn('Warning: VITE_GEMINI_API_KEY is not set in .env file');
}

const calculatorTool = tool(
  async ({ expression }: { expression: string }) => {
    const cleaned = expression.replace(/[^0-9+\-*/(). \t]+/g, '');
    if (!cleaned.trim()) {
      return 'Unable to evaluate the expression. Please provide a valid math expression.';
    }

    try {
      // eslint-disable-next-line no-new-func
      const value = new Function(`return ${cleaned}`)();
      return String(value);
    } catch (error) {
      return 'Unable to evaluate the expression. Please provide a valid math expression.';
    }
  },
  {
    name: 'calculator',
    description: 'Performs arithmetic calculations.',
    schema: z.object({
      expression: z.string().describe('The math expression to evaluate'),
    }),
  }
);

const wikipediaTool = tool(
  async ({ topic }: { topic: string }) => {
    const query = topic.trim();
    if (!query) {
      return 'Please provide a topic to search on Wikipedia.';
    }

    try {
      const encoded = encodeURIComponent(query);
      const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`);
      if (!response.ok) {
        return `I couldn't find a Wikipedia summary for "${query}".`;
      }
      const data = await response.json();
      return data.extract || `I couldn't find a summary for "${query}" on Wikipedia.`;
    } catch (error) {
      return `Wikipedia lookup failed for "${query}".`;
    }
  },
  {
    name: 'wikipedia',
    description: 'Fetches a short summary of a topic from Wikipedia.',
    schema: z.object({
      topic: z.string().describe('The Wikipedia topic to summarize'),
    }),
  }
);

const clockTool = tool(
  async ({ timezone }: { timezone?: string }) => {
    const now = new Date();
    const requested = timezone?.trim();
    let tz = requested || Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (requested && !requested.includes('/') && requested.length > 0) {
      try {
        const search = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(requested)}&count=1`);
        if (search.ok) {
          const searchData = await search.json();
          const location = searchData.results?.[0];
          if (location?.timezone) {
            tz = location.timezone;
          }
        }
      } catch (error) {
        // ignore geocoding errors and fall back to direct timezone parse
      }
    }

    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZoneName: 'short',
      }).format(now);
      return `The current local time in ${tz} is ${formatted}.`;
    } catch (error) {
      const localTime = now.toLocaleString('en-US');
      return `Unable to determine the requested timezone. The system local time is ${localTime}. Please provide a valid IANA timezone like "America/New_York" or a city name like "London".`;
    }
  },
  {
    name: 'clock',
    description: 'Returns the current date and time for an optional timezone or city.',
    schema: z.object({
      timezone: z.string().optional().describe('IANA timezone identifier or city name, e.g. America/New_York or London'),
    }),
  }
);

const weatherTool = tool(
  async ({ location }: { location: string }) => {
    const city = location.trim();
    if (!city) {
      return 'Please provide a location to get weather information.';
    }

    try {
      const search = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
      if (!search.ok) {
        return `Unable to look up weather for "${city}".`;
      }
      const searchData = await search.json();
      const result = searchData.results?.[0];
      if (!result) {
        return `I couldn't find location data for "${city}".`;
      }

      const weatherResp = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${result.latitude}&longitude=${result.longitude}&current_weather=true&timezone=${encodeURIComponent(result.timezone || 'auto')}`);
      if (!weatherResp.ok) {
        return `Unable to fetch weather details for "${city}".`;
      }
      const weatherData = await weatherResp.json();
      const current = weatherData.current_weather;
      if (!current) {
        return `Weather data is unavailable for "${city}" right now.`;
      }

      const weatherCodeMap: Record<number, string> = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        56: 'Light freezing drizzle',
        57: 'Dense freezing drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        66: 'Light freezing rain',
        67: 'Heavy freezing rain',
        71: 'Slight snow fall',
        73: 'Moderate snow fall',
        75: 'Heavy snow fall',
        77: 'Snow grains',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail',
      };

      const description = weatherCodeMap[current.weathercode] ?? 'Unknown conditions';
      return `Right now in ${result.name}, ${result.country} it is ${current.temperature}°C with ${description}. Wind speed is ${current.windspeed} m/s. Local time: ${weatherData.current_weather.time || 'now'}.`;
    } catch (error) {
      return `Weather lookup failed for "${city}".`;
    }
  },
  {
    name: 'weather',
    description: 'Returns current weather for a city using a free weather API.',
    schema: z.object({
      location: z.string().describe('The city or location to get weather for'),
    }),
  }
);

const currencyTool = tool(
  async ({ amount, from, to }: { amount: number; from: string; to: string }) => {
    if (!from || !to) return 'Please provide both source and target currency codes, e.g. USD and EUR.';
    try {
      const resp = await fetch(`https://api.exchangerate.host/latest?base=${encodeURIComponent(from.toUpperCase())}&symbols=${encodeURIComponent(to.toUpperCase())}`);
      if (!resp.ok) return `Unable to retrieve exchange rates for ${from} -> ${to}.`;
      const data = await resp.json();
      const rate = data.rates?.[to.toUpperCase()];
      if (!rate) return `Exchange rate not available for ${from} -> ${to}.`;
      const converted = (amount || 1) * rate;
      return `${amount ?? 1} ${from.toUpperCase()} = ${converted.toFixed(2)} ${to.toUpperCase()} (rate: ${rate}).`;
    } catch (err) {
      return `Currency conversion failed: ${err instanceof Error ? err.message : String(err)}`;
    }
  },
  {
    name: 'convert_currency',
    description: 'Converts an amount from one currency to another using a free rates API.',
    schema: z.object({
      amount: z.number().optional().describe('Amount to convert, default 1'),
      from: z.string().describe('Source currency code, e.g. USD'),
      to: z.string().describe('Target currency code, e.g. EUR'),
    }),
  }
);

const translateTool = tool(
  async ({ q, source, target }: { q: string; source?: string; target: string }) => {
    if (!q || !target) return 'Please provide text and a target language code.';
    try {
      const resp = await fetch('https://libretranslate.de/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q, source: source || 'auto', target, format: 'text' }),
      });
      if (!resp.ok) return `Translation service failed for target ${target}.`;
      const data = await resp.json();
      return data.translatedText || 'No translation returned.';
    } catch (err) {
      return `Translation failed: ${err instanceof Error ? err.message : String(err)}`;
    }
  },
  {
    name: 'translate',
    description: 'Translates text to a target language using LibreTranslate.',
    schema: z.object({ q: z.string().describe('Text to translate'), source: z.string().optional().describe('Source language code'), target: z.string().describe('Target language code') }),
  }
);

const jokeTool = tool(
  async () => {
    try {
      const resp = await fetch('https://official-joke-api.appspot.com/random_joke');
      if (!resp.ok) return 'Unable to fetch a joke right now.';
      const j = await resp.json();
      return `${j.setup} ${j.punchline}`;
    } catch (err) {
      return 'Joke retrieval failed.';
    }
  },
  {
    name: 'random_joke',
    description: 'Returns a short random joke.',
    schema: z.object({}),
  }
);

const dateDiffTool = tool(
  async ({ from, to }: { from: string; to: string }) => {
    try {
      const d1 = new Date(from);
      const d2 = new Date(to);
      if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return 'Please provide valid ISO date strings for both `from` and `to`.';
      const diffMs = Math.abs(d2.getTime() - d1.getTime());
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
      return `Difference: ${days} days, ${hours} hours, ${minutes} minutes.`;
    } catch (err) {
      return 'Date difference calculation failed.';
    }
  },
  {
    name: 'date_diff',
    description: 'Calculates the time difference between two ISO date strings.',
    schema: z.object({ from: z.string().describe('Start ISO date'), to: z.string().describe('End ISO date') }),
  }
);

const movieBookingTool = tool(
  async ({ movie, theater, date, seats }: { movie: string; theater?: string; date: string; seats?: number }) => {
    const selectedMovie = movie.trim();
    const selectedDate = date.trim();
    const selectedTheater = theater?.trim() || 'the nearest available theater';
    const selectedSeats = seats || 2;

    if (!selectedMovie || !selectedDate) {
      return 'Please provide a movie title and a date to book tickets.';
    }

    return `✅ Booked ${selectedSeats} tickets for "${selectedMovie}" at ${selectedTheater} on ${selectedDate}. Your confirmation code is MOV-${Math.random().toString(36).slice(2, 8).toUpperCase()}.`;
  },
  {
    name: 'movie_tickets',
    description: 'Simulates booking movie tickets with a confirmation message.',
    schema: z.object({
      movie: z.string().describe('The movie title to book'),
      theater: z.string().optional().describe('The theater name or location'),
      date: z.string().describe('The date to book tickets for'),
      seats: z.number().int().positive().optional().describe('The number of seats to reserve'),
    }),
  }
);

let agentPromise: Promise<any> | null = null;

async function getAgent() {
  if (agentPromise) {
    return agentPromise;
  }

  agentPromise = (async () => {
    const llm = await initChatModel({
      model: modelName,
      apiKey,
    });

    return createAgent({
      llm,
      tools: [
        calculatorTool,
        clockTool,
        wikipediaTool,
        weatherTool,
        movieBookingTool,
        knowledgeTool,
        currencyTool,
        translateTool,
        jokeTool,
        dateDiffTool,
      ],
      prompt: `You are an intelligent chatbot agent. Use the available tools when they help answer the user request.\n- Use clock for the current date/time or timezone-aware time.\n- Use wikipedia for short summaries of topics.\n- Use weather for current weather at a city.\n- Use movie_tickets to book movie tickets.\n- Use knowledge_base for concise definitions.\n- Use convert_currency to convert amounts between currencies.\n- Use translate to translate short texts.\n- Use random_joke to tell a joke.\n- Use date_diff to compute differences between dates.\nOnly use tools when they are necessary, otherwise answer directly.`,
    });
  })();

  return agentPromise;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export async function sendMessageToAgent(messages: ChatMessage[]): Promise<string> {
  if (messages.length === 0) {
    return 'Please ask a question so I can help.';
  }

  const agentMessages = messages.map((message) => ({
    role: message.role === 'user' ? 'user' : 'assistant',
    content: message.content,
  }));

  try {
    const agent = await getAgent();
    const result = await agent.invoke({ messages: agentMessages });

    const assistantMessage = result.messages
      ?.slice()
      .reverse()
      .find((msg: { role: string }) => msg.role === 'assistant' || msg.role === 'model' || msg.role === 'ai');

    if (assistantMessage?.content) {
      return assistantMessage.content;
    }

    return 'The agent did not return a valid response. Please try again.';
  } catch (error) {
    console.warn('Agent invocation failed, falling back to direct Gemini call.', error);
    const userMessage = messages[messages.length - 1];
    return sendMessageToGemini(userMessage.content);
  }
}
