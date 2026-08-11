import os
from datetime import timedelta

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "supersecretkey123")
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "jwtsecretkey456")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=12)

    # SQLite - no installation needed!
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    SQLALCHEMY_DATABASE_URI = f"sqlite:///{os.path.join(BASE_DIR, 'interview_ai.db')}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024

    OLLAMA_BASE_URL = "http://localhost:11434"
    OLLAMA_MODEL = "llama3"
