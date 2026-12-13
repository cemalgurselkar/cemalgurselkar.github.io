import { expect, test, type Page } from "@playwright/test";

/**
 * End-to-end site verification against the real production build (`dist/`).
 * Unlike the fixture-backed tests in `content.spec.ts`, this suite verifies the
 * actual shipped website: rendered copy, project details, fixed Medium article
 * titles, interactive terminal engineering commands, internal link integrity,
 * asset loading, motion accessibility, and zero runtime/console errors.
 */

const CORE_ROUTES = [
  "/",
  "/projects",
  "/blog",
  "/about",
  "/projects/astrarag",
  "/projects/marketstream",
  "/projects/vectorch",
  "/projects/clearpath",
  "/projects/financial-agent",
  "/projects/fish-detection",
  "/projects/qwen-lora",
] as const;

const overflowX = () =>
  document.documentElement.scrollWidth - document.documentElement.clientWidth;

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
      expect(failedAssets, "failed local asset responses").toEqual([]);
    },
  };
}

test.describe("production site health & link integrity", () => {
  for (const route of CORE_ROUTES) {
    test(`${route} loads cleanly with metadata, valid images, and zero console errors`, async ({
      page,
    }) => {
      const guards = attachRuntimeGuards(page);
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status(), route).toBe(200);

      // Every page has a title, description, single h1, and main landmark.
      expect((await page.title()).trim().length).toBeGreaterThan(0);
      const description = await page
        .locator('meta[name="description"]')
        .getAttribute("content");
      expect(description?.trim().length).toBeGreaterThan(10);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main#main")).toBeVisible();

      // Every rendered <img> completes with non-zero dimensions.
      const brokenImages = await page.evaluate(() =>
        Array.from(document.querySelectorAll("img"))
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.currentSrc || img.src),
      );
      expect(brokenImages, `broken images on ${route}`).toEqual([]);

      guards.assertClean();
    });
  }

  test("every internal link on the home page resolves with HTTP 200", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const hrefs = await page.evaluate(() =>
      Array.from(
        new Set(
          Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href]"))
            .map((a) => a.getAttribute("href")!)
            .filter(
              (href) =>
                href.startsWith("/") &&
                !href.startsWith("//") &&
                !href.startsWith("/#"),
            ),
        ),
      ),
    );
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      const res = await request.get(href);
      expect(res.status(), `internal link ${href}`).toBe(200);
    }
  });
});

test.describe("hero, about & copywriting audit", () => {
  test("home hero and about copy match engineering refactoring requirements", async ({
    page,
  }) => {
    await page.goto("/");

    // 1. Hero title & role
    await expect(page.locator("#hero-title")).toHaveText(
      /Hi! I'm Cemal Gürsel Kar/,
    );
    await expect(page.locator(".hero-role")).toHaveText(
      "Junior Software Engineer — AI & Data Systems",
    );
    await expect(page.locator("body")).not.toContainText(
      "Ai/Data-driven system",
    );

    // 2. Redundant Currently exploring line removed
    const aboutSection = page.locator("#about");
    await expect(aboutSection).not.toContainText("Currently exploring");

    // 3. Direct, concrete About copy without LLM clichés
    await expect(aboutSection).not.toContainText(
      "opened up, measured, and questioned",
    );
    await expect(aboutSection).not.toContainText(
      "keep language grounded in state",
    );
    await expect(aboutSection).toContainText(/RAG/i);
    await expect(aboutSection).toContainText(/backpressure/i);
    await expect(aboutSection).toContainText(/stateful/i);
  });

  test("/about page uses updated role and direct engineering intro", async ({
    page,
  }) => {
    await page.goto("/about");
    await expect(page.locator("header .meta")).toContainText(
      "Junior Software Engineer — AI & Data Systems",
    );
    await expect(page.locator("main")).not.toContainText(
      "Ai/Data-driven system",
    );
    await expect(page.locator("main")).not.toContainText(
      "keep language grounded in state",
    );
    await expect(page.locator(".intro")).toContainText(/deterministic/i);
    await expect(page.locator(".intro")).toContainText(/backpressure/i);
  });
});

