import os
import re

# Map bare imports to your actual local paths
IMPORT_MAP = {
    "three": "./libs/three.module.js",
    "three/examples/jsm/loaders/GLTFLoader.js": "./libs/GLTFLoader.js",
    "three/examples/jsm/utils/BufferGeometryUtils.js": "./libs/BufferGeometryUtils.js"
}

pattern = re.compile(r"(from\s+['\"])([^'\"]+)(['\"])")

def scan_imports_in_file(filepath):
    with open(filepath, encoding="utf-8", errors="ignore") as f:
        for line_num, line in enumerate(f, start=1):
            match = pattern.search(line)
            if match:
                original_path = match.group(2)
                if original_path in IMPORT_MAP:
                    correct_path = IMPORT_MAP[original_path]
                    # We check if the file exists before suggesting change
                    if os.path.exists(correct_path.replace("./", "", 1)):
                        print(f"[{filepath}:{line_num}] Would change '{original_path}' → '{correct_path}'")

def scan_project(root_folder):
    for root, dirs, files in os.walk(root_folder):
        for file in files:
            if file.endswith(".js"):
                scan_imports_in_file(os.path.join(root, file))

# Scan current folder
scan_project(".")
