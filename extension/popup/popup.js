(async function () {
  "use strict";
  const store = browser.storage.local;
  const settings = Object.assign({}, HESTIA_DEFAULTS, await store.get(HESTIA_DEFAULTS));
  const grid = document.getElementById("grid");

  for (const img of HESTIA_IMAGES) {
    const b = document.createElement("button");
    b.className = "tile";
    b.dataset.id = img.id;
    b.setAttribute("role", "radio");
    b.title = img.name;
    b.innerHTML = '<span class="thumb"></span><span class="label"></span>';
    b.querySelector(".thumb").style.backgroundImage = `url("../${img.file}")`;
    b.querySelector(".label").textContent = img.name;
    grid.appendChild(b);
  }

  function paintTiles() {
    for (const t of grid.querySelectorAll(".tile")) {
      const on = t.dataset.id === settings.image;
      t.classList.toggle("selected", on);
      t.setAttribute("aria-checked", on);
    }
  }

  grid.addEventListener("click", (e) => {
    const t = e.target.closest(".tile");
    if (!t) return;
    settings.image = t.dataset.id;
    store.set({ image: settings.image });
    paintTiles();
  });

  for (const key of ["home", "results", "favicon", "fade", "noAI", "noAIMode"]) {
    const el = document.getElementById(key);
    el.checked = !!settings[key];
    el.addEventListener("change", () => store.set({ [key]: el.checked }));
  }

  const scale = document.getElementById("scale");
  const out = document.getElementById("scaleOut");
  scale.value = settings.scale;
  out.textContent = settings.scale + "%";
  scale.addEventListener("input", () => {
    out.textContent = scale.value + "%";
    store.set({ scale: Number(scale.value) });
  });

  paintTiles();
})();
