from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db, async_session
from app.seed import seed_data
from app.routers import auth_router, students_router, subjects_router, exams_router, results_router, reports_router, analytics_router, settings_router, export_router


@asynccontextmanager
async def lifespan(application: FastAPI):
    await init_db()
    async with async_session() as session:
        await seed_data(session)
    yield


app = FastAPI(
    title="EduReport AI API",
    description="School Intelligence Platform Backend",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(students_router.router)
app.include_router(subjects_router.router)
app.include_router(exams_router.router)
app.include_router(results_router.router)
app.include_router(reports_router.router)
app.include_router(analytics_router.router)
app.include_router(settings_router.router)
app.include_router(export_router.router)


@app.get("/")
async def root():
    return {"message": "EduReport AI API", "version": "1.0.0", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "healthy"}
