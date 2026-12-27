/**
 * Shared browser enhancements. content.js owns cards/copy/gallery/portrait;
 * disney-media.js owns Disney images and fallback drawings; styles.css owns
 * layout and animation. HTML files load this as type="module" over HTTP.
 */
import { site, aboutGallery, projects, caseStudies, posts, findBySlug, featuredCases, featuredPosts } from "./content.js";
import { renderDisneyMedia, renderDisneyPlaceholder } from "./disney-media.js";

// data-base is empty on Home/About and "../../" on nested detail pages.
// Data paths are project-root-relative so GitHub Pages subdirectories work.
const body = document.body;
const base = body.dataset.base || "";
const isPreview = window.location.hostname.endsWith("manus.computer");
const escapeHtml = (value = "") => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;" }[char]));
const route = (path) => `${base}${path}`;
const imageSource = (media) => (isPreview && media.previewSrc ? media.previewSrc : route(media.src || ""));

/** Render content.js media: art = CSS drawing (no image file), image/gif = src,
 * embed = trusted raw embedHtml only. Disney uses the same manifest/renderer as
 * the case-study hero. Optional previewSrc applies only in Manus preview.
 */
function artMedia(media, className = "") {
  if (!media) return "";
  if (media.type === "disney") {
    const slot = media.slot || "hero";
    return `<div class="disney-card-media ${className}" data-disney-media="${escapeHtml(slot)}">${renderDisneyMedia(slot, base)}</div>`;
  }
  if (media.type === "embed") {
    return `<div class="media-embed ${className}">${media.embedHtml || "<p>Add trusted HTML embed code in content.js.</p>"}</div>`;
  }
  if (media.type === "art") {
    return `<div class="artboard artboard--${escapeHtml(media.theme || "score")} ${className}" role="img" aria-label="${escapeHtml(media.label || "Editorial placeholder artwork")}"><span class="artboard__sun"></span><span class="artboard__bar"></span><span class="artboard__disc"></span><span class="artboard__caption">${escapeHtml(media.label || "Replace with image, GIF, or embed")}</span></div>`;
  }
  const kind = media.type === "gif" ? "media--gif" : "";
  return `<figure class="media-image ${kind} ${className}"><img src="${escapeHtml(imageSource(media))}" alt="${escapeHtml(media.alt || "Portfolio media")}" loading="lazy"></figure>`;
}

/** Fill shared header/footer hooks. Logo: assets/logo.svg; footer copy/socials:
 * content.js site. Desktop and mobile navigation share one list. Footer orbit
 * artwork is CSS, not a source image; copyright year updates automatically.
 */
function chrome() {
  const header = document.querySelector("[data-site-header]");
  const footer = document.querySelector("[data-site-footer]");
  const nav = [
    ["Home", "index.html"],
    ["About", "about.html"],
    ["Contact", "mailto:sylvia@bloomvisually.com"]
  ];
  const navHref = (href) => href.includes(":") ? href : `${base}${href}`;
  const navLinks = nav.map(([label, href]) => `<a href="${navHref(href)}">${label}</a>`).join("");
  if (header) header.innerHTML = `
    <a class="brand" href="${base}index.html" aria-label="Sylvia Produces home">
      <img class="brand__mark" src="${base}assets/logo.svg" alt="">
      <span>SYLVIA<br>PRODUCES</span>
    </a>
    <nav class="nav nav--desktop" aria-label="Primary">${navLinks}</nav>
    <button class="menu-button" aria-expanded="false" aria-controls="site-menu" type="button"><span>Menu</span><i></i></button>
    <div class="menu-overlay" id="site-menu" aria-hidden="true" inert>
      <div class="menu-overlay__top"><span>Navigation</span><span>01–03</span></div>
      <nav class="menu-overlay__links" aria-label="Mobile">${nav.map(([label, href], index) => `<a href="${navHref(href)}"><em>0${index + 1}</em>${label}</a>`).join("")}</nav>
      <a class="menu-overlay__contact" href="mailto:${site.email}">Let’s make something happen <span>↗</span></a>
    </div>`;
  if (footer) footer.innerHTML = `
    <div class="footer__orbit" aria-hidden="true"><span>LET’S WORK TOGETHER · LET’S WORK TOGETHER · </span></div>
    <div class="footer__grid">
      <div><p class="eyebrow">My Superpowers</p><p class="footer__availability">Operations & Production</p></div>
      <div><p class="eyebrow">Based in</p><p>${site.location}</p></div>
      <div><p class="eyebrow">Find Sylvia</p><div class="footer__links">${site.social.map((item) => `<a href="${item.href}" target="${item.href.startsWith("http") ? "_blank" : "_self"}" rel="noreferrer">${item.label} ↗</a>`).join("")}</div></div>
    </div>
    <div class="footer__bottom"><span>© ${new Date().getFullYear()} Sylvia Produces</span><a href="#top">Back to top ↑</a></div>`;
}

