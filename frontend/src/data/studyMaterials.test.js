import { describe, expect, it } from "vitest";
import { studyMaterials } from "./studyMaterials.js";

describe("study materials", () => {
  it("sets Python Programming to ₹1, other paid materials to ₹499, and makes the roadmap free", () => {
    expect(studyMaterials).toHaveLength(6);
    expect(studyMaterials.slice(0, 5).map(({ id, price, originalPrice }) => ({
      id,
      price,
      originalPrice,
    }))).toEqual([
      { id: "rag-agentic-ai", price: 499, originalPrice: null },
      { id: "python-programming", price: 1, originalPrice: null },
      { id: "machine-learning", price: 499, originalPrice: null },
      { id: "langchain-langgraph", price: 499, originalPrice: null },
      { id: "genai-interview-guide", price: 499, originalPrice: null },
    ]);
    expect(studyMaterials[5]).toMatchObject({
      id: "full-stack-ai-engineering-roadmap",
      title: "Full Stack AI Engineering Roadmap",
      price: 0,
      rating: null,
    });
  });
});
