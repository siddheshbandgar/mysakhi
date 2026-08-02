import { AppLogo } from "./parts";

/**
 * The apps this page claims to work inside. Must stay in step with
 * `TOOLKITS` in lib/composio.ts, which is what the Tool Router can
 * actually reach: an app named here but missing there is a promise the
 * agent cannot keep.
 */
const WIRED = [
  { slug: "gmail", name: "Gmail" },
  { slug: "googlecalendar", name: "Calendar" },
  { slug: "notion", name: "Notion" },
  { slug: "slack", name: "Slack" },
  { slug: "github", name: "GitHub" },
  { slug: "linear", name: "Linear" },
  { slug: "googledrive", name: "Drive" },
  { slug: "googledocs", name: "Docs" },
  { slug: "googlesheets", name: "Sheets" },
  { slug: "trello", name: "Trello" },
  { slug: "instagram", name: "Instagram" },
  { slug: "linkedin", name: "LinkedIn" },
  { slug: "twitter", name: "Twitter" },
  { slug: "youtube", name: "YouTube" },
  { slug: "jira", name: "Jira" },
  { slug: "google_search_console", name: "Search Console" },
  { slug: "metaads", name: "Meta Ads" },
];

/**
 * One quiet line of logos. No chips, no borders, no badges: the row is
 * scenery, and the sentence underneath it carries the actual claim.
 */
export function AppMarquee() {
  const copy = WIRED.map(({ slug, name }) => (
    // The trailing margin, rather than a gap on the track, is what makes the
    // loop seamless: each copy of the row then measures exactly half the
    // track, so translating -50% lands on an identical frame.
    <span key={slug} className="mr-11 flex shrink-0 items-center gap-2.5">
      <AppLogo slug={slug} name={name} className="h-7 w-7" pad="p-1" />
      <span className="whitespace-nowrap text-sm text-fg-subtle">{name}</span>
    </span>
  ));

  return (
    <div className="marquee-mask overflow-hidden opacity-80">
      <div
        className="marquee-track flex"
        style={{ "--dur": "90s" } as React.CSSProperties}
      >
        <div className="flex">{copy}</div>
        {/* The second pass is the same content, so it is noise to a reader. */}
        <div className="flex" aria-hidden="true">
          {copy}
        </div>
      </div>
    </div>
  );
}
