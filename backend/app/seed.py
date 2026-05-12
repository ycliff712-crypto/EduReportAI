from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.models import User
from app.auth import hash_password


async def seed_data(session: AsyncSession):
    result = await session.execute(select(User).where(User.email == "admin@smartschool.edu"))
    if result.scalar_one_or_none():
        return

    user = User(
        email="admin@smartschool.edu",
        hashed_password=hash_password("admin123"),
        name="Admin User",
        role="admin",
        school_name="Smart School",
    )
    session.add(user)
    await session.commit()
