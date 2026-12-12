"""Update public/team.json from the sign-up Sheet.

The Sheet "Space Array: sign-ups and contact" has a tab called Website.
It lists only the people whose Status is Approved and who agreed to be on
the website. That tab is published to the web as CSV (File > Share >
Publish to web), so this script can read it without a login. Emails and
messages are on the Sign-ups tab, which is not published.

The deploy workflow runs this script before each build. If the Sheet cannot
be read, the script keeps the team.json that is in the repository, so the
Team page never goes empty.

Run it yourself with:  python3 tools/team_from_sheet.py
"""
import csv
import io
import json
import sys
import unicodedata
import urllib.request
from pathlib import Path

# The published CSV address of the Website tab.
SHEET_CSV_URL = (
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYp00IWZ_sWB0DknMKv-CG40EOXsXm5ND-Fsawe3tGPbN8oPW9gygQuJI2fMA9ln6ht62_JZgQ7gG6/pub?gid=1&single=true&output=csv"
)

COLUMNS = ["name", "role", "affiliation", "interests"]

base_dir = Path(__file__).resolve().parent.parent
output_file = base_dir / "public" / "team.json"


def plain(text):
    """Lowercase text without accents, for sorting only."""
    decomposed = unicodedata.normalize("NFKD", text)
    return "".join(c for c in decomposed if not unicodedata.combining(c)).casefold()


def sort_key(name, last_name):
    """Sort by the Last name column of the Sign-ups tab.

    A Spanish name has two surnames, and the first one is the main one, so
    Guifré Molera Calvés sorts under M. If the Sheet has no last name, use
    the last word of the name. Accents are ignored, so Bååth sorts as Baath
    and Gómez as Gomez.
    """
    last = (last_name or "").strip() or name.split()[-1]
    return (plain(last), plain(name))


def keep_current(reason):
    print(f"Team list not updated: {reason}. Keeping the current public/team.json.")
    sys.exit(0)


def main():
    if not SHEET_CSV_URL:
        keep_current("SHEET_CSV_URL is not set")

    try:
        with urllib.request.urlopen(SHEET_CSV_URL, timeout=30) as response:
            text = response.read().decode("utf-8-sig")
    except Exception as error:
        keep_current(f"could not read the Sheet ({error})")

    reader = csv.DictReader(io.StringIO(text))
    if [c.strip().lower() for c in (reader.fieldnames or [])][:4] != COLUMNS:
        keep_current(f"unexpected columns {reader.fieldnames}")

    members = []
    for row in reader:
        member = {c: (row.get(c) or "").strip() for c in COLUMNS}
        if member["name"]:
            members.append((member, sort_key(member["name"], row.get("last_name"))))

    current = json.loads(output_file.read_text(encoding="utf-8"))
    if len(members) < len(current) // 2:
        keep_current(f"the Sheet has {len(members)} people and team.json has {len(current)}")

    members.sort(key=lambda pair: pair[1])
    members = [member for member, _ in members]

    output_file.write_text(json.dumps(members, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {len(members)} people to {output_file}")


main()
