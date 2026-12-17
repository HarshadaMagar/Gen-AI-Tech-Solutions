import { describe, expect, it } from "vitest";
import { studyMaterials } from "./studyMaterials.js";

describe("study materials", () => {
  it("sets all paid materials to ₹499 and makes the roadmap free", () => {
    expect(studyMaterials).toHaveLength(6);
    expect(studyMaterials.slice(0, 5).map(({ price, originalPrice }) => ({
      price,
      originalPrice,
    }))).toEqual(Array.from({ length: 5 }, () => ({
      price: 499,
      originalPrice: null,
    })));
    expect(studyMaterials[5]).toMatchObject({
      id: "full-stack-ai-engineering-roadmap",
      title: "Full Stack AI Engineering Roadmap",
      price: 0,
      rating: null,
    });
  });
});
