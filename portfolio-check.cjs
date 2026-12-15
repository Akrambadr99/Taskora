const assert = require("node:assert/strict");
module.exports = async function check(page, base, n, dir) {
  for (const [width, height] of [
    [1360, 880],
    [820, 1080],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });

    await page.goto(base + "/board");
    const sel = page.getByRole("combobox", {
      name: "Move Review intermittent restart incidents",
      exact: true,
    });
    await sel.focus();
    await page.keyboard.press("ArrowDown");
    await page
      .getByText(
        "Review intermittent restart incidents moved to Investigating.",
        { exact: true },
      )
      .waitFor();
    assert(await sel.evaluate((e) => e === globalThis.document.activeElement));

    await page.waitForTimeout(450);
    const extent = await page.evaluate(
      () => globalThis.document.documentElement.scrollWidth,
    );
    await page.screenshot({
      path: dir + "/" + n + "-" + width + ".png",
      animations: "disabled",
    });
    console.log(n, width, extent);
    assert(extent <= width);
  }
};
const { chromium } = require("@playwright/test");
async function run() {
  const base = process.argv[2]?.replace(/\/$/, "");
  if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base))
    throw Error("Pass a loopback server URL with port");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(base);
    require("node:fs").mkdirSync("test-results", { recursive: true });
    await module.exports(page, base, "Taskora", "test-results");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
