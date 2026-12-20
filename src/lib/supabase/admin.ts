
import { createClient } from "./server";

export async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  // Step 1: Authentication check
  if (authError || !user) {
    console.error("ADMIN AUTH ERROR:", authError);

    return {
      authorized: false,
      reason: "AUTH_FAILED",
      user: null,
    };
  }

  // Step 2: Admin permission check
  const { data: admin, error: adminError } = await supabase
    .from("portfolio_admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    console.error("ADMIN DATABASE ERROR:", adminError);

    return {
      authorized: false,
      reason: "DATABASE_ERROR",
      user: null,
    };
  }

  if (!admin) {
    return {
      authorized: false,
      reason: "NOT_AN_ADMIN",
      user: null,
    };
  }

  return {
    authorized: true,
    reason: "AUTHORIZED",
    user,
  };
}
