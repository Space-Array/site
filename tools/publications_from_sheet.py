"""Update data/publications.json from the publications Sheet.

The Sheet "Space Array: publications" collects the replies to the
publications form. Its Website tab lists the DOI of each approved
publication. That tab is published to the web as CSV (File > Share >
Publish to web), so this script can read it without a login. Names and
emails of the people who submit stay on the form replies tab, which is not
published.

For each DOI, the script asks doi.org for the title, authors, journal and
date. doi.org answers for Crossref DOIs (most journals) and DataCite DOIs
(arXiv, Zenodo). Each DOI is looked up once: the answers are kept in
.cache/doi-lookups.json, which the deploy workflow saves between builds.
A publication that is in data/publications.json in the repository is never
looked up, so a detail corrected there by hand stays as it is.

The deploy workflow runs this script before each build. If the Sheet cannot
be read, the script keeps the data/publications.json in the repository.

Run it yourself with:  python3 tools/publications_from_sheet.py
"""
import csv
import io
import json
import re
import sys
import urllib.request
from pathlib import Path

# The published CSV address of the Website tab.
SHEET_CSV_URL = (
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vT9FrtcPkTIxX6DDhN2tx4KJLvYTR1i8p5ZqqhzhtFeTpj5u3jPpk06KpGuphGJL3i3ONs48DVNaczQ/pub?gid=1&single=true&output=csv"
)

base_dir = Path(__file__).resolve().parent.parent
output_file = base_dir / "data" / "publications.json"
cache_file = base_dir / ".cache" / "doi-lookups.json"

DOI_PATTERN = re.compile(r"^https?://(dx\.)?doi\.org/(10\.\S+/\S+)$", re.IGNORECASE)


def keep_current(reason):
    print(f"Publications not updated: {reason}. Keeping the current data/publications.json.")
    sys.exit(0)


def fetch(url, accept=None):
    request = urllib.request.Request(url, headers={"Accept": accept} if accept else {})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8-sig")


def first(value):
    """Crossref gives some fields as a list, DataCite as a string."""
    if isinstance(value, list):
        return value[0] if value else ""
    return value or ""


def author_name(author):
    if author.get("literal"):
        return author["literal"]
    initials = " ".join(part[0] + "." for part in re.split(r"[\s-]+", author.get("given", "")) if part)
    return f"{initials} {author.get('family', '')}".strip()


def look_up(doi):
    """Return the details of one DOI, from doi.org."""
    data = json.loads(fetch(f"https://doi.org/{doi}", "application/vnd.citationstyles.csl+json"))
    date = (data.get("issued") or data.get("published") or {}).get("date-parts", [[None]])[0]
    authors = [author_name(a) for a in data.get("author", [])]
    if len(authors) > 10:
        authors = authors[:3] + ["et al."]
    return {
        "doi": doi,
        "url": f"https://doi.org/{doi}",
        "title": re.sub(r"\s+", " ", first(data.get("title"))).strip(),
        "authors": ", ".join(authors),
        "venue": first(data.get("container-title")) or data.get("publisher", ""),
        "year": date[0] if date and date[0] else None,
        "date": "-".join(f"{part:02d}" for part in date if part) if date and date[0] else "",
    }


def main():
    if not SHEET_CSV_URL:
        keep_current("SHEET_CSV_URL is not set")

    try:
        text = fetch(SHEET_CSV_URL)
    except Exception as error:
        keep_current(f"could not read the Sheet ({error})")

    reader = csv.DictReader(io.StringIO(text))
    if "doi" not in [c.strip().lower() for c in (reader.fieldnames or [])]:
        keep_current(f"no 'doi' column in {reader.fieldnames}")

    dois = []
    for row in reader:
        value = next((v for k, v in row.items() if k and k.strip().lower() == "doi"), "") or ""
        match = DOI_PATTERN.match(value.strip())
        if not match:
            if value.strip():
                print(f"Skipped (not a https://doi.org/ link): {value.strip()}")
            continue
        doi = match.group(2).rstrip(".").lower()
        if doi not in dois:
            dois.append(doi)

    current = {p["doi"]: p for p in json.loads(output_file.read_text(encoding="utf-8"))}
    if len(current) >= 10 and len(dois) < len(current) // 2:
        keep_current(f"the Sheet has {len(dois)} publications and the file has {len(current)}")

    # Earlier lookups from the cache, then the repository file on top of them.
    known = json.loads(cache_file.read_text(encoding="utf-8")) if cache_file.exists() else {}
    known.update(current)

    publications = []
    for doi in dois:
        if doi not in known:
            try:
                known[doi] = look_up(doi)
                print(f"Looked up {doi}")
            except Exception as error:
                print(f"Skipped {doi}: doi.org lookup failed ({error})")
                continue
        publications.append(known[doi])

    cache_file.parent.mkdir(exist_ok=True)
    cache_file.write_text(json.dumps(known, indent=2, ensure_ascii=False), encoding="utf-8")

    # Newest first.
    publications.sort(key=lambda p: p["date"], reverse=True)

    output_file.write_text(json.dumps(publications, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(publications)} publications to {output_file}")


main()
