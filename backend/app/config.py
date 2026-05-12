import os

SECRET_KEY = os.getenv("SECRET_KEY", "edureport-ai-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days
_default_db = "/data/edureport.db" if os.path.isdir("/data") else "./edureport.db"
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite+aiosqlite:///{_default_db}")
