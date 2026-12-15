"""Check the built site in dist/ for broken links and images.

For every page in dist/, the script checks that each link to another page
of the site, and each image, points to a file that exists. A short address
such as /news counts as news.html, as on GitHub Pages. Links to other
websites and email addresses are not checked. Addresses on
https://spacearray.org (such as the share image of a news item) are checked
too. It also checks that team.json, which the Team page reads, is a list of
people with a name, role, affiliation and interests.

The check workflow runs this script on every pull request, after the build.
It prints one line for each problem and fails if it finds any.

Run it yourself with:  npm run build && python3 tools/check_site.py
"""
import json
import os
import posixpath
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

SITE = "spacearray.org"
TEAM_FIELDS = ["name", "role", "affiliation", "interests"]
IMAGE_TYPES = (".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp", ".avif", ".ico")

base_dir = Path(__file__).resolve().parent.parent
dist = base_dir / "dist"


class Links(HTMLParser):
    """Collect (tag, attribute, address) for every link and image on a page."""

    def __init__(self):
        super().__init__()
        self.found = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if not value:
                continue
            if name in ("href", "src"):
                self.found.append((tag, name, value.strip()))
            elif name == "srcset":
                for part in value.split(","):
                    if part.strip():
                        self.found.append((tag, name, part.split()[0]))
            elif name == "content" and value.startswith(("http://", "https://")):
                self.found.append((tag, name, value.strip()))


def target(page, address):
    """The file in dist/ that an address points to, or None if it is not ours."""
    parts = urlsplit(address)
    if parts.scheme in ("http", "https"):
        if parts.netloc.lower() not in (SITE, "www." + SITE):
            return None
        path = parts.path.lstrip("/")
    elif parts.scheme or parts.netloc:
        return None  # mailto:, tel:, javascript:, //other.site
    elif not parts.path:
        return None  # only #section or ?query
    elif parts.path.startswith("/"):
        path = parts.path.lstrip("/")
    else:
        folder = posixpath.dirname(page.relative_to(dist).as_posix())
        path = posixpath.join(folder, parts.path)

    path = posixpath.normpath(unquote(path)) if path else "."
    if path == "." or path.endswith("/"):
        path = posixpath.join(path, "index.html")
    return path


def check_pages(problems):
    pages = sorted(dist.rglob("*.html"))
    links = 0
    for page in pages:
        parser = Links()
        parser.feed(page.read_text(encoding="utf-8"))
        name = page.relative_to(dist).as_posix()
        for tag, attribute, address in parser.found:
            path = target(page, address)
            if path is None:
                continue
            links += 1
            if path.startswith("../"):
                problems.append(f'{name}: "{address}" points outside the site')
                continue
            file = dist / path
            if file.is_dir():
                file = file / "index.html"
            # GitHub Pages serves the short address /news from news.html.
            if not file.is_file() and not posixpath.splitext(path)[1]:
                file = dist / (path + ".html")
            if not file.is_file():
                is_image = tag in ("img", "source") or path.lower().endswith(IMAGE_TYPES)
                kind = "image" if is_image else "link"
                problem = f'{name}: {kind} "{address}" -- no such file ({path})'
                if problem not in problems:
                    problems.append(problem)
    return len(pages), links


def check_team(problems):
    file = dist / "team.json"
    if not file.is_file():
        problems.append("team.json: missing")
        return
    try:
        people = json.loads(file.read_text(encoding="utf-8"))
    except ValueError as error:
        problems.append(f"team.json: not valid JSON ({error})")
        return
    if not isinstance(people, list) or not people:
        problems.append("team.json: must be a list with at least one person")
        return
    for number, person in enumerate(people, 1):
        if not isinstance(person, dict):
            problems.append(f"team.json: entry {number} is not a person")
            continue
        missing = [f for f in TEAM_FIELDS if not isinstance(person.get(f), str)]
        if missing or not person["name"].strip():
            problems.append(f"team.json: entry {number} ({person.get('name', '?')}) has no {', '.join(missing) or 'name'}")


def main():
    if not dist.is_dir():
        print("No dist/ folder. Run npm run build first.")
        sys.exit(1)

    problems = []
    pages, links = check_pages(problems)
    check_team(problems)

    for problem in problems:
        print(problem)
        # On GitHub, also show the problem at the top of the check's page.
        if os.environ.get("GITHUB_ACTIONS"):
            print(f"::error title=Check the site::{problem}")
    if problems:
        print(f"\n{len(problems)} problem(s) in {pages} pages. Fix them before you merge.")
        sys.exit(1)
    print(f"Checked {links} links and images on {pages} pages, and team.json: no problems.")


main()
