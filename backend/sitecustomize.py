import os
import sys
import types
from pathlib import Path

current_dir = Path(__file__).resolve().parent
parent_dir = current_dir.parent

for p in [str(parent_dir), str(current_dir)]:
    if p not in sys.path:
        sys.path.insert(0, p)

# Create an in-memory package alias so 'import backend.xxx' resolves when deployed directly from inside backend/
if 'backend' not in sys.modules:
    backend_pkg = types.ModuleType('backend')
    backend_pkg.__path__ = [str(current_dir)]
    backend_pkg.__file__ = str(current_dir / '__init__.py')
    sys.modules['backend'] = backend_pkg

