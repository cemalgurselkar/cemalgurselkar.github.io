import { expect, test, type Page } from "@playwright/test";

const overflowX = () =>
  document.documentElement.scrollWidth - document.documentElement.clientWidth;

const overflowY = () =>
  document.documentElement.scrollHeight - window.innerHeight;

function attachRuntimeGuards(page: Page) {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const failedAssets: string[] = [];

  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("response", (res) => {
    const url = res.url();
    if (url.startsWith("http://localhost:") && res.status() >= 400) {
      failedAssets.push(`${res.status()} ${url}`);
    }
  });

  return {
    assertClean() {
      expect(pageErrors, "uncaught page errors").toEqual([]);
      expect(consoleErrors, "console.error calls").toEqual([]);
      expect(failedAssets, "failed local requests").toEqual([]);
    },
  };
}

test.describe("Linux desktop shell & startup content integrity", () => {
  test("loads cleanly with 32px top panel, desktop icons, terminal window, and startup outputs", async ({
    page,
    request,
  }) => {
    const guards = attachRuntimeGuards(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);

    // Top system panel (32px) with Terminal only on the left, clock, and NO Applications/Places/workspaces
    const topPanel = page.getByTestId("top-panel");
    await expect(topPanel).toBeVisible();
    const panelBox = (await topPanel.boundingBox())!;
    expect(Math.round(panelBox.height)).toBe(32);
    await expect(topPanel).toContainText("Terminal");
    await expect(topPanel).not.toContainText("Applications");
    await expect(topPanel).not.toContainText("Places");
    await expect(page.getByTestId("workspace-indicator")).toHaveCount(0);
    await expect(topPanel).not.toContainText("[1]");
    await expect(page.getByTestId("panel-clock")).toHaveText(/^\d{2}:\d{2}$/);

    // Terminal title bar with window dots and bash title
    const titleBar = page.getByTestId("terminal-titlebar");
    await expect(titleBar).toContainText("visitor@cemalgurselkar: ~ (bash)");
    await expect(page.getByTestId("window-dots").locator("span")).toHaveCount(
      3,
    );

    // Info box & single H1
    const infoBox = page.getByTestId("info-box");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("CEMAL GÜRSEL KAR");
    await expect(infoBox).toContainText("cemalgurselkar@gmail.com");

    // Auto-run 1: cat personal.txt
    const personalBlock = page.getByTestId("startup-personal");
    await expect(personalBlock).toContainText("cat personal.txt");
    await expect(personalBlock).toContainText("Makine öğrenmesi");

    // Auto-run 2: ls -la — streamlined to exactly 4 entries without repetition
    const lsBlock = page.getByTestId("startup-ls");
    await expect(lsBlock.locator("ul > li")).toHaveCount(4);
    for (const item of [
      "projects/",
      "experience/",
      "articles/",
      "contact.txt",
    ]) {
      await expect(lsBlock).toContainText(item);
    }
    for (const removed of [
      "personal.txt",
      "skills.txt",
      "resume.pdf",
      "github_profile",
    ]) {
      await expect(lsBlock).not.toContainText(removed);
    }

    // Left desktop icons (w-28, 32px SVG icons, no truncation) and CV PDF resolves HTTP 200
    const icons = page.getByTestId("desktop-icons");
    for (const label of [
      "Home",
      "projects/",
      "resume.pdf",
      "GitHub",
      "Network",
      "Trash",
    ]) {
      await expect(icons).toContainText(label);
    }

    const firstIconSvg = (await icons
      .locator("svg.lucide")
      .first()
      .boundingBox())!;
    expect(Math.round(firstIconSvg.width)).toBe(32);
    expect(Math.round(firstIconSvg.height)).toBe(32);

    const cvHref = await icons
      .getByRole("link", { name: "resume.pdf" })
      .getAttribute("href");
    expect(cvHref).toMatch(/my_cv\.pdf$/);
    const pdfRes = await request.get(cvHref!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("pdf");

    await expect(icons.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/cemalgurselkar",
    );

    guards.assertClean();
  });
});

test.describe("desktop icons & hybrid terminal interaction", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("desktop icons trigger terminal commands cleanly", async ({ page }) => {
    const guards = attachRuntimeGuards(page);
    await page.goto("/");
    const icons = page.getByTestId("desktop-icons");

    // projects/ icon -> ls projects/
    await icons.getByRole("button", { name: "projects/" }).click();
    const active = page.getByTestId("active-output");
    await expect(active).toContainText("ls projects/");
    await expect(active).toContainText("MarketStream");
    await expect(active).toContainText("19.97ms p50");

    // Network icon -> contact details
    await icons.getByRole("button", { name: "Network" }).click();
    await expect(active).toContainText("cat contact.txt");
    await expect(active).toContainText("cemalgurselkar@gmail.com");
    await expect(active).toContainText("LinkedIn");

    // Trash icon -> clear
    await icons.getByRole("button", { name: "Trash" }).click();
    await expect(page.getByTestId("active-output")).toHaveCount(0);

    // Home icon -> resets terminal cleanly
    await icons.getByRole("button", { name: "projects/" }).click();
    await expect(page.getByTestId("active-output")).toBeVisible();
    await icons.getByRole("button", { name: "Home" }).click();
    await expect(page.getByTestId("active-output")).toHaveCount(0);

    guards.assertClean();
  });

  test("clicking directory items replaces active output without unpinning startup blocks", async ({
    page,
  }) => {
    await page.goto("/");
    const lsBlock = page.getByTestId("startup-ls");

    await lsBlock.getByRole("button", { name: /projects\// }).click();
    const active = page.getByTestId("active-output");
    expect(await active.locator("a[href^='https://github.com/']").count()).toBe(
      6,
    );

    await lsBlock.getByRole("button", { name: /experience\// }).click();
    await expect(active).toContainText("Technology House");
    await expect(active).toContainText("FlyRank AI");
    await expect(active).not.toContainText("Qwen2.5-Coder-PEFT");

    await lsBlock.getByRole("button", { name: /articles\// }).click();
    await expect(active).toContainText(
      "Neural Computers (From Von Neumann Architectures to Unified Latent States)",
    );
    await expect(active).toContainText("What are Energy-Based Models (EBMs)?");

    await lsBlock.getByRole("button", { name: /contact\.txt/ }).click();
    await expect(active).toContainText("cat contact.txt");
    await expect(active).toContainText("cemalgurselkar@gmail.com");
    await expect(active).toContainText("GitHub");
  });

  test("keyboard commands, Tab autocomplete, history, XSS safety, and clear work", async ({
    page,
  }) => {
    await page.goto("/");
    const input = page.getByRole("textbox", { name: "Terminal command input" });

    await input.fill("ls p");
    await input.press("Tab");
    await expect(input).toHaveValue("ls projects/");
    await input.press("Enter");
    await expect(page.getByTestId("active-output")).toContainText("astraRag");

    await input.fill("<b id=xss-probe>hack</b>");
    await input.press("Enter");
    await expect(page.locator("#xss-probe")).toHaveCount(0);
    await expect(page.getByTestId("active-output")).toContainText(
      "komut bulunamadı",
    );

    await input.press("ArrowUp");
    await expect(input).toHaveValue("<b id=xss-probe>hack</b>");
    await input.press("ArrowUp");
    await expect(input).toHaveValue("ls projects/");

    await input.fill("clear");
    await input.press("Enter");
    await expect(page.getByTestId("active-output")).toHaveCount(0);
  });
});

test.describe("bilingual TR / EN switcher", () => {
  test("switches language via top panel and CLI command, and persists across reload", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
    await expect(page.getByTestId("terminal-statusbar")).toContainText(
      "[ Tıklanabilir Linkler Aktif ]",
    );

    await page.getByRole("button", { name: "en", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByTestId("terminal-statusbar")).toContainText(
      "[ Clickable Links Active ]",
    );

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    const input = page.getByRole("textbox", { name: "Terminal command input" });
    await input.fill("lang tr");
    await input.press("Enter");
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  });
});

test.describe("centered desktop layout, clean typography & responsive mobile", () => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1280, height: 720 },
  ]) {
    test(`renders full-screen desktop with centered <=1050px terminal and non-overlapping icons @ ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");

      expect(await page.evaluate(overflowX)).toBeLessThanOrEqual(0);
      expect(await page.evaluate(overflowY)).toBeLessThanOrEqual(0);

      const termBox = (await page
        .getByTestId("terminal-window")
        .boundingBox())!;
      const iconsBox = (await page.getByTestId("desktop-icons").boundingBox())!;

      // Centered horizontally & <= 1050px max-width
      expect(termBox.width).toBeLessThanOrEqual(1050.5);
      const centerDelta = Math.abs(
        termBox.x + termBox.width / 2 - viewport.width / 2,
      );
      expect(centerDelta).toBeLessThanOrEqual(2);

      // Left desktop icons never collide with the terminal window
      expect(iconsBox.x + iconsBox.width).toBeLessThan(termBox.x);

      // Zero external raster images; SVG network backdrop & Lucide icons present
      await expect(page.locator("img")).toHaveCount(0);
      await expect(
        page.getByTestId("network-background").locator("svg"),
      ).toBeVisible();
      expect(
        await page.getByTestId("desktop-icons").locator("svg.lucide").count(),
      ).toBe(6);

      // Glass terminal styling (backdrop-filter blur, translucent dark bg) & JetBrains Mono
      const termStyle = await page
        .getByTestId("terminal-window")
        .evaluate((el) => {
          const s = getComputedStyle(el);
          return {
            backdropFilter: s.backdropFilter,
            borderRadius: parseFloat(s.borderRadius),
          };
        });
      expect(termStyle.backdropFilter).toMatch(/blur/);
      expect(termStyle.borderRadius).toBeGreaterThanOrEqual(10);

      const mainStyle = await page.locator("main#main").evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          fontFamily: s.fontFamily,
          fontSize: parseFloat(s.fontSize),
          textShadow: s.textShadow,
        };
      });
      expect(mainStyle.fontFamily).toMatch(/JetBrains Mono/);
      expect(mainStyle.fontFamily).not.toMatch(/Press Start 2P/);
      expect(mainStyle.fontSize).toBeGreaterThanOrEqual(14);
      expect(mainStyle.textShadow).toBe("none");

      // Opening projects keeps outer desktop locked to 100vw x 100vh
      await page
        .getByTestId("desktop-icons")
        .getByRole("button", { name: "projects/" })
        .click();
      await expect(page.getByTestId("active-output")).toBeVisible();
      expect(await page.evaluate(overflowX)).toBeLessThanOrEqual(0);
      expect(await page.evaluate(overflowY)).toBeLessThanOrEqual(0);
    });
  }

  for (const viewport of [
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 640 },
  ]) {
    test(`has zero horizontal overflow on mobile/tablet @ ${viewport.width}px`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");
      expect(await page.evaluate(overflowX)).toBeLessThanOrEqual(0);

      await page
        .getByTestId("desktop-icons")
        .getByRole("button", { name: "projects/" })
        .click();
      await expect(page.getByTestId("active-output")).toBeVisible();
      expect(await page.evaluate(overflowX)).toBeLessThanOrEqual(0);
    });
  }
});
