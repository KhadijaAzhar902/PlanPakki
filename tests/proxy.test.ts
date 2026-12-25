import { NextRequest } from "next/server";
import { expect, test } from "vitest";
import { contentPolicy, proxy } from "@/proxy";

test("every page gets a new nonce", () => {
  const policy = () =>
    proxy(new NextRequest("http://localhost/")).headers.get("Content-Security-Policy");
  expect(policy()).toMatch(/script-src 'self' 'nonce-[\w+/=]{40,}' 'strict-dynamic';/);
  expect(policy()).not.toBe(policy());
});

test("eval is only allowed during development", () => {
  expect(contentPolicy("x", false)).not.toContain("unsafe-eval");
  expect(contentPolicy("x", true)).toContain("unsafe-eval");
});
