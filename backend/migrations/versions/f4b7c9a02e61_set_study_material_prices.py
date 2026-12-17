"""Set study material prices and make the roadmap free.

Revision ID: f4b7c9a02e61
Revises: 6b6658832b80
Create Date: 2026-12-17
"""
from alembic import op
import sqlalchemy as sa


revision = "f4b7c9a02e61"
down_revision = "6b6658832b80"
branch_labels = None
depends_on = None


PAID_MATERIAL_SLUGS = (
    "rag-agentic-ai",
    "python-programming",
    "machine-learning",
    "langchain-langgraph",
    "genai-interview-guide",
)

PREVIOUS_PAID_PRICES = {
    "rag-agentic-ai": (29900, 49900),
    "python-programming": (19900, 39900),
    "machine-learning": (24900, 44900),
    "langchain-langgraph": (19900, 39900),
    "genai-interview-guide": (14900, 29900),
}


def _set_price(slug, price_paise, original_price_paise):
    op.get_bind().execute(
        sa.text(
            "UPDATE material "
            "SET price_paise = :price, original_price_paise = :original_price "
            "WHERE slug = :slug AND kind = 'study_material'"
        ),
        {
            "slug": slug,
            "price": price_paise,
            "original_price": original_price_paise,
        },
    )


def upgrade():
    for slug in PAID_MATERIAL_SLUGS:
        _set_price(slug, 49900, None)
    _set_price("full-stack-ai-engineering-roadmap", 0, None)


def downgrade():
    for slug, (price_paise, original_price_paise) in PREVIOUS_PAID_PRICES.items():
        _set_price(slug, price_paise, original_price_paise)
    _set_price("full-stack-ai-engineering-roadmap", None, None)