// Build one linked homepage card from its content.js record and media settings.
function card(item, type) {
  // Projects carry an external url: open it in a new tab instead of a page on this site.
  const external = Boolean(item.url);
  const href = external ? item.url : route(item.path);
  const linkAttrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
  const newTabNote = external ? '<span class="visually-hidden"> (opens in a new tab)</span>' : "";
  return `<article class="work-card reveal reveal--card">
      ${artMedia(item.media, "work-card__media")}
      <div class="work-card__meta"><span>${escapeHtml(item.eyebrow || item.category || type)}</span><span>${escapeHtml(item.year || item.date || "")}</span></div>
      <h3><a href="${escapeHtml(href)}"${linkAttrs} class="work-card__link">${escapeHtml(item.title)}${newTabNote}</a></h3>
      <p>${escapeHtml(item.summary || item.deck || "")}</p>
      <span class="read-link">${escapeHtml(item.linkLabel || `${external ? "Visit" : "View"} ${type}`)} <b aria-hidden="true">↗</b></span>
  </article>`;
}

// Populate only the collection hooks present on this HTML page.
// data-limit="all" bypasses the first-three helpers exported by content.js.
function renderCollections() {
  const caseGrid = document.querySelector("[data-case-grid]");
  const projectGrid = document.querySelector("[data-project-grid]");
  const postGrid = document.querySelector("[data-post-grid]");
  if (caseGrid) caseGrid.innerHTML = (body.dataset.limit === "all" ? caseStudies : featuredCases()).map((item) => card(item, "case study")).join("");
  if (projectGrid) projectGrid.innerHTML = projects.map((item) => card(item, "project")).join("");
  if (postGrid) postGrid.innerHTML = (body.dataset.limit === "all" ? posts : featuredPosts()).map((item) => card(item, "article")).join("");
}

// Eight square About photos: content.js aboutGallery -> assets/images/about-gallery/.
// The two top portraits are authored directly in about.html, not in this gallery.
function renderAboutGallery() {
  const gallery = document.querySelector("[data-about-gallery]");
  if (!gallery) return;
  gallery.innerHTML = aboutGallery.map((item, index) => `<figure class="about-gallery__item about-gallery__item--${index + 1}"><img src="${escapeHtml(route(item.src))}" alt="${escapeHtml(item.alt)}" loading="lazy"><figcaption>${escapeHtml(item.label)}</figcaption></figure>`).join("");
}

