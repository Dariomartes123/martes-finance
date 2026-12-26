import { today } from "@/lib/dates";
import { requireUser } from "@/lib/auth/session";
import { effectivePlan } from "@/lib/plan-rules";

export async function myAccount() {
  const { supabase, user } = await requireUser();
  const [sub, admin] = await Promise.all([
    supabase.from("subscriptions").select("plan, paid_until").eq("user_id", user.id).maybeSingle(),
    supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle(),
  ]);
  return { supabase, user, plan: effectivePlan(sub.data?.plan, sub.data?.paid_until, today()), paidUntil: sub.data?.paid_until as string | undefined, isAdmin: !!admin.data };
}
