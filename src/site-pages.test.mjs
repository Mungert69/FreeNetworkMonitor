import { test, expect } from "vitest";
import { canonicalPublicPath, canonicalPublicUrl } from "./site-pages.mjs";

test("generated public pages share directory URLs while preserving fragments and queries", () => {
  expect(canonicalPublicPath("/docs/quantum#checks")).toBe("/docs/quantum/#checks");
  expect(canonicalPublicPath("/download?platform=linux")).toBe("/download/?platform=linux");
  expect(canonicalPublicPath("/Download")).toBe("/download/");
  expect(canonicalPublicPath("/Docs/Quantum#checks")).toBe("/docs/quantum/#checks");
  expect(canonicalPublicPath("/docs/quantum/")).toBe("/docs/quantum/");
  expect(canonicalPublicPath("/ai-network-monitoring")).toBe("/ai-network-monitoring/");
  expect(canonicalPublicPath("/AI-Network-Monitoring?utm=1")).toBe("/ai-network-monitoring/?utm=1");
  for (const path of [
    "/ai-network-monitoring-tools",
    "/ai-server-monitoring",
    "/ai-infrastructure-monitoring",
  ]) {
    expect(canonicalPublicPath(path)).toBe(`${path}/`);
  }
  expect(canonicalPublicPath("/ai-network-monitoring-extra")).toBe("/ai-network-monitoring-extra");
  expect(canonicalPublicUrl("https://readyforquantum.com/subscription")).toBe("https://readyforquantum.com/subscription/");
  for (const path of ["/", "/dashboard", "/start-login-proxy", "/privacypolicy.html", "/docs/quantum/file", "/download-agent"]) {
    expect(canonicalPublicPath(path)).toBe(path);
  }
});

test("library guides use canonical trailing-slash paths at any depth", () => {
  expect(canonicalPublicPath("/library")).toBe("/library/");
  expect(canonicalPublicPath("/Library/Quantum-Secure/Nginx")).toBe("/library/quantum-secure/nginx/");
  expect(canonicalPublicPath("/library/quantum-secure/nginx?utm=1")).toBe("/library/quantum-secure/nginx/?utm=1");
  expect(canonicalPublicPath("/library/security-operations/metasploit-sessions")).toBe("/library/security-operations/metasploit-sessions/");
  expect(canonicalPublicPath("/libraryx")).toBe("/libraryx");
});