// Convert [label, value] pairs into the generated detail page's sidebar facts.
function factList(facts = []) {
  return `<dl class="facts">${facts.map(([term, value]) => `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>`;
}

/** Enhance generated detail pages using data-detail-type and data-slug.
 * Their initial readable HTML comes from scripts/build-pages.mjs. Disney has
 * NO data-detail-root hook, so this function never replaces its authored story.
 */
function renderDetail() {
  const root = document.querySelector("[data-detail-root]");
  if (!root) return;
  const collection = body.dataset.detailType === "post" ? posts : body.dataset.detailType === "project" ? projects : caseStudies;
  const record = findBySlug(collection, body.dataset.slug);
  if (!record) {
    root.innerHTML = `<section class="not-found"><p class="eyebrow">Not found</p><h1>This page wandered off set.</h1><a class="button" href="${base}index.html#work">Return to the portfolio</a></section>`;
    return;
  }
  const isPost = body.dataset.detailType === "post";
  const facts = record.facts || [["Role", record.role], ["Year", record.year], ["Scope", (record.tags || []).join(" · ")]];
  const content = isPost
    ? `<div class="article-body">${record.body.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}</div>`
    : `<div class="detail-sections">${record.sections.map((section, index) => `<section class="detail-section reveal"><span class="detail-section__number">0${index + 1}</span><div><h2>${escapeHtml(section.heading)}</h2><p>${escapeHtml(section.body)}</p></div></section>`).join("")}</div>
       <section class="outcomes reveal"><p class="eyebrow">Production notes</p><h2>Made to give the next decision a clear place to land.</h2><ul>${record.outcomes.map((item) => `<li>${escapeHtml(item)} <span>↗</span></li>`).join("")}</ul></section>`;
  const backHref = isPost ? "index.html#writing" : "index.html#work";
  root.innerHTML = `<article class="detail">
    <a class="back-link" href="${base}${backHref}">← Back to ${isPost ? "writing" : "portfolio"}</a>
    <header class="detail-hero reveal"><p class="eyebrow">${escapeHtml(record.eyebrow || record.category || "Writing")}</p><h1>${escapeHtml(record.title)}</h1><p class="detail-hero__deck">${escapeHtml(record.deck || record.summary || record.intro || "")}</p><div class="detail-hero__meta"><span>${escapeHtml(record.role || record.category || "Sylvia Produces")}</span><span>${escapeHtml(record.year || record.date)}</span><span>${escapeHtml(record.readTime || (record.tags || []).join(" · "))}</span></div></header>
    ${artMedia(record.media, "detail-media reveal")}
    <div class="detail-layout"><aside>${factList(facts)}</aside><div><p class="detail-intro">${escapeHtml(record.intro || "")}</p>${content}</div></div>
  </article>`;
}

/** Refresh Disney wrappers from disney-media.js, leaving story/captions intact.
 * A missing or misspelled upload falls back to the original drawing. Fix its src
 * in the manifest when the browser console reports a failed image load.
 */
function setupDisneyMedia() {
  document.querySelectorAll("[data-disney-media]").forEach((container) => {
    const slot = container.dataset.disneyMedia;
    const eager = body.dataset.page === "disney-case" && slot === "hero";
    container.innerHTML = renderDisneyMedia(slot, base, { eager });
    const image = container.querySelector("img");
    if (!image) return;
    const showFallback = () => {
      console.warn(`Disney ${slot} image could not load. Check its src in disney-media.js.`);
      container.innerHTML = renderDisneyPlaceholder(slot);
    };
    image.addEventListener("error", showFallback, { once: true });
    // A cached failed request may finish before the listener is attached.
    if (image.complete && image.naturalWidth === 0) showFallback();
  });
}

// Mobile overlay: update ARIA state, lock background scrolling, and support Escape.
function setupMenu() {
  const button = document.querySelector(".menu-button");
  const menu = document.querySelector(".menu-overlay");
  if (!button || !menu) return;
  const setOpen = (open) => {
    document.documentElement.classList.toggle("menu-is-open", open);
    button.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
    menu.inert = !open;
    if (open) menu.querySelector("a")?.focus();
    else button.focus();
  };
  button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (event) => { if (event.target.matches("a")) setOpen(false); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") setOpen(false); });
}

// Reveal each .reveal once on entering the viewport. Reduced-motion users see
// everything at once; reveal distance/timing is defined in styles.css.
function setupReveals() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { items.forEach((item) => item.classList.add("is-visible")); return; }
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } }), { threshold: 0.12 });
  items.forEach((item) => observer.observe(item));
}

// Homepage portrait, NOT Disney hero: content.js site.heroMedia.
// The initial image fallback and visible hero text are authored in index.html.
function setupHeroMedia() {
  const heroImage = document.querySelector("[data-hero-image]");
  if (!heroImage) return;
  const { srcset, sizes } = site.heroMedia;
  if (srcset) {
    heroImage.sizes = sizes || "100vw";
    heroImage.srcset = srcset.split(",").map((entry) => route(entry.trim())).join(", ");
  } else heroImage.removeAttribute("srcset");
  heroImage.src = imageSource(site.heroMedia);
  heroImage.alt = site.heroMedia.alt;
}

// One Disney TOC serves desktop and mobile through CSS. Both Discovery content
// sections highlight the same Discovery link; leadership remains inside The MVP.
function setupCaseStudyNavigation() {
  const toc = document.querySelector("[data-case-toc]");
  const sections = [...document.querySelectorAll("[data-case-section]")];
  if (!toc || !sections.length) return;
  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const setActive = (id) => links.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${id === "discovery" ? "challenge" : id}`));
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) setActive(entry.target.id);
  }), { rootMargin: "-22% 0px -66% 0px", threshold: 0.01 });
  sections.forEach((section) => observer.observe(section));
}

// Render first; bind interactions/observers only after their elements exist.
chrome();
setupHeroMedia();
renderCollections();
renderAboutGallery();
renderDetail();
setupDisneyMedia();
setupMenu();
setupReveals();
setupCaseStudyNavigation();

// Visitor analytics. Loaded from here so rebuilding the pages keeps it.
document.head.append(Object.assign(document.createElement('script'), {
  async: true,
  src: 'https://sylviaproduces.github.io/website-monitor/assets/track.js'
}));
