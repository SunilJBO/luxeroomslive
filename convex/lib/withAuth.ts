import { QueryCtx, MutationCtx } from "../_generated/server";

export async function getAuthUser(ctx: QueryCtx | MutationCtx, token: string) {
  const session = await ctx.db
    .query("sessions")
    .withIndex("by_token", (q) => q.eq("token", token))
    .first();
  if (!session || session.expiresAt < Date.now()) return null;
  const user = await ctx.db.get(session.userId);
  if (!user || !user.isActive) return null;
  return user;
}

export async function requireAuth(ctx: QueryCtx | MutationCtx, token: string) {
  const user = await getAuthUser(ctx, token);
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function requireAdmin(ctx: QueryCtx | MutationCtx, token: string) {
  const user = await requireAuth(ctx, token);
  if (user.role !== "super_admin") throw new Error("Admin access required");
  return user;
}
