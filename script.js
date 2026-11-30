(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const FLOATY_EMOJI = ["💖", "💕", "🌸", "✨", "🧸", "🍼", "🦕", "🥬", "🎈", "⭐", "🌈", "🐣", "🦋"];
  const LOVE_EMOJI = ["💖", "💕", "✨", "🌸", "💗"];
  const PARTY_EMOJI = ["🎉", "✨", "💖", "🎈", "⭐"];
  const TAPE_COLOURS = ["#ffd6e0", "#c9f0e6", "#fff1a8", "#d7e3ff", "#ffe0c2", "#e8d7ff"];
  const DECO_KINDS = ["stripes", "dots", "pink", "checker", "red", "yellow", "blue", "grid", "zigzag"];
  const BORDER_TEXT = [
    ["SAYANGKU", false], ["A LITTLE ALBUM OF US", false], ["PERSONAL COLLAGE", false],
    ["made with love", true],
  ];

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

  const albums = []; // { photos (date order, for the viewer), order (collage order), box, pieces, decos }
  let current = null;
  let index = 0;

  // ---------- little helpers ----------

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function shuffleInPlace(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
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

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
    remove(key) { try { localStorage.removeItem(key); } catch { /* private mode */ } },
  };

  // ---------- favourites (saved on this device) ----------

  const FAV_KEY = "sayangku:favourites";
  let favourites;
  try {
    favourites = new Set(JSON.parse(store.get(FAV_KEY) || "[]"));
  } catch {
    favourites = new Set();
  }
  const saveFavourites = () => store.set(FAV_KEY, JSON.stringify([...favourites]));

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

  // ---------- page decoration ----------

  function borderText() {
    const unitLength = 330; // rough px length of one run of the text
    const repeats = Math.ceil(Math.max(screen.width, screen.height, innerWidth, innerHeight) / unitLength) + 1;
    for (const run of document.querySelectorAll(".edge .run")) {
      // Two identical halves, so sliding by 50% loops seamlessly.
      for (let half = 0; half < 2; half++) {
        for (let r = 0; r < repeats; r++) {
          for (const [text, italic] of BORDER_TEXT) {
            run.append(italic ? el("em", "", text) : document.createTextNode(text), document.createTextNode(" / "));
          }
        }
      }
    }
  }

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
            { transform: "translateY(-28px) scale(1.2, 0.85) rotate(-10deg)" },
            { transform: "translateY(0) scale(0.92, 1.08)" },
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
    const count = innerWidth < 640 ? 9 : 15;
    for (let i = 0; i < count; i++) {
      const rise = rand(16, 30);
      const floaty = el("span", "floaty", pick(FLOATY_EMOJI));
      floaty.style.left = `${rand(2, 96)}%`;
      floaty.style.fontSize = `${rand(20, 40)}px`;
      floaty.style.animationDuration = `${rise}s, ${rand(2.5, 5)}s`;
      floaty.style.animationDelay = `${-rand(0, rise)}s, 0s`;
      layer.append(floaty);
    }
  }

  // ---------- the collage ----------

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

      const state = {
        photos: album.photos,
        order: shuffleInPlace([...album.photos]),
        box: el("div", "collage"),
        pieces: new Map(),
        decos: [],
      };

      for (let i = 0; i < Math.min(9, 3 + state.photos.length); i++) {
        const deco = el("span", `deco ${DECO_KINDS[i % DECO_KINDS.length]}`);
        state.decos.push(deco);
        state.box.append(deco);
      }

      state.order.forEach((photo, i) => {
        const piece = makePiece(photo, state, i);
        state.pieces.set(photo, piece);
        state.box.append(piece);
      });

      section.append(state.box);
      gallery.append(section);
      albums.push(state);
      scatter(state);
      layout(state);
    }
  }

  // A jagged clip-path; some edges torn, some straight-ish.
  function tornEdges(maxRough) {
    const rough = () => (Math.random() < 0.55 ? maxRough : maxRough * 0.12);
    const [top, right, bottom, left] = [rough(), rough(), rough(), rough()];
    const steps = 16;
    const points = [];
    for (let i = 0; i < steps; i++) points.push([(i / steps) * 100, rand(0, top)]);
    for (let i = 0; i < steps; i++) points.push([100 - rand(0, right), (i / steps) * 100]);
    for (let i = 0; i < steps; i++) points.push([100 - (i / steps) * 100, 100 - rand(0, bottom)]);
    for (let i = 0; i < steps; i++) points.push([rand(0, left), 100 - (i / steps) * 100]);
    return `polygon(${points.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(",")})`;
  }

  function makePiece(photo, state, i) {
    const piece = el("button", "piece");
    piece.type = "button";
    piece.style.setProperty("--delay", `${i * 70}ms`);
    piece.classList.toggle("fav", favourites.has(photo.src));

    const label = photo.caption || shortDate(photo.date);
    piece.setAttribute("aria-label", label ? `Open photo: ${label}` : `Open photo ${i + 1}`);

    const paper = el("span", "paper");
    const img = new Image();
    img.alt = photo.caption || "";
    img.decoding = "async";
    const done = () => img.classList.add("loaded");
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
    img.src = photo.thumb || photo.src;
    paper.append(img);

    piece.append(paper, el("span", "sticker", "💖"));
    if (label) piece.append(el("span", "tag", label));

    piece.addEventListener("click", (e) => {
      const [x, y] = e.detail === 0 ? centreOf(piece) : [e.clientX, e.clientY];
      burst(x, y, 8);
      openViewer(state, state.photos.indexOf(photo));
    });
    return piece;
  }

  // New random look for every piece (style, tilt, layering, wobble in its spot).
  function scatter(state) {
    state.order.forEach((photo) => {
      const piece = state.pieces.get(photo);
      const print = Math.random() < 0.5;
      piece.classList.toggle("print", print);
      piece.classList.toggle("taped", print && Math.random() < 0.6);
      piece.style.setProperty("--torn", tornEdges(print ? 0.6 : 2.4));
      piece.style.setProperty("--tilt", `${rand(-9, 9).toFixed(1)}deg`);
      piece.style.setProperty("--z", String(Math.ceil(rand(1, 60))));
      piece.style.setProperty("--tape", pick(TAPE_COLOURS));
      piece.style.setProperty("--tape-tilt", `${rand(-10, 10).toFixed(1)}deg`);
      piece.dataset.jx = rand(-1, 1);
      piece.dataset.jy = rand(-1, 1);
      piece.dataset.size = rand(1.15, 1.7);
    });

    for (const deco of state.decos) {
      deco.style.left = `${rand(-4, 84)}%`;
      deco.style.top = `${rand(-4, 76)}%`;
      deco.style.width = `${rand(12, 26)}%`;
      deco.style.setProperty("--tilt", `${rand(-30, 30).toFixed(0)}deg`);
    }
  }

  // Place pieces on a loose grid, then let them overlap and wobble.
  function layout(state) {
    const n = state.order.length;
    const W = state.box.clientWidth;
    const small = W < 640;
    const areaPerPhoto = small ? 30000 : 88000;
    const H = Math.round(Math.max(small ? 460 : 520, (n * areaPerPhoto) / W));
    state.box.style.height = `${H}px`;

    const cols = Math.max(1, Math.round(Math.sqrt((n * W) / H)));
    const rows = Math.ceil(n / cols);
    const cellW = W / cols;
    const cellH = H / rows;

    state.order.forEach((photo, i) => {
      const piece = state.pieces.get(photo);
      const { jx, jy, size } = piece.dataset;
      const row = Math.floor(i / cols);
      const inRow = row === rows - 1 ? n - row * cols : cols;
      const col = i % cols;
      const rowOffset = (W - inRow * cellW) / 2; // centre a short last row

      const ratio = photo.w && photo.h ? photo.w / photo.h : 0.8;
      let w = Math.sqrt(cellW * cellH * size * ratio);
      let h = w / ratio;
      const fit = Math.min(1, (W * 0.62) / w, (H * 0.7) / h);
      w *= fit;
      h *= fit;

      const cx = rowOffset + (col + 0.5) * cellW + jx * cellW * 0.22;
      const cy = (row + 0.5) * cellH + jy * cellH * 0.22;
      piece.style.width = `${Math.round(w)}px`;
      piece.style.height = `${Math.round(h)}px`;
      piece.style.left = `${Math.round(clamp(cx - w / 2, -w * 0.04, W - w * 0.96))}px`;
      piece.style.top = `${Math.round(clamp(cy - h / 2, -h * 0.04, H - h * 0.96))}px`;
    });
  }

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => albums.forEach(layout), 150);
  });

  // ---------- toolbar ----------

  function reshuffle(e) {
    const button = e.currentTarget;
    restartAnimation(button, "spin");
    burst(...centreOf(button), 10, ["🔀", "✨", "🌀", "💫"]);
    for (const state of albums) {
      if (!reduceMotion) {
        state.box.classList.add("moving");
        setTimeout(() => state.box.classList.remove("moving"), 1000);
      }
      shuffleInPlace(state.order);
      scatter(state);
      layout(state);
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

  document.getElementById("shuffle").addEventListener("click", reshuffle);
  document.getElementById("surprise").addEventListener("click", surprise);

  // Clicking empty space sprinkles a few hearts.
  document.addEventListener("click", (e) => {
    if (lb.open || e.target.closest("button, a, .title, .player")) return;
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
    current.pieces.get(photo)?.classList.toggle("fav", on);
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

  // ---------- music ----------

  function setupMusic(tracks) {
    if (!tracks || !tracks.length) return;

    const MUTE_KEY = "sayangku:music-off";
    const player = document.querySelector(".player");
    const record = player.querySelector(".record");
    const title = player.querySelector(".np-title");
    const audio = new Audio();
    audio.preload = "none";
    audio.loop = tracks.length === 1;

    let track = 0;
    const load = (i) => {
      track = i;
      audio.src = tracks[i].src;
      title.textContent = tracks[i].title;
    };
    load(0);

    const play = () => {
      store.remove(MUTE_KEY);
      player.classList.add("started");
      audio.play().catch(() => player.classList.remove("started"));
    };

    const sync = () => {
      const on = !audio.paused;
      player.classList.toggle("playing", on);
      record.setAttribute("aria-pressed", String(on));
      record.setAttribute("aria-label", on ? `Pause ${tracks[track].title}` : `Play ${tracks[track].title}`);
    };
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    audio.addEventListener("ended", () => {
      load((track + 1) % tracks.length);
      audio.play().catch(() => {});
    });

    record.addEventListener("click", () => {
      if (audio.paused) {
        play();
        burst(...centreOf(record), 8, ["🎵", "🎶", "💗", "✨"]);
      } else {
        audio.pause();
        store.set(MUTE_KEY, "1"); // they turned it off - don't auto-start next visit
      }
    });

    // Browsers only allow sound after a tap/click, so start on the first one -
    // unless they switched the music off last time.
    if (store.get(MUTE_KEY)) player.classList.add("started");
    else {
      document.addEventListener(
        "click",
        (e) => { if (!e.target.closest(".record") && audio.paused) play(); },
        { once: true, capture: true }
      );
    }

    player.hidden = false;
  }

  // ---------- go ----------

  borderText();
  bouncyTitle();
  floaties();

  fetch("photos.json", { cache: "no-cache" })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      render(data);
      setupMusic(data.music);
    })
    .catch(() => {
      showMessage(
        "🙈",
        "Couldn't load the photos",
        "<code>photos.json</code> is made when the site is built. To preview on your computer, see the README."
      );
    });
})();
