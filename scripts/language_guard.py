#!/usr/bin/env python3
"""Language guardrail: repository artifacts must be written in English.

language-guard: allow (the heuristic data below contains Spanish words)

The heuristic flags a file when it contains Spanish-only characters or at
least MIN_WORDS Spanish function words. Files that intentionally quote other
languages can opt out with a `language-guard: allow` marker in their first
lines. Legacy files are grandfathered in language-guard-allowlist.txt.

Allowlist entries are repository-relative paths matched with fnmatch, so both
exact paths (`docs/example.md`) and glob patterns (`src/content/**`,
`src/i18n/**`) are supported. Glob entries are permanent policy exceptions and
are never reported stale; exact paths are reported once their file stops being
flagged, so the list only shrinks.
"""

from __future__ import annotations

import argparse
import fnmatch
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ALLOWLIST = Path(__file__).with_name("language-guard-allowlist.txt")
MARKER = "language-guard: allow"
MIN_WORDS = 3
GLOB_CHARS = re.compile(r"[*?\[]")

TEXT_SUFFIXES = {
    ".cfg",
    ".css",
    ".example",
    ".html",
    ".ini",
    ".js",
    ".json",
    ".jsonc",
    ".jsx",
    ".md",
    ".mdx",
    ".ps1",
    ".py",
    ".sh",
    ".sql",
    ".toml",
    ".ts",
    ".tsx",
    ".txt",
    ".yaml",
    ".yml",
}
SKIP_NAMES = {"crypto_vectors.json", "package-lock.json", "secrets.prod.yaml"}
SKIP_PARTS = {
    ".git",
    ".mypy_cache",
    ".pytest_cache",
    ".ruff_cache",
    "__pycache__",
    "coverage",
    "dist",
    "node_modules",
    "venv",
}

SPANISH_CHARS = re.compile(r"[áéíóúüñÁÉÍÓÚÜÑ¿¡]")
# Start only at real word boundaries: tokens after a hyphen or inside an
# identifier (`grep -lE`, `argon2id`) are flags or code, not prose.
WORD = re.compile(r"(?<![\w-])[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+")

# Words that are Spanish far more often than English. Ambiguous ones that are
# common in English ("no", "a", "e", "o", "y") are left out on purpose. The
# two-letter language codes "en" and "es" are also excluded: this repository is
# trilingual and English docs constantly cite them ("EN/ES/GL", "es.ts").
SPANISH_WORDS = frozenset(
    [
        "al", "cada", "como", "con", "cuando", "de", "del", "desde", "donde",
        "el", "entre", "esta", "estas", "este", "esto", "estos",
        "fue", "ha", "han", "hace", "hacen", "hasta", "hay", "la", "las", "le",
        "les", "lo", "los", "mas", "más", "mientras", "muy", "ni", "otro",
        "otra", "para", "pero", "por", "porque", "puede", "deben", "debe",
        "que", "se", "sido", "sin", "sobre", "solo", "sólo", "son", "su",
        "sus", "también", "tiene", "tienen", "todo", "toda", "todos", "todas",
        "un", "una", "unas", "unos", "ya",
    ]
)


def tracked_files() -> list[Path]:
    """Return every tracked file, using git as the source of truth."""
    out = subprocess.run(
        ["git", "ls-files", "-z"], cwd=ROOT, check=True, capture_output=True
    ).stdout
    return [ROOT / part.decode() for part in out.split(b"\0") if part]


def is_candidate(path: Path) -> bool:
    """Only text files that can carry prose or comments are checked."""
    if path.name in SKIP_NAMES or not path.is_file():
        return False
    if any(part in SKIP_PARTS for part in path.relative_to(ROOT).parts):
        return False
    return path.suffix in TEXT_SUFFIXES or path.name.endswith(".example")


def read_text(path: Path) -> str | None:
    """Read a UTF-8 text file, skipping binaries and very large files."""
    try:
        data = path.read_bytes()
    except OSError:
        return None
    if b"\0" in data or len(data) > 1_000_000:
        return None
    return data.decode("utf-8", errors="ignore")


def score(text: str) -> tuple[int, bool]:
    """Return (Spanish function words, has Spanish-only characters)."""
    hits = sum(1 for word in WORD.findall(text.lower()) if word in SPANISH_WORDS)
    return hits, bool(SPANISH_CHARS.search(text))


