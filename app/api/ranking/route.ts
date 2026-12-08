import { NextResponse, type NextRequest } from "next/server";
import {
  RANKED_GAMES,
  isRankedGame,
  isValidNickname,
  kstWeekKey,
  type RankEntry,
  type RankedGame,
} from "@/lib/ranking";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

const PLAYER_COOKIE = "vibey_player";
const PLAYER_COOKIE_SECONDS = 7 * 24 * 60 * 60;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const SUBMIT_ERRORS: Record<string, string> = {
  too_many_nicknames:
    "이 기기에서는 이번 주에 닉네임을 5개까지만 쓸 수 있어요.",
  too_busy: "지금 등록이 몰리고 있어요. 잠시 후 다시 눌러주세요.",
};

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

async function fetchTop(game: RankedGame, week: string): Promise<RankEntry[]> {
  const { data, error } = await getSupabaseAdminClient().rpc(
    "get_game_ranking",
    { p_game: game, p_week: week },
  );
  if (error) throw error;
  return (data ?? []) as RankEntry[];
}

/** 이번 주 TOP 10. CDN에 30초 캐시해서 많이 열어봐도 DB 요청이 늘지 않는다 */
export async function GET(request: NextRequest) {
  const game = request.nextUrl.searchParams.get("game");
  if (!isRankedGame(game)) return fail("없는 게임이에요.", 400);

  try {
    const entries = await fetchTop(game, kstWeekKey());
    return NextResponse.json(
      { entries },
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=30" } },
    );
  } catch (e) {
    console.error("ranking GET failed:", e);
    return fail("랭킹을 불러오지 못했어요.", 503);
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const { game, nickname, score } = (body ?? {}) as Record<string, unknown>;

  if (
    !isRankedGame(game) ||
    !isValidNickname(nickname) ||
    !Number.isInteger(score) ||
    (score as number) < 1 ||
    (score as number) > RANKED_GAMES[game].maxScore
  ) {
    return fail("등록할 수 없는 기록이에요.", 400);
  }

  const cookie = request.cookies.get(PLAYER_COOKIE)?.value ?? "";
  const playerId = UUID.test(cookie) ? cookie : crypto.randomUUID();
  const week = kstWeekKey();

  try {
    const { data, error } = await getSupabaseAdminClient()
      .rpc("submit_game_score", {
        p_game: game,
        p_week: week,
        p_player_id: playerId,
        p_nickname: nickname,
        p_score: score,
      })
      .single();
    if (error) {
      const known = SUBMIT_ERRORS[error.message];
      if (known) return fail(known, 429);
      throw error;
    }

    const { id, rank } = data as { id: number; rank: number };
    const response = NextResponse.json({
      id,
      rank,
      entries: await fetchTop(game, week),
    });
    response.cookies.set(PLAYER_COOKIE, playerId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: PLAYER_COOKIE_SECONDS,
      path: "/api/ranking",
    });
    return response;
  } catch (e) {
    console.error("ranking POST failed:", e);
    return fail("지금은 등록할 수 없어요.", 503);
  }
}
