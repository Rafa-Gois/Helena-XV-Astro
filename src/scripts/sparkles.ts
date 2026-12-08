const sp = document.querySelector<HTMLElement>(".sparkles");
if (sp && sp.childElementCount === 0) {
  for (let i = 0; i < 26; i++) {
    const s = document.createElement("i");
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 85}%;--t:${3 + Math.random() * 4}s;--d:${Math.random() * 5}s;transform:scale(${0.5 + Math.random()})`;
    sp.appendChild(s);
  }
}
