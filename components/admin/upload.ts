"use client";

import { createClient } from "@supabase/supabase-js";
import { createUploadUrl, type UploadKind } from "@/lib/actions/admin";

const MEDIA_BUCKET = "media";

let browserClient: ReturnType<typeof createClient> | null = null;

function getBrowserClient() {
  if (!browserClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey)
      throw new Error("Supabase 환경변수가 설정되지 않았습니다.");
    browserClient = createClient(url, anonKey, {
      auth: { persistSession: false },
    });
  }
  return browserClient;
}

/** 정지 이미지에만 적용하고, 브라우저가 지원하지 않거나 커지면 원본을 유지한다. */
async function optimizeUpload(kind: UploadKind, file: File): Promise<File> {
  if (
    kind === "worksheet" ||
    file.size > 10 * 1024 * 1024 ||
    !/\.(png|jpe?g)$/i.test(file.name) ||
    !["image/jpeg", "image/png"].includes(file.type)
  )
    return file;
  try {
    if (file.type === "image/png") {
      const header = new TextDecoder("latin1").decode(await file.arrayBuffer());
      if (header.includes("acTL")) return file;
    }
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    try {
      const max = kind === "thumbnail" ? 1440 : 1280;
      const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    } finally {
      bitmap.close();
    }
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", kind === "thumbnail" ? 0.85 : 0.88),
    );
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size)
      return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), {
      type: blob.type,
    });
  } catch {
    return file;
  }
}
/**
 * 서버에서 1회용 업로드 주소를 받아 Storage로 직접 올리고, 만료되지 않는
 * 공개 주소를 돌려준다.
 */
export async function uploadFile(
  kind: UploadKind,
  file: File,
): Promise<string> {
  file = await optimizeUpload(kind, file);
  const ticket = await createUploadUrl({
    kind,
    fileName: file.name,
    size: file.size,
  });
  if ("error" in ticket) throw new Error(ticket.error);

  const { error } = await getBrowserClient()
    .storage.from(MEDIA_BUCKET)
    .uploadToSignedUrl(ticket.path, ticket.token, file, {
      contentType: file.type || undefined,
      cacheControl: kind === "worksheet" ? "3600" : "31536000",
    });
  if (error) throw new Error(`업로드 실패: ${error.message}`);

  return ticket.publicUrl;
}
