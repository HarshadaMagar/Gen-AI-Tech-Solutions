from pathlib import Path

from flask import current_app

from .extensions import db
from .models import Material

DEFAULT_MATERIALS = [
    ("rag-agentic-ai", "RAG to Agentic AI Engineering", "141 Topics", 499, None, 4.9, "320+ students"),
    ("python-programming", "Python Programming", "Beginner to Advanced", 1, None, 4.8, "280+ students"),
    ("machine-learning", "Machine Learning", "Concepts, Algorithms & Projects", 499, None, 4.8, "210+ students"),
    ("langchain-langgraph", "LangChain and LangGraph", "Build AI Agents", 499, None, 4.7, "180+ students"),
    ("genai-interview-guide", "GenAI and LLM Interview Guide", "100+ Q&A", 499, None, 4.8, "250+ students"),
    (
        "full-stack-ai-engineering-roadmap",
        "Full Stack AI Engineering Roadmap",
        "A project-led path from foundations to deployed AI systems",
        0,
        None,
        None,
        None,
    ),
]

DEFAULT_COURSES = [
    ("course-rag-agentic-ai", "RAG to Agentic AI Engineering", 299),
    ("course-python-programming", "Python Programming", 199),
    ("course-machine-learning", "Machine Learning", 249),
    ("course-langchain-langgraph", "LangChain and LangGraph", 199),
]

def seed_default_materials():
    existing_slugs = {
        slug for (slug,) in db.session.query(Material.slug).all()
    }
    for slug, title, subtitle, price, original_price, rating, students in DEFAULT_MATERIALS:
        if slug in existing_slugs:
            continue
        pdf_filename = None
        if slug == "python-programming":
            candidate = Path(current_app.config["UPLOAD_FOLDER"]) / "python-programming.pdf"
            if candidate.is_file():
                pdf_filename = candidate.name
        db.session.add(
            Material(
                slug=slug,
                kind="study_material",
                title=title,
                subtitle=subtitle,
                description=subtitle,
                price_paise=price * 100 if price is not None else None,
                original_price_paise=(
                    original_price * 100 if original_price is not None else None
                ),
                rating=rating,
                students=students,
                pdf_filename=pdf_filename,
            )
        )
    existing_courses = {
        slug for (slug,) in db.session.query(Material.slug).filter_by(kind="course").all()
    }
    for slug, title, price in DEFAULT_COURSES:
        if slug in existing_slugs or slug in existing_courses:
            continue
        db.session.add(
            Material(
                slug=slug,
                kind="course",
                title=title,
                subtitle="Online course enrollment",
                description="Online course enrollment",
                price_paise=price * 100,
                badge="Course",
            )
        )
    db.session.commit()
