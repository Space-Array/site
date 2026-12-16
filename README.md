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
| News | `src/pages/news.astro` (text and layout in one file) | |
| Publications | `src/content/pages/publications.md` (the list of papers comes from the publications Sheet, see below) | `src/pages/publications.astro` |
| Contact | `src/content/pages/contact.md` | `src/pages/contact.astro` |

Other files:

| File | What it is |
| --- | --- |
| `src/layouts/Layout.astro` | Head, menu and footer for all pages |
| `src/lib/markdown.js` | The rules that place the text of a markdown file on its page |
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

1. Open `src/pages/news.astro` on GitHub and click the pencil icon.
2. Copy one `<article>` block and paste it above the newest item.
3. Change the date, the title and the text.
4. Click **Commit changes**, choose **Create a new branch**, then **Propose changes**.
5. Open the pull request and merge it (see below).

**Curly brackets:** `news.astro` is an `.astro` file, not markdown. Do not type `{` or `}` in its text. Astro reads them as code, and the build fails. Write `&#123;` for `{` and `&#125;` for `}`.

```html
<article class="card" style="margin-bottom:2rem;">
  <div class="kicker">10 June 2026</div>
  <h2>Title of the news item</h2>

  <p>
    Two or three sentences about the news.
  </p>
</article>
```

### Give a news item its own page

A news item with its own page shows a proper preview (title, summary and photo) when someone shares its link on LinkedIn, X, Slack or email. See `src/pages/news/simulation-working-group-sweden.astro` for an example.

1. Put the photo in `public/images/`. Also add a copy cropped to 1200 x 630 pixels for the preview.
2. Copy the example page in `src/pages/news/` and give the copy a short name, for example `my-news-item.astro`.
3. Change the title, the summary (`description`, under 160 characters), `path`, `image`, `imageAlt` and the text.
4. On the News page, link the item's title to `news/my-news-item.html`.
5. After the merge, share `https://spacearray.org/news/my-news-item.html`, not the News page.

## How to update the Team page

The Team page updates by itself from the Sheet "Space Array: sign-ups and contact".

1. A person signs up with the form on the Contact page. Their row arrives on the Sign-ups tab with an empty Status (yellow), waiting for your decision.
2. Set Status to "Approved". The Website tab then lists them, if they agreed to be on the website.
3. The site rebuilds once a day (06:00 UTC) and adds them to the Team page. To update it at once, open the **Actions** tab, select "Deploy site to GitHub Pages", and click **Run workflow**.

How it works: the deploy workflow runs `tools/team_from_sheet.py` before each build. The script reads the Website tab (published to the web as CSV, without emails or messages) and writes `public/team.json`, sorted by the Last name column of the Sign-ups tab. If the Sheet cannot be read, the site keeps the `public/team.json` in the repository, so the Team page never goes empty.

If a person sorts under the wrong letter, fix their Last name cell on the Sign-ups tab. For a Spanish name, put both surnames there (First name "Guifré", Last name "Molera Calvés"), so the name sorts under the first surname.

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

Common causes: a colon in a field at the top of a markdown file (put the words in double quotes), a deleted field name or `---` line, a `{` or `}` in the text of an `.astro` file such as `news.astro`, or a deleted `</Layout>` line.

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
