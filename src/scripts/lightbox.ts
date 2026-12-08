const lb = document.querySelector<HTMLElement>(".lightbox");
const lbImg = lb?.querySelector("img");
if (lb && lbImg) {
  document.querySelectorAll<HTMLElement>(".g").forEach((figure) => {
    figure.addEventListener("click", () => {
      const im = figure.querySelector("img");
      if (!im) return;
      lbImg.src = im.currentSrc || im.src;
      lbImg.alt = im.alt;
      lb.hidden = false;
    });
  });
  lb.addEventListener("click", (e) => {
    if (e.target !== lbImg) lb.hidden = true;
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") lb.hidden = true;
  });
}
