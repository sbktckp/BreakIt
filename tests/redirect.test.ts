import { describe, expect, it } from "vitest";
import { safePath } from "@/lib/redirect";

describe("safePath", () => {
  it("keeps same-site paths", () => {
    expect(safePath("/app")).toBe("/app");
    expect(safePath("/app?tab=2")).toBe("/app?tab=2");
  });

  it("rejects anything that could leave the site", () => {
    for (const bad of [null, "", "https://evil.example", "//evil.example", "/\\evil.example", "app"]) {
      expect(safePath(bad), String(bad)).toBe("/app");
    }
  });
});
