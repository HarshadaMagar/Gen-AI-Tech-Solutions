import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "../../App.jsx";
import { courses } from "../../data/courses.js";
import CourseDetails from "./CourseDetails.jsx";
import CoursesSection from "./CoursesSection.jsx";

vi.mock("../../api/client.js", () => ({
  api: {
    materials: vi.fn().mockResolvedValue({ items: [] }),
    me: vi.fn().mockResolvedValue({ user: null }),
    cart: vi.fn().mockResolvedValue({ items: [], total: 0 }),
    orders: vi.fn().mockResolvedValue({ items: [] }),
    login: vi.fn().mockResolvedValue({
      user: { id: 1, name: "Test Learner", email: "learner@example.com", role: "user" },
    }),
    register: vi.fn(),
    logout: vi.fn().mockResolvedValue({}),
  },
  downloadMaterial: vi.fn(),
}));

describe("CoursesSection", () => {
  it("renders the heading, subtext, and all four sample courses with pricing and meta", () => {
    render(<CoursesSection />);

    expect(screen.getByRole("heading", { name: "Courses" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "Recorded lectures, live classes and projects, with a free handbook included.",
      ),
    ).toBeInTheDocument();

    const cards = screen.getAllByRole("article", { name: /course$/i });
    expect(cards).toHaveLength(4);

    const ragCard = screen.getByRole("article", {
      name: "RAG to Agentic AI Engineering course",
    });
    expect(within(ragCard).getByText("Bestseller")).toBeInTheDocument();
    expect(within(ragCard).getByText("₹299")).toBeInTheDocument();
    expect(within(ragCard).getByText("₹499", { selector: "del" })).toBeInTheDocument();
    expect(within(ragCard).getByText(/14 lectures/)).toBeInTheDocument();
    expect(within(ragCard).getByText(/2 live classes/)).toBeInTheDocument();
    expect(within(ragCard).getByRole("img")).toHaveAttribute("loading", "lazy");

    const mlCard = screen.getByRole("article", { name: "Machine Learning course" });
    expect(within(mlCard).getByText("NEW")).toBeInTheDocument();
    expect(within(mlCard).getByText("₹249")).toBeInTheDocument();
    expect(within(mlCard).getByText("₹449", { selector: "del" })).toBeInTheDocument();

    expect(
      within(ragCard).getByRole("img", {
        name: "RAG to Agentic AI Engineering course cover",
      }),
    ).toHaveAttribute("src", "/images/courses/rag-agentic-ai.jpg");
    expect(
      within(mlCard).getByRole("img", {
        name: "Machine Learning course cover",
      }),
    ).toHaveAttribute("src", "/images/courses/machine-learning.jpg");
    expect(
      screen.getByRole("img", { name: "Python Programming course cover" }),
    ).toHaveAttribute("src", "/images/courses/python-programming.jpg");
    expect(
      screen.getByRole("img", { name: "LangChain and LangGraph course cover" }),
    ).toHaveAttribute("src", "/images/courses/langchain-langgraph.jpg");
  });

  it("opens course details from cover, title, and Details button", () => {
    const onSelectCourse = vi.fn();
    render(<CoursesSection onSelectCourse={onSelectCourse} />);

    const pythonCard = screen.getByRole("article", {
      name: "Python Programming course",
    });

    fireEvent.click(
      within(pythonCard).getByRole("button", {
        name: "View details for Python Programming course",
      }),
    );
    fireEvent.click(within(pythonCard).getByRole("button", { name: "Python Programming" }));
    fireEvent.click(
      within(pythonCard).getByRole("button", {
        name: "Details for Python Programming",
      }),
    );

    expect(onSelectCourse).toHaveBeenCalledTimes(3);
    expect(onSelectCourse).toHaveBeenCalledWith(
      expect.objectContaining({ id: "course-python-programming" }),
    );
  });

  it("shows Open in My Learning instead of Details and Add to Cart for bought courses", () => {
    const onOpenMyLearning = vi.fn();
    render(
      <CoursesSection
        onOpenMyLearning={onOpenMyLearning}
        purchasedCourseIds={new Set(["course-python-programming"])}
      />,
    );

    const pythonCard = screen.getByRole("article", {
      name: "Python Programming course",
    });
    expect(
      within(pythonCard).queryByRole("button", { name: /Details for/ }),
    ).not.toBeInTheDocument();
    expect(
      within(pythonCard).queryByRole("button", { name: /Add .* to cart/ }),
    ).not.toBeInTheDocument();

    const openBtn = within(pythonCard).getByRole("button", {
      name: "Open Python Programming in My Learning",
    });
    expect(openBtn).toHaveTextContent("Open in My Learning");
    fireEvent.click(openBtn);
    expect(onOpenMyLearning).toHaveBeenCalledWith(
      expect.objectContaining({ id: "course-python-programming" }),
    );
  });
});

describe("CourseDetails & CurriculumAccordion", () => {
  it("renders all course details sections, accessible accordion modules, and purchase box", () => {
    const course = courses[0];
    render(<CourseDetails course={course} onClose={vi.fn()} />);

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Overview")).toBeInTheDocument();
    expect(within(dialog).getByText("What you’ll learn")).toBeInTheDocument();
    expect(within(dialog).getByText("Who this course is for")).toBeInTheDocument();
    expect(within(dialog).getByText("Requirements")).toBeInTheDocument();
    expect(within(dialog).getByText("Curriculum")).toBeInTheDocument();
    expect(within(dialog).getByText("Upcoming live classes")).toBeInTheDocument();
    expect(within(dialog).getByText("Projects you will build")).toBeInTheDocument();
    expect(within(dialog).getByText("What’s included")).toBeInTheDocument();
    expect(within(dialog).getByText("Instructor")).toBeInTheDocument();
    expect(within(dialog).getByText("Frequently asked questions")).toBeInTheDocument();
    expect(within(dialog).getByText(/40% off/)).toBeInTheDocument();
    expect(within(dialog).getByText(/7-day refund guarantee/)).toBeInTheDocument();
    expect(within(dialog).getAllByText("Free preview").length).toBeGreaterThanOrEqual(1);

    const mod2Btn = within(dialog).getByRole("button", {
      name: /Module 2: Hybrid Search, Reranking & Query Routing/,
    });
    expect(mod2Btn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(mod2Btn);
    expect(mod2Btn).toHaveAttribute("aria-expanded", "true");
    const panelId = mod2Btn.getAttribute("aria-controls");
    expect(document.getElementById(panelId)).toHaveAttribute("role", "region");
  });
});

describe("Courses integration in App", () => {
  it("prompts login popup for logged-out Add to Cart and Buy now, then resumes after login", async () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Add RAG to Agentic AI Engineering course to cart",
      }),
    );

    expect(screen.getByRole("dialog", { name: "Welcome back" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "learner@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password", { selector: "input" }), {
      target: { value: "secure-password" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Login" }).closest("form"));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Cart, 1 items" }),
      ).toBeInTheDocument();
    });
  });

  it("opens CourseDetails and switches bought course card to Open in My Learning after Buy now", async () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole("button", { name: "Details for Machine Learning" }),
    );
    expect(
      screen.getByRole("dialog", { name: "Machine Learning" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Buy now" }));
    expect(screen.getByRole("dialog", { name: "Welcome back" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "learner@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password", { selector: "input" }), {
      target: { value: "secure-password" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Login" }).closest("form"));

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Open Machine Learning in My Learning",
        }),
      ).toBeInTheDocument();
    });
  });
});
