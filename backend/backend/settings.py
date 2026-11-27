import sys
from pathlib import Path

_parent = str(Path(__file__).resolve().parent.parent)
if _parent not in sys.path:
    sys.path.insert(0, _parent)

# Import everything from the real settings module in the parent directory
from settings import *  # noqa: F401,F403
