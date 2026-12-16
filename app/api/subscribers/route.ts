import { NextRequest, NextResponse } from "next/server";
import { addSubscriber, getSubscribers } from "@/lib/articles-store";
import { subscriberSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const subscribers = await getSubscribers();
    return NextResponse.json({ subscribers, total: subscribers.length });
  } catch (error) {
    console.error("GET /api/subscribers failed:", error);
    return NextResponse.json({ error: "Failed to load subscribers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = subscriberSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid email address",
        },
        { status: 400 }
      );
    }

    const result = await addSubscriber(parsed.data.email, parsed.data.name);
    return NextResponse.json(
      {
        subscriber: result.subscriber,
        alreadySubscribed: result.alreadySubscribed,
        message: result.alreadySubscribed
          ? "You are already subscribed to dispatch updates."
          : "Subscribed to The History of Parliament editorial dispatch.",
      },
      { status: result.alreadySubscribed ? 200 : 201 }
    );
  } catch (error) {
    console.error("POST /api/subscribers failed:", error);
    return NextResponse.json({ error: "Subscription failed" }, { status: 500 });
  }
}
