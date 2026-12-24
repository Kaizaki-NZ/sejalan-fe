/** Salin ke papan klip. false bila browser tidak mendukung atau menolak, misalnya di alamat tanpa HTTPS. */
export async function salinTeks(teks: string, papan: Pick<Clipboard, "writeText"> | undefined = globalThis.navigator?.clipboard): Promise<boolean> {
  if (!papan) return false;
  try {
    await papan.writeText(teks);
    return true;
  } catch {
    return false;
  }
}
