# Space Array website

The public website of the Space Array Initiative: https://spacearray.org

The site is built with [Astro](https://astro.build). GitHub builds the site and publishes it after every merge to `main`, so nobody needs to run anything on their own computer. A merge goes live within a few minutes.

## Files

Each page has two files:

- its **text**, in a markdown file in `src/content/pages/`. To change the words on a page, this is the only file you need.
- its **layout**, in an `.astro` file in `src/pages/`. It places the text on the page.

The menu, the page head and the footer are in one shared file, `src/layouts/Layout.astro`. Change the menu there, and it changes on every page.

| Page | Text | Layout |
| --- | --- | --- |
| Home | `src/content/pages/home.md` | `src/pages/index.astro` |
| Science | `src/content/pages/science.md` | `src/pages/science.astro` |
| SHARP | `src/content/pages/sharp.md` | `src/pages/sharp.astro` |
| Technology | `src/content/pages/technology.md` | `src/pages/technology.astro` |
| Team | `src/content/pages/team.md` (the list of people comes from the sign-up Sheet, see below) | `src/pages/team.astro` |
| News | one markdown file per item in `src/content/news/` (see "How to add a news item") | `src/pages/news.astro` (the list) and `src/pages/news/[slug].astro` (each item's page) |
| Publications | `src/content/pages/publications.md` (the list of papers comes from the publications Sheet, see below) | `src/pages/publications.astro` |
| Contact | `src/content/pages/contact.md` | `src/pages/contact.astro` |

Other files:

| File | What it is |
| --- | --- |
| `src/layouts/Layout.astro` | Head, menu and footer for all pages |
| `src/lib/markdown.js` | The rules that place the text of a markdown file on its page |
| `src/lib/news.js` | Sorts the news items and makes each item's preview picture |
| `src/pages/rss.xml.js` | The RSS feed of the news, at `https://spacearray.org/rss.xml` |
| `src/content.config.ts` | The fields each markdown file must have at the top |
| `public/styles.css` | Colors, fonts and layout for all pages |
| `public/images/` | Images |

Files in `public/` go online as they are. For example, `public/images/photo.jpg` is at `https://spacearray.org/images/photo.jpg`.

The page addresses did not change. `src/pages/news.astro` is still at `https://spacearray.org/news.html`.

## How to change the text on a page

You only need a web browser and a GitHub account. You do not need to know HTML.

1. Open the page's text file on GitHub (see the table above), for example [`src/content/pages/science.md`](src/content/pages/science.md).

   ![The science.md file on GitHub](docs/images/edit-1-open.png)

2. Click the pencil icon (**Edit this file**). If you cannot change the repository yourself, GitHub first asks you to make your own copy: click **Fork this repository**.

   ![The pencil icon](docs/images/edit-2-pencil.png)

3. Change the words. The **Preview** tab shows how the text will look.

   ![Changing a sentence in the editor](docs/images/edit-3-change.png)

4. Click **Commit changes...** and write a short note, for example "Fix a typo on the Science page". Choose **Create a new branch**, then click **Propose changes**. On the next page, click **Create pull request**.

   ![Proposing the change](docs/images/edit-4-propose.png)

5. Eric gets the pull request. After he merges it, the change is live within a few minutes (see "How to review and merge a pull request" below).

### How a text file is laid out

The text is in the same order as on the page. This is the start of `science.md`:

```md
---
kicker: Science case
title: Science enabled by extreme angular resolution beyond Earth.
---

A future space array could extend high-resolution astronomy beyond ...

### Black holes and event-horizon science

Imaging horizons, photon rings, accretion flows, and jet-launching regions ...
```

- **Between the two `---` lines:** the small line above the heading (`kicker`) and the page heading (`title`). Change the words after the colon. Keep the field names and the `---` lines. If the words contain a colon and a space, put them in double quotes, for example `title: "Publications: papers"`. Lines that start with `#` here are notes. They do not show on the page.
- **Text above the first heading:** the intro under the page heading.
- **`## Heading`:** starts a new section.
- **`### Heading`:** a card on Home, Science and Technology. To add a card, copy a heading and its text. On other pages, it is a small heading (for example "Key themes" on SHARP).
- **`#### Heading`:** starts the box on the right of a section (SHARP, Contact, Publications).
- **A paragraph with only links:** a row of buttons (Home).

Text formatting:

| Type this | To get |
| --- | --- |
| An empty line | A new paragraph |
| `*words*` | *italic* |
| `**words**` | **bold** |
| `[words](https://example.org)` | A link. Links to other websites open in a new tab. |
| `- ` at the start of a line | A bullet point |
| `<!-- note -->` | A note that does not show on the page |

On the Team page, the cards under "Support and Contributions" are the `support` list at the top of `team.md`. To add a card, copy a block of three lines (`years`, `name`, `text`).

If a file breaks one of these rules, the build stops and names the file (see "If the site does not update after a merge"). The live site keeps the last version that worked.

## How to add a page

A new page needs a text file, a layout file and a menu link. Do all three in one branch.

1. Go to the `src/content/pages/` folder on GitHub. Click **Add file**, then **Create new file**. Give it a short name, for example `events.md`. Copy all the text of `science.md` into it, and change the words.
2. Click **Commit changes**, choose **Create a new branch**, then **Propose changes**.
3. On the repository page, switch the branch menu from `main` to your new branch. In the `src/pages/` folder, create `events.astro` the same way, with all the text of `science.astro`. Its address is then `https://spacearray.org/events.html`.
4. In `events.astro`, change two lines. The `getEntry` line names the text file (without `.md`). The `Layout` line sets the browser tab title and the menu highlight:

   ```astro
   const page = await getEntry("pages", "events");
   ```

   ```astro
   <Layout title="Events · Space Array" active="events.html">
   ```

5. Click **Commit changes** and choose **Commit directly to** your branch.
6. Open `src/layouts/Layout.astro` in the same branch and click the pencil icon. In the menu (`<nav>`), copy one link line and change it to the new page:

   ```astro
   <a class={active === "events.html" ? "active" : undefined} href={`${base}events.html`}>Events</a>
   ```

7. Click **Commit changes** and choose **Commit directly to** your branch. Then open the pull request.

The menu on every page now shows the link. The link is highlighted on the new page.

## How to add a news item

Each news item is one markdown file in `src/content/news/`. The build makes everything else from it: the card on the News page, the item's own page, its preview when someone shares the link (LinkedIn, X, Slack, email) and its entry in the RSS feed.

1. Open the `src/content/news/` folder on GitHub.
2. If the item has a photo: click **Add file**, then **Upload files**, and add the photo. Choose **Create a new branch** and click **Propose changes**. Then do step 3 in that same branch (switch the branch menu from `main` to it).
3. Click **Add file**, then **Create new file**. Give it a short name with dashes, for example `workshop-lisbon.md`. This name is the item's address: `https://spacearray.org/news/workshop-lisbon`.
4. Paste this and change it:

   ```md
   ---
   title: Workshop in Lisbon
   date: 2027-03-15
   summary: One or two sentences for link previews and the RSS feed, under 160 characters.
   image: ./workshop-lisbon.jpg
   imageAlt: The participants in front of the venue.
   ---

   The text of the news item. Leave an empty line between paragraphs.

   [A link](https://example.org)
   ```

5. Click **Commit changes** and open the pull request.
6. After the merge, share the item's own address (`https://spacearray.org/news/workshop-lisbon`), not the News page. Then the preview shows the item's title, summary and photo.

The fields at the top:

| Field | What it does |
| --- | --- |
| `title` | The heading. Needed. |
| `date` | The day, as year-month-day. The newest item comes first. The page shows it as "15 March 2027". Needed. |
| `dateLabel` | Optional. The date text to show instead, for example `November 2026`. |
| `summary` | One or two sentences, under 160 characters. Needed. The build stops if it is longer. |
| `image` | Optional. The photo, in the same folder, written as `./` and its file name. |
| `imageAlt` | What the photo shows, in a few words, for people who cannot see it. Needed with a photo. |
| `shareImage` | Optional. The picture for link previews. Without it, the build cuts the photo to 1200 x 630 pixels from its middle. Add one if that cut looks wrong, for example if it cuts off heads. |
| `draft` | Optional. `draft: true` keeps the item off the site, its page and the feed until it is ready. |

An item without a photo works too. Its link preview then shows only the title and the summary.

To change or remove an item, change or delete its file. If you delete it, its page goes away, so links to it stop working.

## How to update the Team page

The Team page updates by itself from the Sheet "Space Array: sign-ups and contact".

1. A person signs up with the form on the Contact page. Their row arrives on the Sign-ups tab with an empty Status (yellow), waiting for your decision.
2. Set Status to "Approved". The Website tab then lists them, if they agreed to be on the website.
3. The site rebuilds once a day (06:00 UTC) and adds them to the Team page. To update it at once, open the **Actions** tab, select "Deploy site to GitHub Pages", and click **Run workflow**.

How it works: the deploy workflow runs `tools/team_from_sheet.py` before each build. The script reads the Website tab (published to the web as CSV, without emails or messages) and writes `public/team.json`, sorted by last name. If the Sheet cannot be read, the site keeps the `public/team.json` in the repository, so the Team page never goes empty.

Do not edit `public/team.json` by hand. The next build overwrites it. The older script `tools/csv_to_json.py` (from the Microsoft Form export) is no longer needed.

Note: GitHub turns off a daily schedule when a public repository has had no activity for 60 days. If that happens, turn it back on from the workflow's page in the **Actions** tab.

## How to review and merge a pull request

A pull request (PR) is a proposed change. Nothing goes live until someone merges it.

1. Open the PR from the **Pull requests** tab.
2. Read the description and look at the before and after screenshots.
3. Click **Files changed** to see the exact lines that change.
4. To ask for a change, write a comment on the PR.
5. When you are happy, click **Merge pull request**, then **Confirm merge**.

To undo a merged PR, open it and click **Revert**. GitHub creates a new PR that undoes the change.

## Checks on pull requests

Every pull request runs a check called **Check the site**. It shows near the bottom of the PR page, above the merge button. The check:

- runs the Team and Publications scripts, as the deploy does,
- builds the site with the same Node version as the deploy,
- checks that every link between pages and every image points to a file that exists, including the share image of a news item,
- checks that `public/team.json` is a list of people with a name, role, affiliation and interests.

A green check means all of this worked. A red cross means something failed: click **Details**. The last lines name the page and the link, for example `index.html: link "scince.html" -- no such file`. Fix it in the same branch, and the check runs again.

Links to other websites are not checked. The check also cannot see repository settings, such as the Pages "Source" setting.

The workflow is `.github/workflows/check.yml`. The link check is `tools/check_site.py`.

## How to update the Publications page

The Publications page updates by itself from the Sheet "Space Array: publications".

1. A member submits a DOI with the publications form (linked from the Publications page). The reply arrives on the Submissions tab of the Sheet.
2. Set Status to "Approved". The Website tab then lists its DOI.
3. The next time the site builds, it looks up the title, authors, journal and year on doi.org and adds the paper to the page, newest first. To update it at once, open the **Actions** tab, select "Deploy site to GitHub Pages", and click **Run workflow**.

How it works: the deploy workflow runs `tools/publications_from_sheet.py` before each build. It reads the Website tab (published to the web as CSV, with DOIs only) and writes `data/publications.json`. Each DOI is looked up once: the answers are kept between builds, so the build stays fast as the list grows. If the Sheet cannot be read, the site keeps the file in the repository. To fix a detail that doi.org gives wrong, edit that entry in `data/publications.json` and commit it.

## If the site does not update after a merge

After each merge, GitHub builds the site. Open the **Actions** tab to see the build.

- A green check means the build worked and the live site has the change.
- A red X means the build failed. The live site does not change. It keeps the last version that built.

The site also rebuilds once a day, to pick up new approved sign-ups. A failed daily run shows in the same place and is fixed the same way.

To find the problem:

1. Click the failed run, then click **build**.
2. Look for `ERROR`. The lines near it name the file, for example `science.md:5:7` (the file, the line and the position) or `rendering /science`.
3. Fix it in a new PR. Or open the PR that caused it and click **Revert**.

Common causes: a colon in a field at the top of a markdown file (put the words in double quotes), a deleted field name or `---` line, a `{` or `}` in the text of an `.astro` file, or a deleted `</Layout>` line.

## Preview the site on your own computer

This is optional. You only need it to see a change before you open a PR.

1. Install [Node.js](https://nodejs.org) version 22.23.4 or later.
2. In the repository folder, run `npm ci` once. It installs Astro.
3. Run `npm run dev` and open http://localhost:4321 in a browser. When you save a file, the page updates.
4. Press **Ctrl+C** to stop it. If it started in the background, run `npx astro dev stop`.

To check that GitHub can build your change, run `npm run build`. It must end with `Complete!`. The built site is in `dist/`. Then run `python3 tools/check_site.py` to check its links and images, as the pull request check does.

## License

- **Code** (HTML structure, CSS, scripts): MIT License. See [LICENSE](LICENSE).
- **Content** (text and images): Creative Commons Attribution 4.0 International (CC BY 4.0). See [LICENSE-CONTENT](LICENSE-CONTENT).

Images from other sources keep their own license. Their credit lines say where they come from.
