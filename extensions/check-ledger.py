"""Verify ledger coverage offline. Missing or duplicate decisions always fail."""
import argparse
from collections import Counter
from pathlib import Path
import re

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("--acceptance", action="store_true")
args = parser.parse_args()
pending = []
errors = []


def read(name):
    path = root / name
    body = path.read_text(encoding="utf-8")
    for href in re.findall(r"\]\(([^)]+)\)", body):
        if not href.startswith(("https://", "#")) and not (path.parent / href.split("#")[0]).is_file():
            errors.append(f"{name}: broken link {href}")
    return body


def check(label, actual, required):
    counts = Counter(actual)
    for key in sorted(set(required) | set(counts)):
        if counts[key] != 1:
            errors.append(f"{label} {key} occurs {counts[key]} times")
    print(f"{label}: {len(counts)} entries")


for prefix, name, size in [
    ("A", "security/TASK_LEDGER.md", 12),
    ("G", "TASK_LEDGER.md", 9),
    ("B", "bank-reconciliation/TASK_LEDGER.md", 19),
]:
    rows = re.findall(r"^\| (" + prefix + r"\d+) \| ([^|]+) \|", read(name), re.M)
    check(prefix, [key for key, _ in rows], [f"{prefix}{i:02}" for i in range(1, size + 1)])
    pending.extend(key for key, state in rows if state not in {"Erledigt", "Verbindlich", "Integriert", "Betriebsgrenze"})

studio = read("template-editor/FUTURE_IMPROVEMENTS.md")
items = re.findall(r"^- \[([ x])\] (\d+) ·", studio, re.M)
check("Studio", [key for _, key in items], [str(i) for i in range(1, 34)])
check("Studio evidence", re.findall(r"^\| (\d+) \|", studio, re.M), [str(i) for i in range(1, 34)])
check("Integration", re.findall(r"^- \[.\] ([A-Z]+-\d+) ", studio, re.M),
      ["PDF-01", "UP-01"] + [f"EI-{i:02}" for i in range(1, 7)])
pending.extend(re.findall(r"^- \[ \] (.+)$", studio, re.M))
for item in pending:
    print("OPEN", item)
if errors:
    raise SystemExit("\n".join(errors))
if args.acceptance and pending:
    raise SystemExit("Acceptance incomplete")
