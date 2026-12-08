const root = document.querySelector<HTMLElement>("[data-contagem]");
if (root) {
  const party = new Date(root.dataset.contagem || "");
  const cd = root.querySelector<HTMLElement>(".cd");
  const done = root.querySelector<HTMLElement>(".cd__done");
  const slots = {
    d: root.querySelector<HTMLElement>("[data-cd=d]"),
    h: root.querySelector<HTMLElement>("[data-cd=h]"),
    m: root.querySelector<HTMLElement>("[data-cd=m]"),
    s: root.querySelector<HTMLElement>("[data-cd=s]"),
  };
  const pad = (n: number) => String(n).padStart(2, "0");

  const tick = () => {
    if (!cd || !done || !slots.d || !slots.h || !slots.m || !slots.s) return;
    let t = Math.max(0, party.getTime() - Date.now());
    if (t === 0) {
      cd.hidden = true;
      done.hidden = false;
      return;
    }
    const d = Math.floor(t / 864e5);
    t -= d * 864e5;
    const h = Math.floor(t / 36e5);
    t -= h * 36e5;
    const m = Math.floor(t / 6e4);
    t -= m * 6e4;
    slots.d.textContent = String(d);
    slots.h.textContent = pad(h);
    slots.m.textContent = pad(m);
    slots.s.textContent = pad(Math.floor(t / 1e3));
    window.setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  tick();
}
