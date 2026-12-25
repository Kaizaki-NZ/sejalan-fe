import { MAKS_HURUF_LAPORAN, MAKS_LAPORAN, rapikanLaporan } from "@/lib/lapor";

const jawab = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

/** Browser lama tidak mengirim `Sec-Fetch-Site`, jadi asalnya dibandingkan dengan alamat website ini. */
function dariWebsiteSendiri(req: Request) {
  const situs = req.headers.get("sec-fetch-site");
  if (situs) return situs === "same-origin";
  const asal = req.headers.get("origin");
  return asal !== null && URL.canParse(asal) && new URL(asal).host === req.headers.get("host");
}

/**
 * Menerima laporan dari browser (`src/lib/lapor.ts`) dan menulisnya ke log server, satu baris JSON per laporan.
 * Alamat IP, cookie, dan isi rencana tidak dicatat. Isinya dari luar, jadi disaring ulang sebelum ditulis.
 */
export async function POST(req: Request) {
  if (!dariWebsiteSendiri(req)) return jawab(403);
  if (Number(req.headers.get("content-length") ?? 0) > MAKS_HURUF_LAPORAN) return jawab(413);
  const teks = await req.text();
  if (teks.length > MAKS_HURUF_LAPORAN) return jawab(413);
  let isi: unknown;
  try {
    isi = JSON.parse(teks);
  } catch {
    return jawab(400);
  }
  if (!Array.isArray(isi)) return jawab(400);
  for (const x of isi.slice(0, MAKS_LAPORAN)) {
    const l = rapikanLaporan(x);
    if (l) (l.jenis === "vital" ? console.info : console.error)(JSON.stringify({ laporan: "sejalan-fe", ...l }));
  }
  return jawab(204);
}
