import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";

const { apiMock, downloadMock, materials } = vi.hoisted(() => {
  const materials = [
    { id: "rag-agentic-ai", title: "RAG to Agentic AI Engineering", subtitle: "141 Topics", price: 499, originalPrice: null, rating: 4.9, students: "320+ students", badge: "PDF Notes" },
    { id: "python-programming", title: "Python Programming", subtitle: "Beginner to Advanced", price: 499, originalPrice: null, rating: 4.8, students: "280+ students", badge: "PDF Notes" },
    { id: "machine-learning", title: "Machine Learning", subtitle: "Concepts, Algorithms & Projects", price: 499, originalPrice: null, rating: 4.8, students: "210+ students", badge: "PDF Notes" },
    { id: "langchain-langgraph", title: "LangChain and LangGraph", subtitle: "Build AI Agents", price: 499, originalPrice: null, rating: 4.7, students: "180+ students", badge: "PDF Notes" },
    { id: "genai-interview-guide", title: "GenAI and LLM Interview Guide", subtitle: "100+ Q&A", price: 499, originalPrice: null, rating: 4.8, students: "250+ students", badge: "PDF Notes" },
    { id: "full-stack-ai-engineering-roadmap", title: "Full Stack AI Engineering Roadmap", subtitle: "A project-led path from foundations to deployed AI systems", price: 0, originalPrice: null, rating: null, students: null, badge: "PDF Notes" },
  ].map((material) => ({ ...material, hasPdf: material.price !== null }));
  return {
    materials,
    downloadMock: vi.fn(),
    apiMock: {
      materials: vi.fn(),
      me: vi.fn(),
      cart: vi.fn(),
      orders: vi.fn(),
      addCartItem: vi.fn(),
      register: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
    },
  };
});

vi.mock("./api/client.js", () => ({
  api: apiMock,
  downloadMaterial: downloadMock,
}));

