import os
import re

# Regex to match ES module import paths that don't start with ./, ../, or /
pattern = re.compile(r"from\s+['\"](?![./])([^'\"]+)['\"]")

for root, dirs, files in os.walk("."):
    for file in files:
        if file.endswith(".js"):
            path = os.path.join(root, file)
            with open(path, encoding="utf-8", errors="ignore") as f:
                for i, line in enumerate(f, start=1):
                    if pattern.search(line):
                        print(f"{path} (line {i}): {line.strip()}")
