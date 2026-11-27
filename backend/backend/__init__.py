import sys
import os
from pathlib import Path

# On Railway, /app/ contains the backend files directly.
# /app/backend/ is THIS directory (the proxy package).
# The real modules (models.py, views.py, etc.) live in /app/ (parent of this dir).
# We add /app/ to sys.path so "from models import ..." works inside proxy modules.
_parent = str(Path(__file__).resolve().parent.parent)
if _parent not in sys.path:
    sys.path.insert(0, _parent)
