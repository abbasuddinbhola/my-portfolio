
import { NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/supabase/admin";

export async function GET() {
  const result = await verifyAdmin();

  if (!result.authorized) {
    return NextResponse.json(
      {
        authorized: false,
        reason: result.reason,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({
    authorized: true,
    email: result.user?.email,
  });
}
