(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const FLOATY_EMOJI = ["💖", "💕", "🌸", "✨", "🧸", "🍼", "🦕", "🥬", "🎈", "⭐", "🌈", "🐣"];
  const LOVE_EMOJI = ["💖", "💕", "✨", "🌸", "💗"];
  const PARTY_EMOJI = ["🎉", "✨", "💖", "🎈", "⭐"];
  const TAPE_COLOURS = ["#ffd6e0", "#c9f0e6", "#fff1a8", "#d7e3ff", "#ffe0c2", "#e8d7ff"];

  const gallery = document.getElementById("gallery");
  const lb = document.getElementById("lightbox");
  const lbCard = lb.querySelector(".lb-card");
  const lbImg = lb.querySelector(".lb-img");
  const lbCaption = lb.querySelector(".lb-caption");
  const lbDate = lb.querySelector(".lb-date");
  const lbCount = lb.querySelector(".lb-count");
  const lbHeart = lb.querySelector(".lb-heart");
  const bigHeart = lb.querySelector(".big-heart");
  const lbPrev = lb.querySelector(".lb-prev");
  const lbNext = lb.querySelector(".lb-next");
  const lbClose = lb.querySelector(".lb-close");

  const albums = []; // { photos, grid, cards: Map<photo, element> }
  let current = null;
  let index = 0;

  // ---------- little helpers ----------

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function toDate(iso) {
    if (!iso) return null;
    const [y, m, d] = iso.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function shortDate(iso) {
    const date = toDate(iso);
    return date ? date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";
  }

  function longDate(iso) {
    const date = toDate(iso);
    return date
      ? date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      : "";
  }

  function restartAnimation(node, className) {
    node.classList.remove(className);
    void node.offsetWidth; // force a reflow so the animation plays again
    node.classList.add(className);
  }

  function centreOf(node) {
    const r = node.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  // ---------- favourites (saved on this device) ----------

  const FAV_KEY = "sayangku:favourites";
  let favourites;
  try {
    favourites = new Set(JSON.parse(localStorage.getItem(FAV_KEY) || "[]"));
  } catch {
    favourites = new Set();
  }

  function saveFavourites() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...favourites]));
    } catch {
      /* private browsing etc. - hearts just won't persist */
    }
  }

  // ---------- emoji bursts ----------

  function burst(x, y, count = 10, emoji = LOVE_EMOJI) {
    if (reduceMotion) return;
    const host = lb.open ? lb : document.body; // the open dialog sits above the page
    for (let i = 0; i < count; i++) {
      const bit = el("span", "burst", pick(emoji));
      const angle = rand(0, Math.PI * 2);
      const distance = rand(50, 140);
      bit.style.left = `${x}px`;
      bit.style.top = `${y}px`;
      bit.style.fontSize = `${rand(14, 30)}px`;
      bit.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      bit.style.setProperty("--dy", `${Math.sin(angle) * distance - 40}px`);
      bit.style.setProperty("--rot", `${rand(-120, 120)}deg`);
      bit.addEventListener("animationend", () => bit.remove(), { once: true });
      host.append(bit);
    }
  }

  // ---------- header ----------

  function bouncyTitle() {
    const title = document.querySelector(".title");
    const text = title.textContent.trim();
    title.setAttribute("aria-label", text);
    title.textContent = "";
    [...text].forEach((ch, i) => {
      const letter = el("span", "letter", ch);
      letter.setAttribute("aria-hidden", "true");
      letter.style.setProperty("--i", i);
      const boing = () => {
        if (reduceMotion) return;
        letter.animate(
          [
            { transform: "translateY(0) scale(1)" },
            { transform: "translateY(-28px) scale(1.25, 0.85) rotate(-12deg)" },
            { transform: "translateY(0) scale(0.9, 1.1)" },
            { transform: "translateY(0) scale(1)" },
          ],
          { duration: 600, easing: "ease-out", composite: "add" }
        );
      };
      letter.addEventListener("mouseenter", boing);
      letter.addEventListener("click", (e) => {
        boing();
        burst(e.clientX, e.clientY, 6);
      });
      title.append(letter);
    });
  }

  function floaties() {
    if (reduceMotion) return;
    const layer = document.querySelector(".floaties");
    const count = innerWidth < 640 ? 9 : 16;
    for (let i = 0; i < count; i++) {
      const rise = rand(16, 30);
      const floaty = el("span", "floaty", pick(FLOATY_EMOJI));
      floaty.style.left = `${rand(0, 100)}%`;
      floaty.style.fontSize = `${rand(18, 36)}px`;
      floaty.style.animationDuration = `${rise}s, ${rand(2.5, 5)}s`;
      floaty.style.animationDelay = `${-rand(0, rise)}s, 0s`;
      layer.append(floaty);
    }
  }

  // ---------- the board ----------

  const revealer =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const card = entry.target;
              card.classList.add("in");
              card.addEventListener("animationend", () => card.classList.add("landed"), { once: true });
              revealer.unobserve(card);
            }
          },
          { rootMargin: "0px 0px -40px 0px" }
        )
      : null;

  function showMessage(icon, title, detail) {
    const box = el("div", "message");
    box.append(el("span", "big", icon), el("strong", "", title));
    const p = el("p");
    p.innerHTML = detail;
    box.append(p);
    gallery.replaceChildren(box);
  }

  function render(data) {
    const filled = (data.albums || []).filter((a) => a.photos && a.photos.length);
    if (!filled.length) {
      showMessage("📷", "No photos yet", "Add some pictures to the <code>photos/</code> folder and push.");
      return;
    }

    for (const album of filled) {
      const section = el("section", "album");
      if (album.name) section.append(el("h2", "album-title", album.name));

      const state = { photos: [...album.photos], grid: el("div", "board"), cards: new Map() };
      state.photos.forEach((photo, i) => {
        const card = polaroid(photo, state, i);
        state.cards.set(photo, card);
        state.grid.append(card);
        if (revealer) revealer.observe(card);
        else card.classList.add("in");
      });

      section.append(state.grid);
      gallery.append(section);
      albums.push(state);
    }
  }

  function polaroid(photo, state, i) {
    const card = el("button", "polaroid");
    card.type = "button";
    card.style.setProperty("--tilt", `${rand(-4, 4).toFixed(1)}deg`);
    card.style.setProperty("--tape", pick(TAPE_COLOURS));
    card.style.setProperty("--tape-tilt", `${rand(-9, 9).toFixed(1)}deg`);
    card.style.setProperty("--delay", `${(i % 6) * 80}ms`);
    card.classList.toggle("fav", favourites.has(photo.src));

    const label = photo.caption || shortDate(photo.date);
    card.setAttribute("aria-label", label ? `Open photo: ${label}` : `Open photo ${i + 1}`);

    const frame = el("span", "frame");
    const img = new Image();
    img.alt = photo.caption || "";
    img.loading = "lazy";
    img.decoding = "async";
    const done = () => img.classList.add("loaded");
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
    img.src = photo.thumb || photo.src;
    frame.append(img);

    card.append(frame, el("span", "label", label || pick(["💕", "✨", "🌸", "🥰"])), el("span", "sticker", "💖"));

    card.addEventListener("click", (e) => {
      const [x, y] = e.detail === 0 ? centreOf(card) : [e.clientX, e.clientY];
      burst(x, y, 8);
      openViewer(state, state.photos.indexOf(photo));
    });
    return card;
  }

  // ---------- toolbar ----------

  function shuffle(e) {
    const button = e.currentTarget;
    restartAnimation(button, "spin");
    burst(...centreOf(button), 10, ["🔀", "✨", "🌀", "💫"]);

    for (const state of albums) {
      const before = new Map([...state.cards].map(([p, card]) => [p, card.getBoundingClientRect()]));

      for (let i = state.photos.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [state.photos[i], state.photos[j]] = [state.photos[j], state.photos[i]];
      }
      state.photos.forEach((photo) => state.grid.append(state.cards.get(photo)));

      for (const [photo, card] of state.cards) {
        const tilt = `${rand(-4, 4).toFixed(1)}deg`;
        card.style.setProperty("--tilt", tilt);
        if (reduceMotion) continue;
        const from = before.get(photo);
        const to = card.getBoundingClientRect();
        card.animate(
          [
            { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) rotate(${rand(-25, 25)}deg) scale(0.9)` },
            { transform: `rotate(${tilt})` },
          ],
          { duration: rand(550, 850), easing: "cubic-bezier(0.34, 1.4, 0.64, 1)" }
        );
      }
    }
  }

  function surprise(e) {
    const all = albums.flatMap((state) => state.photos.map((photo) => [state, photo]));
    if (!all.length) return;
    const button = e.currentTarget;
    restartAnimation(button, "spin");
    burst(...centreOf(button), 14, PARTY_EMOJI);
    const [state, photo] = pick(all);
    setTimeout(() => openViewer(state, state.photos.indexOf(photo)), reduceMotion ? 0 : 300);
  }

  document.getElementById("shuffle").addEventListener("click", shuffle);
  document.getElementById("surprise").addEventListener("click", surprise);

  // Clicking empty space sprinkles a few hearts.
  document.addEventListener("click", (e) => {
    if (lb.open || e.target.closest("button, a, .polaroid, .title")) return;
    burst(e.clientX, e.clientY, 6);
  });

  // ---------- lightbox ----------

  function openViewer(state, i) {
    current = state;
    index = i;
    const single = state.photos.length < 2;
    lbPrev.hidden = single;
    lbNext.hidden = single;
    if (!lb.open) lb.showModal();
    showCurrent("enter");
  }

  function sizeImage(photo) {
    if (!photo.w || !photo.h) {
      lbImg.style.width = lbImg.style.height = "";
      return;
    }
    const small = innerWidth < 640;
    const roomW = innerWidth - (small ? 40 : 200);
    const roomH = innerHeight - (small ? 150 : 180);
    const largest = Math.min(1, 2000 / Math.max(photo.w, photo.h)); // web copies are at most 2000px
    const scale = Math.min(roomW / photo.w, roomH / photo.h, largest);
    lbImg.style.width = `${Math.round(photo.w * scale)}px`;
    lbImg.style.height = `${Math.round(photo.h * scale)}px`;
  }

  function showCurrent(animation) {
    const photo = current.photos[index];
    sizeImage(photo);

    lbImg.classList.remove("ready");
    lbImg.onload = () => lbImg.classList.add("ready");
    lbImg.src = photo.src;
    lbImg.alt = photo.caption || "";
    if (lbImg.complete && lbImg.naturalWidth) lbImg.classList.add("ready");

    lbCaption.textContent = photo.caption || "";
    lbDate.textContent = longDate(photo.date);
    lbCount.textContent = `${index + 1} / ${current.photos.length}`;
    updateHeart(photo);

    lbCard.style.setProperty("--tilt", `${rand(-1.5, 1.5).toFixed(1)}deg`);
    lbCard.classList.remove("enter", "from-left", "from-right");
    restartAnimation(lbCard, animation);

    for (const offset of [1, -1]) {
      const next = current.photos[(index + offset + current.photos.length) % current.photos.length];
      if (next) new Image().src = next.src;
    }
  }

  function step(delta) {
    if (!current || current.photos.length < 2) return;
    index = (index + delta + current.photos.length) % current.photos.length;
    showCurrent(delta > 0 ? "from-right" : "from-left");
  }

  function updateHeart(photo) {
    const on = favourites.has(photo.src);
    lbHeart.textContent = on ? "💖" : "🤍";
    lbHeart.setAttribute("aria-pressed", String(on));
  }

  function setFavourite(photo, on) {
    if (on) favourites.add(photo.src);
    else favourites.delete(photo.src);
    saveFavourites();
    updateHeart(photo);
    current.cards.get(photo)?.classList.toggle("fav", on);
  }

  lbHeart.addEventListener("click", () => {
    const photo = current.photos[index];
    const on = !favourites.has(photo.src);
    setFavourite(photo, on);
    restartAnimation(lbHeart, "pop");
    if (on) burst(...centreOf(lbHeart), 10);
  });

  // Double-click / double-tap the photo to love it.
  lbImg.addEventListener("dblclick", (e) => {
    setFavourite(current.photos[index], true);
    restartAnimation(bigHeart, "pop");
    restartAnimation(lbHeart, "pop");
    burst(e.clientX, e.clientY, 14);
  });

  lbPrev.addEventListener("click", () => step(-1));
  lbNext.addEventListener("click", () => step(1));
  lbClose.addEventListener("click", () => lb.close());

  lb.addEventListener("click", (e) => {
    if (e.target === lb) lb.close(); // clicked the blurry background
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

  addEventListener("resize", () => {
    if (lb.open && current) sizeImage(current.photos[index]);
  });

  // ---------- go ----------

  bouncyTitle();
  floaties();

  fetch("photos.json", { cache: "no-cache" })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(render)
    .catch(() => {
      showMessage(
        "🙈",
        "Couldn't load the photos",
        "<code>photos.json</code> is made when the site is built. To preview on your computer, see the README."
      );
    });
})();
