"""Generate navigation from Markdown. Run with REDGLASS or HUT to update only that campaign."""
import argparse
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
NOTES = HERE.parents[1] / "notes"
ACADEMY = NOTES / "Under the Red Glass"
HUT = NOTES / "The Hut"
STATUS = {
    "CRAFTSMAN", "CURSED", "DIVINE", "GUARD", "HEALER", "MAGIC", "MERCHANT",
    "MISSING", "NOBLE", "ROGUE", "SCHOLAR", "UNDEAD", "WARRIOR",
}


def read_tags(path):
    # Same tag-only lines as in parser.js. Ignore table separators and inline examples.
    tags = set()
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        if not re.fullmatch(r"(?:\s*--[A-Za-z0-9_]+--)+\s*", line):
            continue
        for tag in re.findall(r"--([A-Z0-9_]+)--", line.upper()):
            if tag not in STATUS:
                tags.add({"ALGAR": "ALGAAR", "KAJA": "ANDARNA", "DEAD": "--DEAD--"}.get(tag, tag))
    return sorted(tags)


def scan_folder(folder, exclude=()):
    result = {}
    for path in sorted(folder.iterdir(), key=lambda p: (p.name != "Úvod.md", p.name)):
        if path in exclude:
            continue
        if path.is_dir():
            contents = scan_folder(path, exclude)
            if contents:
                result[path.name] = contents
        elif path.suffix == ".md":
            result[path.name] = read_tags(path)
    return result


def existing_paths(filename):
    """The three older campaigns share some files in notes/."""
    def walk(folder, base):
        for key, value in folder.items():
            path = base / key
            if isinstance(value, dict):
                yield from walk(value, path)
            else:
                yield path

    data = json.loads((HERE / filename).read_text(encoding="utf-8"))
    return set(walk(data, NOTES.parent))


def generate(campaign):
    if campaign == "REDGLASS":
        root, target = ACADEMY, "NavBarRedGlass.json"
        exclude = set()
    elif campaign == "HUT":
        root, target = HUT, "NavBarHut.json"
        exclude = set()
    else:
        root, target = NOTES, "NavBar.json"
        other = existing_paths("NavBarNever.json") | existing_paths("NavBarRedCity.json")
        exclude = {ACADEMY, HUT} | (other - existing_paths(target))
    data = {root.relative_to(NOTES.parent).as_posix(): scan_folder(root, exclude)}
    (HERE / target).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{target} updated")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("campaign", choices=["RISE", "REDGLASS", "HUT"], nargs="?", default="RISE")
    generate(cli.parse_args().campaign)
