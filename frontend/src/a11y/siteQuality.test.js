import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "frontend", "src", "index.css"), "utf8");
const html = readFileSync(join(process.cwd(), "frontend", "index.html"), "utf8");

function colorToken(name) {
  const match = css.match(new RegExp(`--color-${name}:\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)\\s*;`));
  if (!match) throw new Error(`Missing CSS color token: ${name}`);
  return match.slice(1).map(Number);
}

function luminance([red, green, blue]) {
  const linear = [red, green, blue].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe("site accessibility and metadata", () => {
  it("meets WCAG AA contrast for the primary semantic text and status tokens", () => {
    const pairs = [
      ["text", ["page", "section", "surface"]],
      ["muted", ["page", "section", "surface"]],
      ["highlight", ["page", "section", "surface"]],
      ["gold-text", ["gold", "gold-hover"]],
      ["success", ["page", "surface"]],
      ["error", ["page", "surface"]],
    ];

    for (const [foregroundName, backgrounds] of pairs) {
      for (const backgroundName of backgrounds) {
        expect(
          contrast(colorToken(foregroundName), colorToken(backgroundName)),
          `${foregroundName} on ${backgroundName}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("declares the storefront title, description, and responsive viewport", () => {
    expect(html).toMatch(/<title>Gen AI Tech Solutions/);
    expect(html).toMatch(/name="description"/);
    expect(html).toMatch(/name="viewport" content="width=device-width, initial-scale=1\.0"/);
  });

  it("defines visible keyboard focus and reduced-motion styles", () => {
    expect(css).toMatch(/:focus-visible/);
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  });
});
