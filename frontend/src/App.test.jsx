import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";

const { apiMock, materials } = vi.hoisted(() => {
  const materials = [
    { id: "rag-agentic-ai", title: "RAG to Agentic AI Engineering", subtitle: "141 Topics", price: 499, originalPrice: null, rating: 4.9, students: "320+ students", badge: "PDF Notes" },
    { id: "python-programming", title: "Python Programming", subtitle: "Beginner to Advanced", price: 499, originalPrice: null, rating: 4.8, students: "280+ students", badge: "PDF Notes" },
    { id: "machine-learning", title: "Machine Learning", subtitle: "Concepts, Algorithms & Projects", price: 499, originalPrice: null, rating: 4.8, students: "210+ students", badge: "PDF Notes" },
    { id: "langchain-langgraph", title: "LangChain and LangGraph", subtitle: "Build AI Agents", price: 499, originalPrice: null, rating: 4.7, students: "180+ students", badge: "PDF Notes" },
    { id: "genai-interview-guide", title: "GenAI and LLM Interview Guide", subtitle: "100+ Q&A", price: 499, originalPrice: null, rating: 4.8, students: "250+ students", badge: "PDF Notes" },
    { id: "full-stack-ai-engineering-roadmap", title: "Full Stack AI Engineering Roadmap", subtitle: "A project-led path from foundations to deployed AI systems", price: 0, originalPrice: null, rating: null, students: null, badge: "PDF Notes" },
  ].map((material) => ({
    ...material,
    hasPdf: material.id !== "full-stack-ai-engineering-roadmap",
  }));
  return {
    materials,
    apiMock: {
      materials: vi.fn(),
      me: vi.fn(),
      cart: vi.fn(),
      orders: vi.fn(),
    },
  };
});

vi.mock("./api/client.js", () => ({
  api: apiMock,
  downloadMaterial: vi.fn(),
}));

describe("App", () => {
  beforeEach(() => {
    apiMock.materials.mockResolvedValue({ items: materials });
    apiMock.me.mockResolvedValue({ user: null });
  });

  it("renders the reference layout with six PDF materials", async () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Learn. Build. Get Hired." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Explore Study Materials/ }),
    ).toBeInTheDocument();
    expect(await screen.findAllByRole("article", { name: /PDF book/ })).toHaveLength(6);
    expect(
      screen.getByRole("article", { name: "Full Stack AI Engineering Roadmap PDF book" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "PDF coming soon for Full Stack AI Engineering Roadmap" })).toBeDisabled();
    expect(screen.queryByRole("heading", { name: "Popular videos" })).not.toBeInTheDocument();
  });
});
