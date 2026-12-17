import { test, expect } from "vitest";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  escapeRegex,
  renderGoneRules,
  validateGonePaths,
  generateApacheRoutes,
} from "./generate-apache-routes.mjs";

test("renders 410 Gone rules and escapes regex characters", () => {
  expect(escapeRegex("posts/old.post")).toBe("posts/old\\.post");
  const rules = renderGoneRules(["docs/nmap", "posts/old.post"]);
  expect(rules).toContain("RewriteRule ^docs/nmap/?$ - [G,L,NC]");
  expect(rules).toContain("RewriteRule ^posts/old\\.post/?$ - [G,L,NC]");
  expect(rules).not.toContain("R=301");
});

test("rejects invalid gone paths", () => {
  expect(() => validateGonePaths("docs/nmap")).toThrow(/paths array/);
  expect(() => validateGonePaths([""])).toThrow(/empty/);
  expect(() => validateGonePaths(["docs/nmap", "docs/nmap"])).toThrow(/duplicate/);
  expect(() => validateGonePaths(["docs/nmap?x=1"])).toThrow(/whitespace/);
  expect(() => validateGonePaths(["../secret"])).toThrow(/traverse/);
});

test("generates .htaccess with gone rules and refuses live-route conflicts", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "nm-apache-"));
  try {
    await mkdir(path.join(root, "config"));
    await mkdir(path.join(root, "dist"));
    await writeFile(
      path.join(root, "htaccess"),
      "# GENERATED_GONE\n# GENERATED_PUBLIC_ALIASES\nRewriteRule ^ - [R=404,L]\n",
    );
    await writeFile(
      path.join(root, "config/gone-paths.json"),
      JSON.stringify({ paths: ["docs/nmap", "posts/old.post"] }),
    );

    const result = await generateApacheRoutes({ root });
    const output = await readFile(path.join(root, "dist/.htaccess"), "utf8");
    expect(output).toContain("RewriteRule ^docs/nmap/?$ - [G,L,NC]");
    expect(output).toContain("RewriteRule ^posts/old\\.post/?$ - [G,L,NC]");
    expect(output).not.toContain("# GENERATED_GONE");
    expect(output).toContain("RewriteRule ^docs/linux(?:/index\\.html|/)?$ /docs/linux/ [R=301,L,NC]");
    expect(result.gonePaths).toEqual(["docs/nmap", "posts/old.post"]);

    await writeFile(
      path.join(root, "config/gone-paths.json"),
      JSON.stringify({ paths: ["docs/linux"] }),
    );
    await expect(generateApacheRoutes({ root })).rejects.toThrow(/conflicts with a live public route/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
