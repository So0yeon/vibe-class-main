"use server";

import { isAdmin } from "@/lib/admin/auth";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export async function deleteScoreAsAdmin(
  id: number,
): Promise<{ ok: true } | { error: string }> {
  if (!(await isAdmin())) return { error: "관리자만 삭제할 수 있습니다." };

  const { error } = await getSupabaseAdminClient()
    .from("game_scores")
    .delete()
    .eq("id", id);
  if (error) {
    console.error("deleteScoreAsAdmin failed:", error);
    return { error: "삭제에 실패했습니다." };
  }
  return { ok: true };
}
