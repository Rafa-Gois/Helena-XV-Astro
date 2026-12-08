const btn = document.querySelector<HTMLButtonElement>("#btn-copy");
const toast = document.querySelector<HTMLElement>(".pix__toast");
if (btn && toast && !btn.disabled) {
  btn.addEventListener("click", async () => {
    const chave = btn.dataset.chave || "";
    if (!chave) return;
    try {
      await navigator.clipboard.writeText(chave);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = chave;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast.textContent = "Chave copiada! ✦";
    window.setTimeout(() => {
      toast.textContent = "";
    }, 2600);
  });
}
