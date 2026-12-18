"""Set Python Programming study material price to one rupee.

Revision ID: 9c2d7a4e1b60
Revises: f4b7c9a02e61
"""
from alembic import op
import sqlalchemy as sa


revision = "9c2d7a4e1b60"
down_revision = "f4b7c9a02e61"
branch_labels = None
depends_on = None


def upgrade():
    op.get_bind().execute(
        sa.text(
            "UPDATE material "
            "SET price_paise = 100, original_price_paise = NULL "
            "WHERE slug = 'python-programming' AND kind = 'study_material'"
        )
    )


def downgrade():
    op.get_bind().execute(
        sa.text(
            "UPDATE material "
            "SET price_paise = 49900, original_price_paise = NULL "
            "WHERE slug = 'python-programming' AND kind = 'study_material'"
        )
    )
