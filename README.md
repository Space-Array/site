# Space Array website

The public website of the Space Array Initiative: https://spacearray.org

The site is built with [Astro](https://astro.build). GitHub builds the site and publishes it after every merge to `main`, so nobody needs to run anything on their own computer. A merge goes live within a few minutes.

## Files

Each page is one file in `src/pages/`. The menu, the page head and the footer are in one shared file, `src/layouts/Layout.astro`. Change the menu there, and it changes on every page.

| File | Page |
| --- | --- |
| `src/pages/index.astro` | Home |
| `src/pages/science.astro` | Science |
| `src/pages/sharp.astro` | SHARP |
| `src/pages/technology.astro` | Technology |
| `src/pages/team.astro` | Team (the list comes from the sign-up Sheet, see below) |
| `src/pages/news.astro` | News |
| `src/pages/meetings.astro` | Meetings (the list is in `src/content/meetings.yaml`, see below) |
| `src/pages/contact.astro` | Contact |
| `src/pages/publications.astro` | Publications (the list comes from the publications Sheet, see below) |
| `src/layouts/Layout.astro` | Head, menu and footer for all pages |
| `public/styles.css` | Colors, fonts and layout for all pages |
| `public/images/` | Images |

Files in `public/` go online as they are. For example, `public/images/photo.jpg` is at `https://spacearray.org/images/photo.jpg`.

The page addresses did not change. `src/pages/news.astro` is still at `https://spacearray.org/news.html`.

## How to change the text on a page

1. Open the page's file in `src/pages/` on GitHub (see the table above) and click the pencil icon.
2. Change the text between `<main>` and `</main>`. It is normal HTML.
3. Click **Commit changes**, choose **Create a new branch**, then **Propose changes**.
4. Open the pull request and merge it (see below).

Each page file starts like this. Leave these lines as they are:

```astro
---
import Layout from "../layouts/Layout.astro";
---
<Layout title="Science · Space Array" active="science.html">
```

The last line of the file is `</Layout>`. Leave it as well.

**Curly brackets:** do not type `{` or `}` in the text. Astro reads them as code, and the build fails. Write `&#123;` for `{` and `&#125;` for `}`.

## How to add a page

A new page needs a file and a menu link.

1. Open a page in `src/pages/` on GitHub, for example `science.astro`, and copy all of its text.
2. Go to the `src/pages/` folder. Click **Add file**, then **Create new file**. Give it a short name, for example `events.astro`, and paste the text. Its address is then `https://spacearray.org/events.html`.
3. In the `<Layout ...>` line of the new file, change the title and set `active` to the new address:

   ```astro
   <Layout title="Events · Space Array" active="events.html">
   ```

4. Replace the text between `<main>` and `</main>`.
5. Click **Commit changes**, choose **Create a new branch**, then **Propose changes**.
6. Add the menu link in the same branch. On the repository page, switch the branch menu from `main` to your new branch. Open `src/layouts/Layout.astro` and click the pencil icon.
7. In the menu (`<nav>`), copy one link line and change it to the new page:

   ```astro
   <a class={active === "events.html" ? "active" : undefined} href={`${base}events.html`}>Events</a>
   ```

8. Click **Commit changes** and choose **Commit directly to** your branch. Then open the pull request and merge it.

The menu on every page now shows the link. The link is highlighted on the new page.

## How to add a news item

1. Open `src/pages/news.astro` on GitHub and click the pencil icon.
2. Copy one `<article>` block and paste it above the newest item.
3. Change the date, the title and the text.
4. Click **Commit changes**, choose **Create a new branch**, then **Propose changes**.
5. Open the pull request and merge it (see below).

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

## How to add a meeting

The Meetings page lists meetings and workshops, upcoming and past. The list is in one file, `src/content/meetings.yaml`.

1. Open `src/content/meetings.yaml` on GitHub and click the pencil icon.
2. Copy one meeting block and paste it at the top of the list. Change the values. The comments at the top of the file explain each field.
3. Click **Commit changes**, choose **Create a new branch**, then **Propose changes**.
4. Open the pull request. A check named "Check the meetings list" runs. If it fails, click **Details**: it names the meeting and the field to fix.
5. When the check is green, merge the pull request.

```yaml
- name: Space Array team meeting
  start: 2026-02-10
  end: 2026-02-12
  place: Paris, France
  link: https://example.org/meeting
  linkText: Meeting page
```

Write days as year-month-day (`2026-02-10`). `end`, `link` and `linkText` are optional. For dates that are not fixed yet, add `dateLabel: Autumn 2028` and a rough `start`.

The page sorts the meetings by date. A meeting moves from "Upcoming" to "Past" by itself the day after it ends, with the daily rebuild.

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
2. Look for `ERROR`. The lines near it name the page, for example `science.astro:19` (the file and line number) or `rendering /science`.
3. Fix it in a new PR. Or open the PR that caused it and click **Revert**.

Two common causes: a `{` or `}` in the text (see "How to change the text on a page"), or a deleted `</Layout>` line.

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
