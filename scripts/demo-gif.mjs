// Regenerates docs/demo.gif and docs/screenshots/*.png from the production build.
// Usage: npm run demo:gif   (needs `npx playwright install chromium` once)
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import gifenc from "gifenc";
import pngjs from "pngjs";

const { GIFEncoder, quantize, applyPalette } = gifenc;
const { PNG } = pngjs;

const PORT = 4174;
const URL = `http://127.0.0.1:${PORT}`;
const FIXED_NOW = new Date("2030-01-15T10:00:00");

const server = spawn(
  "npx",
  [
    "vite",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    String(PORT),
    "--strictPort",
  ],
  { stdio: "ignore" }
);

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(URL)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("preview server did not start");
}

const gif = GIFEncoder();
async function frame(page, delay = 600) {
  const png = PNG.sync.read(await page.screenshot());
  const palette = quantize(png.data, 256);
  gif.writeFrame(applyPalette(png.data, palette), png.width, png.height, {
    palette,
    delay,
  });
}

try {
  await waitForServer();
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 640, height: 720 },
  });
  const page = await context.newPage();
  // Block every non-local request so the capture is deterministic and offline.
  await page.route("**/*", (route) =>
    new globalThis.URL(route.request().url()).hostname === "127.0.0.1"
      ? route.continue()
      : route.abort()
  );
  await page.clock.setFixedTime(FIXED_NOW);
  await page.goto(URL);

  await frame(page, 800);
  await page.getByRole("button", { name: "Add Task" }).click();
  await frame(page, 1000);
  await page.screenshot({ path: "docs/screenshots/validation-errors.png" });

  await page.getByLabel("Task Name:").fill("Write the report");
  await page.getByLabel("Priority:").selectOption("Urgent");
  await page.getByLabel(/Story Points/).fill("8");
  await page.getByLabel("Assignee:").fill("Ada Lovelace");
  await page.getByLabel("Due Date:").fill("2030-01-20");
  await frame(page, 800);
  await page.getByRole("button", { name: "Add Task" }).click();
  await frame(page, 900);

  await page.getByLabel("Task Name:").fill("Deploy the service");
  await page.getByLabel("Priority:").selectOption("Normal");
  await page.getByLabel(/Story Points/).fill("3");
  await page.getByLabel("Assignee:").fill("Grace Hopper");
  await page.getByLabel("Due Date:").fill("2030-01-25");
  await page.getByRole("button", { name: "Add Task" }).click();
  await page.screenshot({
    path: "docs/screenshots/task-list.png",
    fullPage: true,
  });
  await frame(page, 1000);

  await page.getByPlaceholder("Search by name or assignee:").fill("grace");
  await frame(page, 1000);
  await page.getByPlaceholder("Search by name or assignee:").fill("");
  await page
    .getByRole("button", { name: /^Delete/ })
    .first()
    .click();
  await frame(page, 1200);
  await page.getByRole("button", { name: "Cancel" }).click();
  await frame(page, 800);

  await browser.close();
  gif.finish();
  writeFileSync("docs/demo.gif", gif.bytes());
  console.log(
    `docs/demo.gif written (${(gif.bytes().length / 1024).toFixed(0)} kB)`
  );
} finally {
  server.kill();
}
