const mb = document.querySelector<HTMLButtonElement>(".menu-btn");
const menu = document.querySelector<HTMLElement>(".menu");

function toggle(open: boolean) {
  document.body.classList.toggle("menu-open", open);
  mb?.setAttribute("aria-expanded", String(open));
  menu?.setAttribute("aria-hidden", String(!open));
}

if (mb && menu) {
  mb.addEventListener("click", () => toggle(!document.body.classList.contains("menu-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggle(false)));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggle(false);
  });
}
