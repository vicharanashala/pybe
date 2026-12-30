export function initializeNavigation() {
  const sidebar = document.querySelector("#course-sidebar");
  const backdrop = document.querySelector("#sidebar-backdrop");
  if (!sidebar || !backdrop) return;

  const setOpen = (open) => {
    sidebar.classList.toggle("is-open", open);
    backdrop.hidden = !open;
    document.querySelector("#menu-toggle")?.setAttribute("aria-expanded", String(open));
    document.querySelector("#menu-toggle")?.setAttribute("aria-label", open ? "Close course navigation" : "Open course navigation");
  };

  // Delegation keeps the menu working when the SPA replaces its topbar.
  document.addEventListener("click", (event) => {
    if (event.target.closest("#menu-toggle")) {
      setOpen(!sidebar.classList.contains("is-open"));
    } else if (event.target.closest("#sidebar-backdrop") || event.target.closest("[data-close-sidebar]")) {
      setOpen(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) setOpen(false);
  });
}
