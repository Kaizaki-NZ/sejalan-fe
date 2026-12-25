import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const HALAMAN = ["/", "/profil", "/skenario", "/penawaran", "/persetujuan", "/gabung", "/keluarga", "/portal-vendor", "/tidak-ada"];

for (const tema of ["light", "dark"] as const) {
  for (const alamat of HALAMAN) {
    test(`tanpa pelanggaran WCAG A dan AA: ${alamat} (${tema})`, async ({ page }) => {
      // gerak dikurangi, supaya warna diukur setelah semua isi tampil penuh
      await page.emulateMedia({ colorScheme: tema, reducedMotion: "reduce" });
      await page.goto(alamat);
      await expect(page.locator("h1").filter({ visible: true }).first()).toBeVisible();
      await expect(page.getByText("Agen mengambil rencana kalian")).toHaveCount(0);
      await expect(page.locator("html")).toHaveAttribute("data-theme", tema);
      // isi yang muncul saat digulir harus ikut diperiksa
      await page.addStyleTag({ content: "[data-muncul]{opacity:1!important;transform:none!important}" });
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => (a.effect?.getComputedTiming().iterations === Infinity ? null : a.finished.catch(() => null)))));
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
  }
}

test("tab bisa dipakai dengan papan tombol", async ({ page }) => {
  await page.goto("/penawaran");
  const vendor = page.getByRole("tab", { name: "Balasan vendor" });
  const banding = page.getByRole("tab", { name: "Bandingkan vendor" });
  await vendor.focus();
  await page.keyboard.press("ArrowRight");
  await expect(banding).toBeFocused();
  await expect(banding).toHaveAttribute("aria-selected", "true");
  await expect(vendor).toHaveAttribute("tabindex", "-1");
  await expect(page.getByRole("tabpanel", { name: "Bandingkan vendor" })).toBeVisible();
  await page.keyboard.press("Home");
  await expect(vendor).toBeFocused();
});

test("semua bagian tercetak walau belum pernah digulir", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  const samar = page.locator("[data-muncul]").filter({ visible: true });
  await expect(samar.first()).toBeAttached();
  await expect.poll(() => samar.evaluateAll((semua) => semua.filter((el) => getComputedStyle(el).opacity !== "1").length)).toBe(0);
});
