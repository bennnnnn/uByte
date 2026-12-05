import { NextResponse } from "next/server";
import { getAdminGrowthSnapshot } from "@/lib/db";
import { withErrorHandling, requireAdminPermission } from "@/lib/api-utils";

/** GET /api/admin/stats?view=growth — funnel + churn aggregates (requires `growth` permission). */
export const GET = withErrorHandling("GET /api/admin/stats", async () => {
  const { admin, response } = await requireAdminPermission("growth");
  if (!admin) return response;
  const snapshot = await getAdminGrowthSnapshot();
  return NextResponse.json(snapshot);
});
