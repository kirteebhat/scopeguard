import { existsSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");

// Mirrors how the app uses Dialog: the input state lives in the parent and onClose is an inline arrow,
// so it is a new function after every keystroke.
const harness = `
  import React, { useState } from "react";
  import { createRoot } from "react-dom/client";
  import { Dialog } from "@/components/ui/Dialog";

  function Harness() {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    return (
      <>
        <button id="open" onClick={() => setOpen(true)}>Approve</button>
        <Dialog isOpen={open} onClose={() => setOpen(false)} title="Approve">
          <input id="name" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        </Dialog>
      </>
    );
  }
  createRoot(document.getElementById("root")).render(<Harness />);
`;

// Needs the Playwright browser (npx playwright install chromium); skipped where it isn't installed.
describe.skipIf(!existsSync(chromium.executablePath()))("Dialog keyboard focus", () => {
  it("lets the user type a full name, and still closes on Escape", async () => {
    const bundle = await build({
      stdin: { contents: harness, resolveDir: root, loader: "tsx" },
      bundle: true,
      write: false,
      format: "iife",
      jsx: "automatic",
      tsconfig: path.join(root, "tsconfig.json"),
      define: { "process.env.NODE_ENV": '"production"' },
      logLevel: "silent",
    });

    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.setContent('<div id="root"></div>');
      await page.addScriptTag({ content: bundle.outputFiles[0].text });

      // Open with the keyboard and start typing without clicking into the field.
      await page.focus("#open");
      await page.keyboard.press("Enter");
      await page.getByRole("dialog").waitFor();
      await page.waitForTimeout(100); // let the dialog's own initial auto-focus happen first
      await page.keyboard.type("Priya Sharma", { delay: 40 });
      expect(await page.inputValue("#name", { timeout: 2000 })).toBe("Priya Sharma");

      await page.keyboard.press("Escape");
      await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
    } finally {
      await browser.close();
    }
  }, 180_000); // starting a browser can be slow while the rest of the suite is running
});
