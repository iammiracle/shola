import os
import sys

# The app runs from src/ (uvicorn main:app in src), so its modules import as top-level packages.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
