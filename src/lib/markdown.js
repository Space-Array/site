// Turns the text of a page's markdown file (src/content/pages/) into the
// site's layout. The markdown is plain text; these rules place it:
//   text above the first heading   the intro at the top of the page
//   "##" heading                   starts a new section
//   "###" heading                  starts a card (on pages with cards)
//   "####" heading                 starts the box on the right of a section
//   a line with only links         a row of buttons

// Split the HTML before each heading of one level (for example "h2").
// "before" is the text above the first such heading.
export function splitBefore(html, tag) {
  const starts = [...html.matchAll(new RegExp(`<${tag}[\\s>]`, "g"))].map((m) => m.index);
  const ends = [...starts.slice(1), html.length];
  return {
    before: html.slice(0, starts.length ? starts[0] : html.length).trim(),
    parts: starts.map((start, i) => html.slice(start, ends[i]).trim()),
  };
}

// Each "###" heading and the text under it becomes a card.
// Text above the first heading becomes a card without a heading, so no text gets lost.
export function cards(html) {
  const { before, parts } = splitBefore(html, "h3");
  return [before, ...parts]
    .filter((part) => part !== "")
    .map((part) => `<article class="card">${part}</article>`)
    .join("\n    ");
}

// A "####" heading starts the box on the right. It shows as a card title.
export function sideBox(html) {
  const at = html.search(/<h4[\s>]/);
  if (at < 0) return { main: html, aside: "" };
  const aside = html.slice(at).replace(/<h4([\s>])/g, "<h3$1").replaceAll("</h4>", "</h3>");
  return { main: html.slice(0, at).trim(), aside: aside.trim() };
}

// A paragraph with only links becomes a row of buttons.
// With secondary, every button after the first gets the quieter style.
export function buttons(html, { tag = "p", secondary = false } = {}) {
  return html.replace(/<p>((?:\s*<a [^>]*>[^<]*<\/a>\s*)+)<\/p>/g, (_, links) => {
    let n = 0;
    const row = links.trim().replace(/<a /g, () =>
      n++ > 0 && secondary ? '<a class="button secondary" ' : '<a class="button" ');
    return `<${tag} class="button-row">${row}</${tag}>`;
  });
}

// The first plain paragraph gets the larger intro style.
export function lead(html) {
  return html.replace("<p>", '<p class="lead">');
}

// Links to other websites open in a new tab. Lists use the site's list style.
export function tidy(html) {
  return html
    .replace(/<a ([^>]*?)href="(https?:\/\/[^"]*)"/g, '<a $1href="$2" target="_blank"')
    .replaceAll("<ul>", '<ul class="clean">');
}
