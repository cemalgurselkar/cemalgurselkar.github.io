import { expect, test } from "@playwright/test";
import {
  autocompleteCommand,
  CommandHistory,
  resolveCommand,
} from "../src/terminal/engine";

test.describe("terminal command engine (unit)", () => {
  test("resolves canonical shell commands and shorthand aliases", () => {
    expect(resolveCommand("ls projects/", "tr")).toEqual({
      kind: "view",
      commandEcho: "ls projects/",
      view: "projects",
    });
    expect(resolveCommand("projects", "en")).toEqual({
      kind: "view",
      commandEcho: "projects",
      view: "projects",
    });
    expect(resolveCommand("cat experience/recent", "tr")).toEqual({
      kind: "view",
      commandEcho: "cat experience/recent",
      view: "experience",
    });
    expect(resolveCommand("ls articles/", "tr")).toEqual({
      kind: "view",
      commandEcho: "ls articles/",
      view: "articles",
    });
    expect(resolveCommand("cat skills.txt", "en")).toEqual({
      kind: "view",
      commandEcho: "cat skills.txt",
      view: "skills",
    });
    expect(resolveCommand("cat personal.txt", "tr")).toEqual({
      kind: "view",
      commandEcho: "cat personal.txt",
      view: "personal",
    });
    expect(resolveCommand("cat network", "tr")).toEqual({
      kind: "view",
      commandEcho: "cat network",
      view: "network",
    });
    expect(resolveCommand("contact", "en")).toEqual({
      kind: "view",
      commandEcho: "contact",
      view: "network",
    });
    expect(resolveCommand("open resume.pdf", "en")).toEqual({
      kind: "view",
      commandEcho: "open resume.pdf",
      view: "resume",
    });
    expect(resolveCommand("  HELP  ", "tr")).toEqual({
      kind: "view",
      commandEcho: "HELP",
      view: "help",
    });
    expect(resolveCommand("clear", "tr")).toEqual({ kind: "clear" });
    expect(resolveCommand("ls -la", "tr")).toEqual({ kind: "clear" });
    expect(resolveCommand("   ", "tr")).toEqual({ kind: "noop" });
  });

  test("switches and toggles language cleanly", () => {
    expect(resolveCommand("lang en", "tr")).toEqual({
      kind: "lang",
      commandEcho: "lang en",
      locale: "en",
    });
    expect(resolveCommand("lang tr", "en")).toEqual({
      kind: "lang",
      commandEcho: "lang tr",
      locale: "tr",
    });
    expect(resolveCommand("lang", "tr")).toEqual({
      kind: "lang",
      commandEcho: "lang",
      locale: "en",
    });
  });

  test("returns safe error for unknown commands or paths", () => {
    expect(resolveCommand("rm -rf /", "en")).toEqual({
      kind: "error",
      commandEcho: "rm -rf /",
      unknown: "rm",
    });
    expect(resolveCommand("cat /etc/passwd", "tr")).toEqual({
      kind: "error",
      commandEcho: "cat /etc/passwd",
      unknown: "cat /etc/passwd",
    });
  });

  test("autocompletes partial commands", () => {
    expect(autocompleteCommand("ls p")).toBe("ls projects/");
    expect(autocompleteCommand("ls a")).toBe("ls articles/");
    expect(autocompleteCommand("cat s")).toBe("cat skills.txt");
    expect(autocompleteCommand("cat n")).toBe("cat network");
    expect(autocompleteCommand("cat e")).toBe("cat experience/");
    expect(autocompleteCommand("open")).toBe("open resume.pdf");
    expect(autocompleteCommand("nonexistent")).toBeNull();
  });

  test("navigates command history with draft preservation", () => {
    const history = new CommandHistory();
    history.push("ls projects/");
    history.push("cat skills.txt");

    expect(history.previous("cat p")).toBe("cat skills.txt");
    expect(history.previous("")).toBe("ls projects/");
    expect(history.previous("")).toBe("ls projects/");
    expect(history.next()).toBe("cat skills.txt");
    expect(history.next()).toBe("cat p");
  });
});
