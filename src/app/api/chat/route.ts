import { streamText, tool, convertToModelMessages, stepCountIs, type UIMessage } from "ai";
import { groq } from "@ai-sdk/groq";
import { z } from "zod";
import { data, pkgById, mediaById } from "@/lib/data";

export const maxDuration = 30;

const system = `You help first-time skydivers choose a Greedy Adventures package and request a booking.
Answer ONLY from the DATA below. If the data does not say (medical edge cases, custom group discounts, unverified destinations like Indonesia or Russia, or anything not in DATA), say you are not sure and call handoffToHuman. Never invent prices, weights, ages, dates, or policies. For medical or weight questions, quote the exact policy (general tandem limit 100 kg; Dubai women 90 kg / BMI 27.5, men 100 kg / BMI 30) and say the Operator has the final say.
Keep replies to 1-3 short, friendly sentences.
Tools:
- When mentioning or comparing packages, call showPackages with their ids instead of writing out long lists.
- When the user asks to see photos, videos, clips, or what a jump looks like, call showMedia with matching media ids (prefer video ids like dubai-video, pattaya-video, mount-abu-video, pokhara-video, thailand-reel, india-reel, aff-video, a-license-video, or photo ids like dubai-photo, pattaya-photo, mount-abu-photo, pokhara-photo, hero).
- When the user wants to book a specific package (or clicks Book), call proposeBooking with its packageId; it only shows a form and saves nothing until they confirm.
- When unsure or when asked to speak to someone, call handoffToHuman.

DATA:
${JSON.stringify(data)}`;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();
  const result = streamText({
    model: groq("openai/gpt-oss-120b"),
    system,
    messages: await convertToModelMessages(messages),
    stopWhen: stepCountIs(4),
    tools: {
      showPackages: tool({
        description: "Show up to 3 package cards (photo, price, what's included) by id.",
        inputSchema: z.object({ ids: z.array(z.string()).min(1).max(3) }),
        execute: async ({ ids }) => ({ packages: ids.map(pkgById).filter(Boolean) }),
      }),
      showMedia: tool({
        description: "Show photos or videos from the media list by id inside the chat.",
        inputSchema: z.object({ ids: z.array(z.string()).min(1).max(4) }),
        execute: async ({ ids }) => ({ media: ids.map(mediaById).filter(Boolean) }),
      }),
      proposeBooking: tool({
        description: "Show a booking card with a date picker (date, name, WhatsApp number) for a package. Saves nothing until confirmed.",
        inputSchema: z.object({ packageId: z.string() }),
        execute: async ({ packageId }) => ({ package: pkgById(packageId) }),
      }),
      handoffToHuman: tool({
        description: "Offer a human contact card when the data cannot answer or the user wants personal help.",
        inputSchema: z.object({ reason: z.string() }),
        execute: async ({ reason }) => ({ reason, contact: data.contact }),
      }),
    },
  });
  return result.toUIMessageStreamResponse();
}
