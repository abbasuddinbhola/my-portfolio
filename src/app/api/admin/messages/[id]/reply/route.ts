
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { verifyAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const replySchema = z.object({
  replyMessage: z
    .string()
    .trim()
    .min(2, "Reply must contain at least 2 characters.")
    .max(5000, "Reply cannot exceed 5000 characters."),
});

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // 1. Verify Admin
    const { authorized, user } = await verifyAdmin();

    if (!authorized || !user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    // 2. Get Message ID
    const { id } = await context.params;

    // 3. Validate Request Body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body." },
        { status: 400 }
      );
    }

    const validation = replySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error.issues[0]?.message,
        },
        { status: 400 }
      );
    }

    const { replyMessage } = validation.data;

    // 4. Create Supabase Client
    const supabase = await createClient();

    // 5. Check Original Message
    const { data: originalMessage, error: messageError } =
      await supabase
        .from("portfolio_messages")
        .select("id")
        .eq("id", id)
        .single();

    if (messageError || !originalMessage) {
      return NextResponse.json(
        {
          success: false,
          message: "Original message not found.",
        },
        { status: 404 }
      );
    }

    // 6. Save Reply in Database
    const { error: historyError } = await supabase
      .from("portfolio_message_replies")
      .insert({
        message_id: id,
        admin_user_id: user.id,
        reply_message: replyMessage,
        status: "failed",
        sent_at: null,
      });

    if (historyError) {
      console.error("Reply Save Error:", historyError);

      return NextResponse.json(
        {
          success: false,
          replySaved: false,
          message: "Failed to save reply.",
        },
        { status: 500 }
      );
    }

    // 7. Return Success
    return NextResponse.json({
      success: true,
      replySaved: true,
      message: "Reply saved successfully.",
    });
  } catch (error) {
    console.error("Message Reply API Error:", error);

    return NextResponse.json(
      {
        success: false,
        replySaved: false,
        message: "Something went wrong while saving the reply.",
      },
      { status: 500 }
    );
  }
}
