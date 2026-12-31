"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { approveComment } from "@/lib/actions/community";
export function ApproveCommentButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={pending}
      className="shrink-0 rounded-md border border-cyan-500/40 px-2.5 py-1 text-xs text-cyan-300 disabled:opacity-50"
      onClick={() => {
        if (
          !confirm(
            "닉네임과 본문에 개인정보가 없는지 확인하셨나요? 승인하면 누구나 볼 수 있어요.",
          )
        )
          return;
        start(async () => {
          const result = await approveComment(id);
          if (result.error) alert(result.error);
          else router.refresh();
        });
      }}
    >
      {pending ? "승인 중…" : "승인"}
    </button>
  );
}