test.describe("selected projects & detail pages", () => {
  test("home selected projects show concrete AstraRAG and MarketStream details", async ({
    page,
  }) => {
    await page.goto("/");
    const projectsSection = page.locator("section", {
      has: page.locator("#projects-title"),
    });

    const astraCard = projectsSection.locator(".card", { hasText: "AstraRAG" });
    await expect(astraCard).toBeVisible();
    await expect(astraCard).toContainText("Qdrant");
    await expect(astraCard).toContainText("llama.cpp");
    await expect(astraCard).toContainText("BM25");
    await expect(astraCard).toContainText("failure-mode thresholds");

    const marketCard = projectsSection.locator(".card", {
      hasText: "MarketStream",
    });
    await expect(marketCard).toBeVisible();
    await expect(marketCard).toContainText("Kafka");
    await expect(marketCard).toContainText("PySpark");
    await expect(marketCard).toContainText("DuckDB");
    await expect(marketCard).toContainText("backpressure");
    await expect(marketCard).not.toContainText(
      "profiling and backpressure evidence",
    );
  });

  test("project detail pages render audited metrics and architecture details", async ({
    page,
  }) => {
    await page.goto("/projects/astrarag");
    await expect(page.locator("h1")).toHaveText("AstraRAG");
    await expect(page.locator(".prose")).toContainText("0.775");
    await expect(page.locator(".prose")).toContainText("0.625");
    await expect(page.locator(".prose")).toContainText("llama.cpp");

    await page.goto("/projects/marketstream");
    await expect(page.locator("h1")).toHaveText("MarketStream");
    await expect(page.locator(".prose")).toContainText("11,569 events/s");
    await expect(page.locator(".prose")).toContainText("DuckDB");
    await expect(page.locator(".prose")).toContainText("partitioned Kafka");
  });
});

test.describe("articles grammar & typography fixes", () => {
  for (const route of ["/", "/blog"] as const) {
    test(`${route} renders corrected Medium article titles without legacy typos`, async ({
      page,
    }) => {
      await page.goto(route);
      const list = page.locator(".articles");
      await expect(list).toBeVisible();

      await expect(list).toContainText(
        "Neural Computers (From Von Neumann Architectures to Unified Latent States)",
      );
      await expect(list).toContainText("What are Energy-Based Models (EBMs)?");

      await expect(list).not.toContainText("Neural Computers(From");
      await expect(list).not.toContainText("What is the EBMs");

      const hrefs = await list
        .locator("a.title")
        .evaluateAll((els) => els.map((el) => el.getAttribute("href")!));
      expect(hrefs.length).toBeGreaterThanOrEqual(2);
      for (const href of hrefs) {
        const url = new URL(href);
        expect(url.protocol).toBe("https:");
        expect(url.hostname).toMatch(/(^|\.)medium\.com$/);
        expect(url.search).toBe("");
      }
    });
  }
});

test.describe("interactive terminal engineering integration", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("visitor@observatory terminal inspects projects, bench, stack, architecture, articles, and universe", async ({
    page,
  }) => {
    const guards = attachRuntimeGuards(page);
    await page.goto("/");

    await page.getByRole("button", { name: "Open terminal" }).click();
    const dialog = page.getByRole("dialog", { name: /visitor@observatory/ });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Welcome to my digital observatory.");

    const input = dialog.getByRole("textbox");
    const run = async (cmd: string) => {
      await input.fill(cmd);
      await input.press("Enter");
    };

    await run("help");
    await expect(dialog).toContainText("Engineering & systems:");
    for (const cmd of ["projects", "bench", "stack", "architecture"]) {
      await expect(dialog).toContainText(cmd);
    }

    await run("projects");
    await expect(
      dialog.locator(".output a[href='/projects/astrarag']").first(),
    ).toBeVisible();
    await expect(
      dialog.locator(".output a[href='/projects/marketstream']").first(),
    ).toBeVisible();

    await run("bench astrarag");
    await expect(dialog).toContainText("0.775");

    await run("bench marketstream");
    await expect(dialog).toContainText("11,569 events/s");

    await run("architecture marketstream");
    await expect(dialog).toContainText("Kafka");
    await expect(dialog).toContainText("DuckDB");

    await run("stack");
    await expect(dialog).toContainText("Engineering stack:");
    await expect(dialog).toContainText("PyTorch");
    await expect(dialog).toContainText("ROS 2");

    await run("articles");
    await expect(dialog).toContainText("What are Energy-Based Models (EBMs)?");

    await run("universe");
    await expect(dialog.locator("canvas.term-universe")).toBeVisible();

    await run("clear");
    await expect(dialog.locator(".output .term-row")).toHaveCount(0);

    await run("exit");
    await expect(dialog).toBeHidden();

    guards.assertClean();
  });
});

test.describe("responsive layout & accessibility controls", () => {
  for (const width of [1440, 390, 320]) {
    test(`no horizontal overflow at ${width}px across primary pages`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ["/", "/projects", "/blog", "/about"]) {
        await page.goto(route);
        expect(
          await page.evaluate(overflowX),
          `${route} overflow @ ${width}px`,
        ).toBeLessThanOrEqual(0);
      }
    });
  }

  test("Reduce motion toggle remains functional on the production build", async ({
    page,
  }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Reduce motion" });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  });
});
