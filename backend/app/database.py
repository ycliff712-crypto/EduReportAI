from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from app.config import DATABASE_URL

engine = create_async_engine(DATABASE_URL, echo=False)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with async_session() as session:
        yield session


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # Add new columns to existing tables if not present
        try:
            await conn.execute(
                __import__('sqlalchemy').text("ALTER TABLE results ADD COLUMN class_test FLOAT NOT NULL DEFAULT 0")
            )
        except Exception:
            pass
        try:
            await conn.execute(
                __import__('sqlalchemy').text("ALTER TABLE results ADD COLUMN assignment FLOAT NOT NULL DEFAULT 0")
            )
        except Exception:
            pass
        try:
            await conn.execute(
                __import__('sqlalchemy').text("ALTER TABLE results ADD COLUMN mid_term FLOAT NOT NULL DEFAULT 0")
            )
        except Exception:
            pass
        try:
            await conn.execute(
                __import__('sqlalchemy').text("ALTER TABLE results ADD COLUMN exam_score FLOAT NOT NULL DEFAULT 0")
            )
        except Exception:
            pass
        try:
            await conn.execute(
                __import__('sqlalchemy').text("ALTER TABLE ai_reports ADD COLUMN student_id VARCHAR(36)")
            )
        except Exception:
            pass
        try:
            await conn.execute(
                __import__('sqlalchemy').text("ALTER TABLE ai_reports ADD COLUMN school_remark TEXT NOT NULL DEFAULT ''")
            )
        except Exception:
            pass
