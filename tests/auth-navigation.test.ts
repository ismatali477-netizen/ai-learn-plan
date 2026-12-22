import { describe, expect, it } from "vitest";
import { getPostLoginPath } from "../src/lib/auth-session";

describe("post-login destination", () => {
  it("opens the dashboard by default", () => {
    expect(getPostLoginPath()).toBe("/dashboard");
  });
  it("preserves the page a student intended to open", () => {
    expect(getPostLoginPath("/planner?view=week#today")).toBe("/planner?view=week#today");
  });
  it("never navigates to an external destination", () => {
    for (const path of ["//example.com", "/\\example.com", "https://example.com", "/\n/example.com"]) {
      expect(getPostLoginPath(path)).toBe("/dashboard");
    }
  });
  it("never sends a successful sign-in back to the login page", () => {
    for (const path of ["/auth", "/auth?redirect=/auth", "/auth/callback", "/a/../auth"]) {
      expect(getPostLoginPath(path)).toBe("/dashboard");
    }
  });
});