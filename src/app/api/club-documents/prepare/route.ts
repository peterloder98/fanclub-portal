import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { CLUB_DOCUMENTS_BUCKET, DOCUMENT_INPUT_MAX_BYTES, RECEIPT_PDF_MAX_BYTES } from "@/lib/images/specs";
import { requireClubDocumentsAdmin } from "../_auth";

async function ensureClubDocumentsAllowPdf(
  admin: ReturnType<typeof createSupabaseAdminClient>,
): Promise<void> {
  try {
    await admin.storage.updateBucket(CLUB_DOCUMENTS_BUCKET, {
      public: false,
      fileSizeLimit: DOCUMENT_INPUT_MAX_BYTES.toString(),
      allowedMimeTypes: ["image/webp", "image/jpeg", "image/png", "application/pdf"],
    });
  } catch (e) {
    console.warn("[club-documents] bucket mime update skipped", e);
  }
}

export async function POST(request: Request) {
  const auth = await requireClubDocumentsAdmin();
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    kind?: string;
    fileName?: string;
    fileSize?: number;
    contentType?: string;
    targetId?: string;
  };

  const kind = String(body.kind ?? "receipt");
  const fileName = String(body.fileName ?? "");
  const contentType = String(body.contentType ?? "");
  const fileSize = typeof body.fileSize === "number" ? body.fileSize : 0;
  const targetId = String(body.targetId ?? "").trim();

  if (kind === "merchandise") {
    return NextResponse.json({ error: "Produktfoto: nur JPEG, PNG oder WebP." }, { status: 400 });
  }
  const isPdf =
    contentType.toLowerCase() === "application/pdf" || fileName.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    return NextResponse.json({ error: "Nur PDF-Belege können so hochgeladen werden." }, { status: 400 });
  }
  if (fileSize <= 0) {
    return NextResponse.json({ error: "Beleg: leere Datei." }, { status: 400 });
  }
  if (fileSize > RECEIPT_PDF_MAX_BYTES) {
    return NextResponse.json(
      { error: `Beleg: PDF maximal ${Math.round(RECEIPT_PDF_MAX_BYTES / (1024 * 1024))} MB.` },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdminClient();
  await ensureClubDocumentsAllowPdf(admin);
  const suffix = targetId || crypto.randomUUID();
  const objectPath = `receipts/${suffix}.pdf`;
  const { data, error } = await admin.storage.from(CLUB_DOCUMENTS_BUCKET).createSignedUploadUrl(objectPath);
  if (error || !data?.signedUrl) {
    const raw = error?.message ?? "";
    const missingBucket = /bucket|not found|does not exist/i.test(raw);
    return NextResponse.json(
      {
        error: missingBucket
          ? "Beleg-Speicher ist nicht eingerichtet. Bitte Technik-Kontakt informieren."
          : "Beleg-Upload konnte nicht vorbereitet werden. Bitte erneut versuchen.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    signedUrl: data.signedUrl,
    path: data.path ?? objectPath,
  });
}
