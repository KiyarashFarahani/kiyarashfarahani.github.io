// Only the new page gets named layers. The old page leaves as one surface.
// Never capture an ancestor of the shared project image a second time.
const parts = [
  ".hero-name span",
  ".home-subtitle",
  ".home-actions a",
  ".intro h1",
  ".intro-copy",
  "[data-postcard]",
  ".intro-actions > a",
  ".project-index > div:first-child > div",
  ".work-tile",
  ".about-page h1",
  ".about-page img",
  ".about-page p:not(li p)",
  ".about-page h2",
  ".about-page ul",
  ".about-page .bio-actions",
  ".project-page > a:first-child",
  ".project-summary > *",
  ".project-page [data-hero]",
  ".project-page section > h2",
  ".project-page section > div > button",
].join(",");

export function stagePage() {
  const elements = Array.from(document.querySelectorAll<HTMLElement>(parts));
  // Read geometry together, then write once per visible element.
  const visible = elements
    .filter((element) => {
      if (
        element.hasAttribute("data-morph") ||
        element.querySelector("[data-morph]")
      )
        return false;
      const rect = element.getBoundingClientRect();
      return rect.width && rect.bottom > 0 && rect.top < window.innerHeight;
    })
    .slice(0, 8);
  visible.forEach((element, index) => {
    element.style.viewTransitionName = "entry-" + index;
  });
  return () => {
    for (const element of visible)
      element.style.removeProperty("view-transition-name");
  };
}
