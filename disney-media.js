/**
 * DISNEY IMAGE SETTINGS — edit the nine entries below to replace the visuals.
 *
 * 1. Upload an approved JPG, PNG, WebP, GIF, or SVG to assets/images/disney/.
 * 2. Set that slot's src to its project-root-relative path, e.g.
 *      src: "assets/images/disney/guest-journey.png"
 * 3. Describe the real image in alt. Run `node scripts/build-pages.mjs`, then
 *    commit the image, this file, and the updated Disney HTML to GitHub.
 *
 * An empty src keeps the current code-drawn placeholder. No upload backend is
 * needed: files live in your repository and are served directly by GitHub Pages.
 * hero controls BOTH the homepage Disney card and the Disney page's hero.
 * fit/position control the fixed homepage card: "contain" shows the whole image,
 * "cover" crops to fill it, and position aligns that crop (e.g. "center top").
 * Dedicated-page images, including the hero, retain their natural aspect ratio.
 * See MEDIA-GUIDE.md for the complete media map and GitHub upload instructions.
 */
export const disneyMedia = {
  // Featured graphic: homepage card + top of case-studies/media-operations-disney/.
  hero: {
    src: "",
    alt: "Legacy and custom SDKs consolidated into one Disney Identity SDK",
    fit: "contain",
    position: "center"
  },
  // The Challenge: the second login wall in the guest journey.
  journey: {
    src: "",
    alt: "Guest journey showing a second login between two Disney experiences",
    fit: "contain",
    position: "center"
  },
  // Defining the Problem: the three migration cohorts.
  cohorts: {
    src: "",
    alt: "Three migration cohorts sequenced by traffic and complexity",
    fit: "contain",
    position: "center"
  },
  // The MVP: management migration tracker and feature parity tracker.
  trackers: {
    src: "",
    alt: "Redacted management migration tracker and feature parity tracker",
    fit: "contain",
    position: "center"
  },
  // The MVP / Self-serve documentation: hub before-and-after or overview page.
  documentation: {
    src: "",
    alt: "Documentation hub navigation before and after reorganization",
    fit: "contain",
    position: "center"
  },
  // The MVP / Automation: intake through launch-channel creation.
  automation: {
    src: "",
    alt: "Automated workflow from intake form through approvals and launch",
    fit: "contain",
    position: "center"
  },
  // The MVP / Fixing the tool itself: configuration flow before-and-after.
  configuration: {
    src: "",
    alt: "SDK configuration flow before and after UX improvements",
    fit: "contain",
    position: "center"
  },
  // The MVP / Leading Without Authority: stakeholder map.
  stakeholders: {
    src: "",
    alt: "Program operations connected to customer teams and cross-functional stakeholders",
    fit: "contain",
    position: "center"
  },
  // Impact: results banner or approved launch tiles.
  impact: {
    src: "",
    alt: "Migration results: 100 percent migrated, approvals under five days, 98 percent issue-free launches",
    fit: "contain",
    position: "center"
  }
};

/**
 * Original HTML/CSS artwork from the latest GitHub Disney page.
 * These are illustrations drawn by styles.css (.case-placeholder*), NOT image
 * files. Keep them here so the homepage and case study cannot drift apart.
 * You normally only need to edit src/alt above, not these fallback templates.
 */
const placeholders = {
  hero: `<div class="case-placeholder case-placeholder--identity" role="img" aria-label="Illustration of legacy and custom SDKs consolidated into one Disney Identity SDK">
  <div class="case-placeholder__legacy"><span>Legacy &amp; custom SDKs</span><i></i><i></i><i></i><i></i></div>
  <div class="case-placeholder__arrow" aria-hidden="true">→</div>
  <div class="case-placeholder__unified"><span>One Identity SDK</span><i></i></div>
</div>`,
  journey: `<div class="case-placeholder case-placeholder--journey" role="img" aria-label="Placeholder for a user journey sketch"><span>Experience A</span><i></i><b>Second login wall</b><i></i><span>Experience B</span></div>`,
  cohorts: `<div class="case-placeholder case-placeholder--cohorts" role="img" aria-label="Placeholder for a three-tier migration cohort diagram"><span>Cohort 1<br><small>high traffic · high complexity</small></span><span>Cohort 2<br><small>active teams · moderate traffic</small></span><span>Cohort 3<br><small>small traffic · outreach</small></span></div>`,
  trackers: `<div class="case-placeholder case-placeholder--trackers" role="img" aria-label="Placeholder for redacted tracker screenshots"><span>Management migration tracker</span><span>Feature parity tracker</span></div>`,
  documentation: `<div class="case-placeholder case-placeholder--docs" role="img" aria-label="Placeholder for documentation hub before and after"><span>Before</span><i></i><span>After</span></div>`,
  automation: `<div class="case-placeholder case-placeholder--flow" role="img" aria-label="Placeholder for an intake to launch automation flow"><span>Intake form</span><i>→</i><span>Auto ticket</span><i>→</i><span>Engineer assigned</span><i>→</i><span>Approvals routed</span><i>→</i><span>Launch channel</span></div>`,
  configuration: `<div class="case-placeholder case-placeholder--config" role="img" aria-label="Placeholder for configuration flow before and after"><span>Before<br><small>More steps · more errors</small></span><i>→</i><span>After<br><small>Clearer requirements · faster approvals</small></span></div>`,
  stakeholders: `<div class="case-placeholder case-placeholder--map" role="img" aria-label="Placeholder for stakeholder map"><span>Customer teams</span><span>Engineering</span><b>Program<br>operations</b><span>Product</span><span>Security, privacy<br>&amp; branding</span><span>Leadership</span></div>`,
  impact: `<div class="case-placeholder case-placeholder--impact" role="img" aria-label="Placeholder for results banner"><strong>100%</strong><strong>2 weeks → &lt;5 days</strong><strong>98%</strong></div>`
};

// Protect HTML attributes when inserting editable paths and alternative text.
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
}[char]));

/** Return the original placeholder; also used if a configured image fails to load. */
export function renderDisneyPlaceholder(slot) {
  if (!Object.hasOwn(placeholders, slot)) throw new Error(`Unknown Disney media slot: ${slot}`);
  return placeholders[slot];
}

/**
 * Shared by main.js (browser) and scripts/build-pages.mjs (static HTML).
 * base is "" on Home and "../../" on nested detail pages. Resolve paths from
 * the current page without leading slashes so GitHub project sites also work.
 * Hero images load eagerly on the case-study page; inline screenshots load lazily.
 */
export function renderDisneyMedia(slot, base = "", { eager = false } = {}) {
  if (!Object.hasOwn(disneyMedia, slot)) throw new Error(`Unknown Disney media slot: ${slot}`);
  const media = disneyMedia[slot];
  if (!media.src.trim()) return renderDisneyPlaceholder(slot);
  const fit = media.fit === "cover" ? "cover" : "contain";
  // Limit CSS positions to words, numbers, percentages and spaces (no declarations).
  const position = /^[a-z0-9.%\s-]+$/i.test(media.position || "") ? media.position : "center";
  return `<img class="case-study__uploaded-image" src="${escapeHtml(`${base}${media.src}`)}" alt="${escapeHtml(media.alt)}" style="object-fit: ${fit}; object-position: ${escapeHtml(position)}" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
}
