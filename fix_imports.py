import os
import re

# Map bare imports to your actual local paths
# You can extend this list if needed
IMPORT_MAP = {
    "three": "./libs/three.module.js",
    "three/examples/jsm/loaders/GLTFLoader.js": "./libs/GLTFLoader.js",
    "three/examples/jsm/utils/BufferGeometryUtils.js": "./libs/BufferGeometryUtils.js"
}

# Pattern to find imports like: from 'three';
pattern = re.compile(r"(from\s+['\"])([^'\"]+)(['\"])")

def fix_imports_in_file(filepath):
    fixed_lines = []
    changed = False

    with open(filepath, encoding="utf-8", errors="ignore") as f:
        for line in f:
            match = pattern.search(line)
            if match:
                original_path = match.group(2)
                if original_path in IMPORT_MAP:
                    correct_path = IMPORT_MAP[original_path]
                    if os.path.exists(correct_path.replace("./", "", 1)):
                        line = line.replace(original_path, correct_path)
                        changed = True
            fixed_lines.append(line)

    if changed:
        with open(filepath, "w", encoding="utf-8") as f:
            f.writelines(fixed_lines)
        print(f"✅ Fixed imports in {filepath}")

def scan_and_fix(root_folder):
    for root, dirs, files in os.walk(root_folder):
        for file in files:
            if file.endswith(".js"):
                fix_imports_in_file(os.path.join(root, file))

# Run on current folder
scan_and_fix(".")
