(() => {
  const gallery = document.getElementById("gallery");
  const lb = document.getElementById("lightbox");
  const lbImg = lb.querySelector(".lb-img");
  const lbCaption = lb.querySelector(".lb-caption");
  const lbDate = lb.querySelector(".lb-date");
  const lbCount = lb.querySelector(".lb-count");
  const lbPrev = lb.querySelector(".lb-prev");
  const lbNext = lb.querySelector(".lb-next");
  const lbClose = lb.querySelector(".lb-close");

  let list = [];
  let index = 0;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function formatDate(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  }

  function showMessage(title, detail) {
    const box = el("div", "message");
    box.append(el("strong", "", title));
    const p = el("p");
    p.innerHTML = detail;
    box.append(p);
    gallery.replaceChildren(box);
  }

  // ---------- gallery ----------

  function render(albums) {
    const filled = albums.filter((a) => a.photos && a.photos.length);
    if (!filled.length) {
      showMessage("No photos yet", "Add some pictures to the <code>photos/</code> folder and push.");
      return;
    }

    for (const album of filled) {
      const section = el("section", "album");
      if (album.name) section.append(el("h2", "album-title", album.name));

      const grid = el("div", "grid");
      album.photos.forEach((photo, i) => grid.append(tile(album.photos, photo, i)));
      section.append(grid);
      gallery.append(section);
    }
  }

  function tile(photos, photo, i) {
    const ratio = photo.w && photo.h ? photo.w / photo.h : 1;
    const btn = el("button", "tile");
    btn.type = "button";
    btn.style.setProperty("--ar", ratio);
    btn.style.flexGrow = ratio;
    btn.setAttribute("aria-label", photo.caption || `Open photo ${i + 1}`);

    const img = new Image();
    img.alt = photo.caption || "";
    img.loading = "lazy";
    img.decoding = "async";
    if (photo.w && photo.h) {
      img.width = photo.w;
      img.height = photo.h;
    }
    img.addEventListener("load", () => btn.classList.add("loaded"), { once: true });
    img.addEventListener("error", () => btn.classList.add("loaded"), { once: true });
    img.src = photo.thumb || photo.src;
    btn.append(img);

    const label = photo.caption || formatDate(photo.date);
    if (label) btn.append(el("span", "tile-caption", label));

    btn.addEventListener("click", () => openViewer(photos, i));
    return btn;
  }

  // ---------- lightbox ----------

  function openViewer(photos, i) {
    list = photos;
    index = i;
    const single = list.length < 2;
    lbPrev.hidden = single;
    lbNext.hidden = single;
    showCurrent();
    lb.showModal();
  }

  function showCurrent() {
    const photo = list[index];
    lbImg.classList.remove("ready");
    lbImg.onload = () => lbImg.classList.add("ready");
    lbImg.src = photo.src;
    lbImg.alt = photo.caption || "";
    lbCaption.textContent = photo.caption || "";
    lbDate.textContent = formatDate(photo.date);
    lbCount.textContent = `${index + 1} / ${list.length}`;

    // Warm up the neighbours so arrowing through feels instant.
    for (const offset of [1, -1]) {
      const next = list[(index + offset + list.length) % list.length];
      if (next) new Image().src = next.src;
    }
  }

  function step(delta) {
    if (list.length < 2) return;
    index = (index + delta + list.length) % list.length;
    showCurrent();
  }

  lbPrev.addEventListener("click", () => step(-1));
  lbNext.addEventListener("click", () => step(1));
  lbClose.addEventListener("click", () => lb.close());

  // Click on the dark area (not the photo or buttons) closes the viewer.
  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target.classList.contains("lb-stage")) lb.close();
  });

  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  });

  let touchX = null;
  lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });

  // ---------- load ----------

  fetch("photos.json", { cache: "no-cache" })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => render(data.albums || []))
    .catch(() => {
      showMessage(
        "Couldn't load the photo list",
        "<code>photos.json</code> is generated when the site is built. " +
          "To preview on your computer, see the README."
      );
    });
})();