def is_flagged(text: str) -> bool:
    """A file is flagged on enough Spanish function words.

    Accents alone do not flag a file: English docs legitimately quote
    allowlisted proper nouns and official titles (A Coruña, Ingeniero
    Técnico Informático). They are still reported by --report.
    """
    hits, _accents = score(text)
    return hits >= MIN_WORDS


def is_opted_out(text: str) -> bool:
    """Honor a `language-guard: allow` marker in the first lines."""
    return any(MARKER in line for line in text.splitlines()[:5])


def is_glob(entry: str) -> bool:
    """An allowlist entry is a glob when it contains fnmatch wildcards."""
    return bool(GLOB_CHARS.search(entry))


def matches(entry: str, name: str) -> bool:
    """Match a repository-relative path against an allowlist entry."""
    if is_glob(entry):
        return fnmatch.fnmatchcase(name, entry)
    return entry == name


def load_allowlist() -> set[str]:
    """Read grandfathered paths or globs, one per line, `#` for comments."""
    if not ALLOWLIST.exists():
        return set()
    entries: set[str] = set()
    for line in ALLOWLIST.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            entries.add(line)
    return entries


def scan() -> list[tuple[str, int, bool]]:
    """Return (path, word hits, accents) for every flagged file."""
    results: list[tuple[str, int, bool]] = []
    for path in tracked_files():
        if not is_candidate(path):
            continue
        text = read_text(path)
        if text is None or is_opted_out(text) or not is_flagged(text):
            continue
        hits, accents = score(text)
        results.append((path.relative_to(ROOT).as_posix(), hits, accents))
    return results


def flagged_lines(path: Path) -> list[int]:
    """Return the 1-based line numbers that look Spanish in a flagged file."""
    text = read_text(path)
    if text is None:
        return []
    numbers: list[int] = []
    for number, line in enumerate(text.splitlines(), start=1):
        hits, accents = score(line)
        if accents or hits:
            numbers.append(number)
    return numbers


def _format_lines(path: Path, limit: int = 20) -> str:
    """Render the flagged line numbers, capped to keep the output readable."""
    numbers = flagged_lines(path)
    shown = ",".join(str(number) for number in numbers[:limit])
    if len(numbers) > limit:
        shown += ",..."
    return shown or "-"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--check", action="store_true", help="fail on non-grandfathered files (default)"
    )
    mode.add_argument("--report", action="store_true", help="list flagged files, always exit 0")
    mode.add_argument(
        "--update-allowlist", action="store_true", help="grandfather every flagged file"
    )
    args = parser.parse_args()

    results = scan()

    if args.update_allowlist:
        patterns = sorted(entry for entry in load_allowlist() if is_glob(entry))
        flagged = sorted(
            name
            for name, _, _ in results
            if not any(matches(pattern, name) for pattern in patterns)
        )
        lines = [
            "# Legacy files pending English migration. This list only shrinks:",
            "# remove a line once the file is migrated.",
            *patterns,
            *flagged,
        ]
        ALLOWLIST.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(f"LANGUAGE_GUARD=ALLOWLIST_UPDATED files={len(flagged)}")
        return 0

    if args.report or not args.check:
        for name, hits, accents in results:
            print(
                f"{name}: words={hits} accents={accents} lines={_format_lines(ROOT / name)}"
            )
        print(f"LANGUAGE_GUARD=REPORT files={len(results)}")
        return 0

    allowed = load_allowlist()
    current = {name for name, _, _ in results}
    pending = sorted(
        name for name in current if not any(matches(entry, name) for entry in allowed)
    )
    stale = sorted(
        entry for entry in allowed if not is_glob(entry) and entry not in current
    )

    for name in pending:
        print(f"LANGUAGE_GUARD=SPANISH {name} lines={_format_lines(ROOT / name)}")
    for name in stale:
        print(f"LANGUAGE_GUARD=STALE_ALLOWLIST {name}")

    if pending:
        print(f"LANGUAGE_GUARD=FAIL pending={len(pending)} allowed={len(allowed)}")
        return 1
    print(f"LANGUAGE_GUARD=OK allowed={len(allowed)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
