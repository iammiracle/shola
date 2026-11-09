import os
import sys

# The app runs from src/ (uvicorn main:app in src), so its modules import as top-level packages.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))

# Dummy settings so the routers can be imported without a .env (config.py validates these at import).
# Nothing here connects anywhere: the HTTP tests replace the database with fakes.
for _key, _value in {
    "ACCESS_SECRET_KEY": "test-access-secret-0123456789abcdefghijklmnop",
    "REFRESH_SECRET_KEY": "test-refresh-secret-0123456789abcdefghijklmno",
    "ALGORITHM": "HS256",
    "FRONTEND_URL": "http://localhost:3000",
    "MAIL_USERNAME": "test",
    "MAIL_PASSWORD": "test",
    "MAIL_FROM": "noreply@example.com",
    "MAIL_PORT": "587",
    "MAIL_SERVER": "localhost",
    "MAIL_FROM_NAME": "Bargain",
    "LLM_PROVIDER": "fake",
}.items():
    os.environ.setdefault(_key, _value)