describe("homepage", () => {
  beforeEach(() => {
    apiMock.materials.mockImplementation(async (search = "") => ({
      items: materials.filter((material) =>
        material.title.toLowerCase().includes(search.toLowerCase()),
      ),
    }));
    apiMock.me.mockResolvedValue({ user: null });
    apiMock.login.mockReset();
    apiMock.register.mockReset();
    apiMock.logout.mockResolvedValue({});
    downloadMock.mockReset().mockResolvedValue(undefined);
    apiMock.cart.mockResolvedValue({ items: [], total: 0 });
    apiMock.orders.mockResolvedValue({ items: [] });
    apiMock.addCartItem.mockReset();
    apiMock.addCartItem.mockResolvedValue({
      items: [
        {
          material: materials.find((material) => material.id === "python-programming"),
          quantity: 1,
          lineTotal: 499,
        },
      ],
      total: 499,
    });
  });

  it("composes navigation, hero, study materials, benefits, and footer", () => {
    render(<App />);

    expect(screen.getByRole("navigation")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Learn. Build. Get Hired." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Explore Study Materials/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("Trusted by Learners")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("filters server materials and updates the cart badge for a signed-in learner", async () => {
    apiMock.me.mockResolvedValue({
      user: { id: 1, name: "Test Learner", email: "learner@example.com", role: "user" },
    });
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search study materials" }),
      { target: { value: "python" } },
    );

    expect(await screen.findByRole("article", { name: "Python Programming PDF book" })).toBeInTheDocument();
    expect(
      screen.queryByRole("article", { name: "RAG to Agentic AI Engineering PDF book" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Python Programming" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add Python Programming to cart" }));

    expect(await screen.findByRole("button", { name: "Cart, 1 items" })).toBeInTheDocument();
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Python Programming added to your cart.",
    );
  });

  it("opens account access and switches to the sign-up form", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Login / Sign Up" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Sign Up" }));

    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create account" })).toBeInTheDocument();
  });

  it("resumes a pending add-to-cart action exactly once after successful registration", async () => {
    const user = {
      id: 2,
      name: "Asha Learner",
      email: "asha@example.com",
      role: "user",
    };
    const cartWithPython = {
      items: [{
        material: materials.find((material) => material.id === "python-programming"),
        quantity: 1,
        lineTotal: 499,
      }],
      total: 499,
    };
    apiMock.register.mockResolvedValue({ user });
    apiMock.cart.mockResolvedValue(cartWithPython);
    apiMock.addCartItem.mockResolvedValue(cartWithPython);
    render(<App />);

    fireEvent.click(await screen.findByRole("button", { name: "Add Python Programming to cart" }));
    fireEvent.click(screen.getByRole("tab", { name: "Sign Up" }));
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Asha Learner" },
    });
    fireEvent.change(screen.getByLabelText("Mobile number"), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "asha@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password", { selector: "input" }), {
      target: { value: "secure-password" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "secure-password" },
    });
    fireEvent.click(screen.getByLabelText(/agree to the terms/i));
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(apiMock.register).toHaveBeenCalledWith({
        name: "Asha Learner",
        email: "asha@example.com",
        phoneNumber: "9876543210",
        password: "secure-password",
      });
      expect(apiMock.addCartItem).toHaveBeenCalledTimes(1);
      expect(apiMock.addCartItem).toHaveBeenCalledWith("python-programming");
    });
    expect(await screen.findByRole("button", { name: "Cart, 1 items" })).toBeInTheDocument();
  });

  it("keeps the pending action after a login error and does not add after cancellation", async () => {
    const user = {
      id: 3,
      name: "Test Learner",
      email: "learner@example.com",
      role: "user",
    };
    apiMock.login
      .mockRejectedValueOnce(new Error("Login failed."))
      .mockResolvedValueOnce({ user });
    render(<App />);

    fireEvent.click(await screen.findByRole("button", { name: "Add Python Programming to cart" }));
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "learner@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password", { selector: "input" }), {
      target: { value: "secure-password" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Login" }).closest("form"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Login failed.");
    expect(apiMock.addCartItem).not.toHaveBeenCalled();

    fireEvent.submit(screen.getByRole("button", { name: "Login" }).closest("form"));
    await waitFor(() => expect(apiMock.addCartItem).toHaveBeenCalledTimes(1));
    expect(apiMock.addCartItem).toHaveBeenCalledWith("python-programming");

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    fireEvent.click(await screen.findByRole("button", { name: "Add Python Programming to cart" }));
    fireEvent.click(screen.getByRole("button", { name: "Close login dialog" }));
    expect(apiMock.addCartItem).toHaveBeenCalledTimes(1);
  });

  it("resumes a free roadmap download after login without adding it to the cart", async () => {
    const user = {
      id: 4,
      name: "Test Learner",
      email: "learner@example.com",
      role: "user",
    };
    apiMock.login.mockResolvedValue({ user });
    apiMock.cart.mockResolvedValue({ items: [], total: 0 });
    apiMock.orders.mockResolvedValue({ items: [] });
    render(<App />);

    fireEvent.click(await screen.findByRole("button", {
      name: "Sign in to download free PDF for Full Stack AI Engineering Roadmap",
    }));
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "learner@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password", { selector: "input" }), {
      target: { value: "secure-password" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Login" }).closest("form"));

    await waitFor(() => {
      expect(downloadMock).toHaveBeenCalledTimes(1);
      expect(downloadMock).toHaveBeenCalledWith("full-stack-ai-engineering-roadmap");
    });
    expect(apiMock.addCartItem).not.toHaveBeenCalled();
  });

  it("opens the purchase cart dialog when clicking Purchase on Python Programming after sign-in", async () => {
    apiMock.me.mockResolvedValue({
      user: { id: 5, name: "Test Learner", email: "learner@example.com", role: "user" },
    });
    render(<App />);

    fireEvent.click(
      await screen.findByRole("button", { name: "Purchase Python Programming" }),
    );

    await waitFor(() => {
      expect(apiMock.addCartItem).toHaveBeenCalledWith("python-programming");
    });
    expect(
      await screen.findByRole("dialog", { name: "Your cart" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Checkout securely" }),
    ).toBeInTheDocument();
  });
});
