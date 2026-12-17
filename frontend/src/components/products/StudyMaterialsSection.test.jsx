import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { studyMaterials } from "../../data/studyMaterials.js";
import StudyMaterialsSection from "./StudyMaterialsSection.jsx";

describe("StudyMaterialsSection", () => {
  it("renders the catalog and adds the selected product through its callback", () => {
    const onAddToCart = vi.fn();
    render(
      <StudyMaterialsSection
        items={studyMaterials.map((product) => ({ ...product, hasPdf: true }))}
        onAddToCart={onAddToCart}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /Explore Study Materials/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Python Programming" }),
    ).toBeInTheDocument();
    const ragCard = screen.getByRole("article", {
      name: "RAG to Agentic AI Engineering PDF book",
    });
    expect(within(ragCard).getByText("₹499")).toBeInTheDocument();
    expect(within(ragCard).queryByText(/₹/, { selector: "del" })).not.toBeInTheDocument();
    expect(screen.getByText("320+ students")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Add RAG to Agentic AI Engineering to cart",
      }),
    );

    expect(onAddToCart).toHaveBeenCalledWith(
      expect.objectContaining({ id: "rag-agentic-ai" }),
    );
  });

  it("disables purchase when a priced material has no uploaded PDF", () => {
    const onAddToCart = vi.fn();
    const item = {
      id: "python-programming",
      title: "Python Programming",
      subtitle: "Beginner to Advanced",
      price: 499,
      originalPrice: null,
      rating: 4.8,
      students: "280+ students",
      badge: "PDF Notes",
      hasPdf: false,
    };
    render(
      <StudyMaterialsSection
        items={[item]}
        onAddToCart={onAddToCart}
      />,
    );

    const card = screen.getByRole("article", {
      name: "Python Programming PDF book",
    });
    expect(within(card).getByText("PDF coming soon")).toBeInTheDocument();
    expect(
      within(card).getByRole("button", {
        name: "PDF coming soon for Python Programming",
      }),
    ).toBeDisabled();
    expect(onAddToCart).not.toHaveBeenCalled();
  });

  it("offers the free roadmap as a login-gated download, not a cart item", () => {
    const onAddToCart = vi.fn();
    const product = {
      ...studyMaterials[5],
      hasPdf: true,
    };
    render(
      <StudyMaterialsSection
        items={[product]}
        onAddToCart={onAddToCart}
      />,
    );

    fireEvent.click(screen.getByRole("button", {
      name: "Sign in to download free PDF for Full Stack AI Engineering Roadmap",
    }));

    expect(onAddToCart).toHaveBeenCalledWith(
      expect.objectContaining({ id: "full-stack-ai-engineering-roadmap" }),
    );
    expect(screen.getByText("Free")).toBeInTheDocument();
  });

  it("downloads an uploaded free roadmap for a signed-in learner", () => {
    const onDownload = vi.fn();
    const product = {
      ...studyMaterials[5],
      hasPdf: true,
    };
    render(
      <StudyMaterialsSection
        isSignedIn
        items={[product]}
        onDownload={onDownload}
      />,
    );

    fireEvent.click(screen.getByRole("button", {
      name: "Download free PDF for Full Stack AI Engineering Roadmap",
    }));

    expect(onDownload).toHaveBeenCalledWith(
      expect.objectContaining({ id: "full-stack-ai-engineering-roadmap" }),
    );
  });

  it("keeps the free roadmap unavailable until its PDF is uploaded", () => {
    const onDownload = vi.fn();
    render(
      <StudyMaterialsSection
        isSignedIn
        items={[{ ...studyMaterials[5], hasPdf: false }]}
        onDownload={onDownload}
      />,
    );

    expect(screen.getByRole("button", {
      name: "PDF coming soon for Full Stack AI Engineering Roadmap",
    })).toBeDisabled();
    expect(onDownload).not.toHaveBeenCalled();
  });

  it("renders matching cover images for all six study material books", () => {
    render(<StudyMaterialsSection items={studyMaterials} />);

    const expectedCovers = [
      ["RAG to Agentic AI Engineering", "/images/covers/rag-agentic-ai.png"],
      ["Python Programming", "/images/covers/python-programming.png"],
      ["Machine Learning", "/images/covers/machine-learning.png"],
      ["LangChain and LangGraph", "/images/covers/langchain-langgraph.png"],
      ["GenAI and LLM Interview Guide", "/images/covers/genai-interview-guide.png"],
      [
        "Full Stack AI Engineering Roadmap",
        "/images/covers/full-stack-ai-engineering-roadmap.png",
      ],
    ];

    for (const [title, src] of expectedCovers) {
      expect(screen.getByRole("img", { name: `${title} cover` })).toHaveAttribute(
        "src",
        src,
      );
    }
  });

  it("renders a Purchase button for priced handbooks with an uploaded PDF and triggers onPurchase", () => {
    const onPurchase = vi.fn();
    render(
      <StudyMaterialsSection
        items={[{ ...studyMaterials[1], hasPdf: true }]}
        onPurchase={onPurchase}
      />,
    );

    const purchaseBtn = screen.getByRole("button", {
      name: "Purchase Python Programming",
    });
    expect(purchaseBtn).toHaveTextContent("Purchase");
    fireEvent.click(purchaseBtn);

    expect(onPurchase).toHaveBeenCalledWith(
      expect.objectContaining({ id: "python-programming" }),
    );
  });
});
