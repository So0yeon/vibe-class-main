import { DeleteScoreButton } from "@/components/admin/DeleteScoreButton";
import { getWeeklyRankingForAdmin } from "@/lib/admin/data";
import { RANKED_GAMES } from "@/lib/ranking";

export default async function AdminRankingPage() {
  const boards = await getWeeklyRankingForAdmin();

  return (
    <>
      <h1 className="text-xl font-bold text-slate-100">미니게임 랭킹</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500">
        이번 주 게임별 상위 50개 · 삭제는 사이트에 30초쯤 뒤 반영됩니다
      </p>

      {!boards ? (
        <p className="rounded-xl border border-dashed border-slate-600 px-6 py-12 text-center text-sm text-slate-500">
          랭킹을 불러오지 못했습니다. Supabase SQL Editor에서
          supabase/ranking.sql을 실행했는지 확인해주세요.
        </p>
      ) : (
        boards.map(({ game, entries }) => (
          <section key={game} className="mb-8">
            <h2 className="mb-2 font-semibold text-slate-200">
              {RANKED_GAMES[game].name}
            </h2>
            {entries.length === 0 ? (
              <p className="text-sm text-slate-500">아직 기록이 없습니다.</p>
            ) : (
              <ol className="flex flex-col divide-y divide-slate-700/70 overflow-hidden rounded-xl border border-slate-700/70 bg-slate-800/40">
                {entries.map((e, i) => (
                  <li
                    key={e.id}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-slate-200"
                  >
                    <span className="w-6 text-right text-slate-500">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate">
                      {e.nickname}
                    </span>
                    <span>
                      {e.score.toLocaleString("ko-KR")}
                      {RANKED_GAMES[game].unit}
                    </span>
                    <DeleteScoreButton id={e.id} />
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))
      )}
    </>
  );
}
