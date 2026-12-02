import { describe, expect, it } from "vitest";
import { homeForRole, isAllowed } from "@/lib/roles";

describe("access rules (US-02, US-03, НФТ-06)", () => {
  it("closes admin to everyone but admin", () => {
    expect(isAllowed(null, "/admin")).toBe(false);
    expect(isAllowed("employee", "/admin/courses")).toBe(false);
    expect(isAllowed("mentor", "/api/admin/users")).toBe(false);
    expect(isAllowed("admin", "/admin")).toBe(true);
  });
  it("closes uploads API", () => {
    expect(isAllowed("employee", "/api/upload")).toBe(false);
    expect(isAllowed("employee", "/api/uploads")).toBe(false);
  });
  it("mentor panel is for mentor and admin", () => {
    expect(isAllowed("employee", "/mentor")).toBe(false);
    expect(isAllowed("mentor", "/api/mentor/mentees")).toBe(true);
  });
  it("public pages stay public", () => {
    expect(isAllowed(null, "/courses")).toBe(true);
    expect(isAllowed(null, "/api/courses")).toBe(true);
  });
  it("routes each role home", () => {
    expect(homeForRole("employee")).toBe("/dashboard");
    expect(homeForRole("mentor")).toBe("/mentor");
  });
});
