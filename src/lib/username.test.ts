import { describe, expect, it } from "vitest";
import { displayName, normalizeUsername, usernameError, usernameToEmail } from "./username";

describe("nombres de usuario", () => {
  it("normaliza a minúsculas y sin espacios alrededor", () => {
    expect(normalizeUsername("  Rafa_Lopez ")).toBe("rafa_lopez");
  });

  it("acepta nombres válidos", () => {
    for (const ok of ["rafa", "rafa.lopez", "r_99", "ana-maria", "abc"]) expect(usernameError(ok)).toBeNull();
  });

  it("rechaza nombres inválidos", () => {
    expect(usernameError("ab")).toMatch(/al menos 3/);
    expect(usernameError("a".repeat(25))).toMatch(/máximo 24/);
    expect(usernameError("rafa lopez")).toMatch(/no válido/);
    expect(usernameError(".rafa")).toMatch(/no válido/);
    expect(usernameError("rafa.")).toMatch(/no válido/);
    expect(usernameError("ra..fa")).toMatch(/seguidos/);
    expect(usernameError("rafa@x")).toMatch(/no válido/);
    expect(usernameError("josé")).toMatch(/no válido/);
  });

  it("traduce a correo interno", () => {
    expect(usernameToEmail("Rafa")).toBe("rafa@usuarios.fittrack.app");
  });

  it("muestra el nombre guardado o el del correo", () => {
    expect(displayName({ email: "rafa@usuarios.fittrack.app", user_metadata: { username: "rafa" } })).toBe("rafa");
    expect(displayName({ email: "ana@usuarios.fittrack.app", user_metadata: {} })).toBe("ana");
    expect(displayName(null)).toBe("");
  });
});
