(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ================= the menu =================
  // Each course shows the photos in its folder in photos/ (e.g. photos/osaka/),
  // with its own colours and its own way of laying out photos.
  // The order here is the order on the menu.
  //
  //   folder   - the folder in photos/ it reads from
  //   format   - collage | strips | clothesline | postcards | stickers | film | card
  //   theme    - the colour scheme (see body[data-theme] in style.css)
  //   border   - the text running round the edge of the page ([text, italic?])
  //   floaties - the emoji that drift up the page
  //   label    - short text printed on strips, film and postmarks

  const HOME = {
    slug: "",
    name: "chef's selection",
    folders: ["main", ""], // photos/main/ plus any loose photos in photos/
    emoji: "🍽️",
    note: "the house favourites",
    format: "collage",
    theme: "home",
    border: [["SAYANGKU", false], ["A LITTLE ALBUM OF US", false], ["PERSONAL COLLAGE", false], ["made with love", true]],
    floaties: ["💖", "💕", "🌸", "✨", "🧸", "🍼", "🦕", "🥬", "🎈", "⭐", "🌈", "🐣", "🦋"],
  };

  const MENU = [
    {
      name: "family malaysia",
      folder: "family_malaysia",
      emoji: "🍛",
      note: "the big family table, served warm",
      format: "clothesline",
      theme: "malaysia",
      border: [["FAMILY MALAYSIA", false], ["makan dulu", true], ["KELUARGA", false], ["selamat datang", true]],
      floaties: ["🌺", "🍛", "🥥", "🌴", "🍌", "🧡", "🥭"],
    },
    {
      name: "osaka",
      folder: "osaka",
      emoji: "🍜",
      note: "noodles, neon & late nights",
      format: "strips",
      theme: "osaka",
      label: "大阪 OSAKA",
      border: [["大阪", false], ["OSAKA", false], ["くいだおれ", true], ["NEON NIGHTS", false], ["いただきます", true]],
      floaties: ["🏮", "🍡", "🐙", "🌸", "⛩️", "🍜", "🦌", "🍣"],
    },
    {
      name: "jakarta",
      folder: "jakarta",
      emoji: "🍢",
      note: "served hot, with extra sambal",
      format: "postcards",
      theme: "jakarta",
      greeting: "salam dari jakarta",
      stamps: ["🌶️", "🛺", "🍢", "🥭", "🌴"],
      border: [["JAKARTA", false], ["salam dari jakarta", true], ["AIR MAIL", false], ["PAR AVION", false]],
      floaties: ["🌶️", "🛺", "🍢", "🌴", "🥭", "✈️", "🏝️"],
    },
    {
      name: "weebie",
      folder: "weebie",
      emoji: "🧁",
      note: "our sweetest little serving",
      format: "stickers",
      theme: "weebie",
      border: [["WEEBIE", false], ["extra sprinkles", true], ["SWEET TREATS", false], ["handle with love", true]],
      floaties: ["🧁", "🍓", "🐻", "🎀", "🌈", "🍭", "⭐", "🦄"],
    },
    {
      name: "jija",
      folder: "jija",
      emoji: "🍡",
      note: "a house favourite",
      format: "film",
      theme: "jija",
      label: "JIJA 400",
      border: [["JIJA", false], ["frame by frame", true], ["JIJA 400", false], ["developed with love", true]],
      floaties: ["🎞️", "📷", "✨", "🌙", "💛", "🍡"],
    },
    {
      name: "mommy+daddy",
      folder: "mommyndaddy",
      emoji: "🍷",
      note: "a table for two",
      format: "card", // the photo called "Front" is the cover, "Inside" is inside
      theme: "mommy",
      cover: "for mommy + daddy",
      message: "a table for two,\nforever reserved.\n\nlove you always 💗",
      border: [["MOMMY + DADDY", false], ["a table for two", true], ["RESERVED", false], ["forever & always", true]],
      floaties: ["💌", "🌹", "🥂", "💞", "🕯️", "🍷", "💗"],
    },
  ];

  const LOVE_EMOJI = ["💖", "💕", "✨", "🌸", "💗"];
  const PARTY_EMOJI = ["🎉", "✨", "💖", "🎈", "⭐"];
  const TAPE_COLOURS = ["#ffd6e0", "#c9f0e6", "#fff1a8", "#d7e3ff", "#ffe0c2", "#e8d7ff"];
  const DECO_KINDS = ["stripes", "dots", "pink", "checker", "red", "yellow", "blue", "grid", "zigzag"];
  const STICKER_SHAPES = ["circle", "squircle", "blob", "arch"];

  const $ = (selector) => document.querySelector(selector);
  const gallery = $("#gallery");
  const dishList = $(".dishes");
  const kicker = $(".kicker");
  const courseHead = $(".course-head");
  const courseName = $(".course-name");
  const courseNote = $(".course-note");
  const courseCount = $(".course-count");
  const shuffleButton = $("#shuffle");
  const surpriseButton = $("#surprise");
  const homeOnly = $(".home-only");

  const lb = $("#lightbox");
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

  // One entry per course:
  // { course, slug, format, photos (all, for the viewer), pool (what gets dealt), deck, pos, pieces, relayout }
  const courses = [];
  let active = null; // the course on screen
  let current = null; // the course the viewer is showing
  let index = 0;

  // ---------- little helpers ----------

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const narrow = () => innerWidth < 640;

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

  function chunk(list, size) {
    const out = [];
    for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
    return out;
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

  function dottedDate(iso) {
    const date = toDate(iso);
    if (!date) return "";
    const two = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}.${two(date.getMonth() + 1)}.${two(date.getDate())}`;
  }

  const captionOf = (photo) => photo.caption || shortDate(photo.date);

  // Every frame takes the shape of its photo, snapped to the nearest standard print size,
  // so nothing gets cropped hard (a tall phone photo gets a tall frame, and so on).
  const PRINT_RATIOS = [9 / 16, 2 / 3, 3 / 4, 4 / 5, 1, 5 / 4, 4 / 3, 3 / 2, 16 / 9];
  function ratioOf(photo) {
    const real = photo && photo.w && photo.h ? photo.w / photo.h : 3 / 4;
    const off = (r) => Math.abs(Math.log(r / real));
    return PRINT_RATIOS.reduce((best, r) => (off(r) < off(best) ? r : best));
  }
  function shapeOf(photo) {
    const r = ratioOf(photo);
    return r < 0.95 ? "portrait" : r > 1.05 ? "landscape" : "square";
  }

  // Split photos into rows that each fill about `maxWidth` px.
  function packRows(photos, maxWidth, widthOf) {
    const rows = [];
    let row = [];
    let used = 0;
    for (const photo of photos) {
      const w = widthOf(photo);
      if (row.length && used + w > maxWidth) {
        rows.push(row);
        row = [];
        used = 0;
      }
      row.push(photo);
      used += w;
    }
    if (row.length) rows.push(row);
    return rows;
  }

  // Like shapes next to each other (portraits together, landscapes together).
  const byShape = (set) => [...set].sort((a, b) => ratioOf(a) - ratioOf(b));

  function restartAnimation(node, className) {
    node.classList.remove(className);
    void node.offsetWidth; // force a reflow so the animation plays again
    node.classList.add(className);
  }

  function centreOf(node) {
    const r = node.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  // "mommy+daddy" -> "mommy-daddy", "family_malaysia" -> "family-malaysia"
  const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const slugOf = (course) => course.slug ?? slugify(course.folder);
  const folderSlugs = (course) => (course.folders || [course.folder]).map(slugify);
  const slugFromLocation = () => location.hash.slice(1).toLowerCase();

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

  // ---------- page decoration (changes with each course) ----------

  function borderText(lines) {
    const unitLength = lines.reduce((sum, [text]) => sum + text.length + 3, 0) * 8; // rough px
    const longest = Math.max(screen.width, screen.height, innerWidth, innerHeight);
    const repeats = Math.ceil(longest / unitLength) + 1;
    for (const run of document.querySelectorAll(".edge .run")) {
      run.replaceChildren();
      // Two identical halves, so sliding by 50% loops seamlessly.
      for (let half = 0; half < 2; half++) {
        for (let r = 0; r < repeats; r++) {
          for (const [text, italic] of lines) {
            run.append(italic ? el("em", "", text) : document.createTextNode(text), document.createTextNode(" / "));
          }
        }
      }
    }
  }

  function bouncyTitle() {
    const title = $(".title");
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

  function floaties(emoji) {
    const layer = $(".floaties");
    layer.replaceChildren();
    if (reduceMotion) return;
    const count = narrow() ? 9 : 15;
    for (let i = 0; i < count; i++) {
      const rise = rand(16, 30);
      const floaty = el("span", "floaty", pick(emoji));
      floaty.style.left = `${rand(2, 96)}%`;
      floaty.style.fontSize = `${rand(20, 40)}px`;
      floaty.style.animationDuration = `${rise}s, ${rand(2.5, 5)}s`;
      floaty.style.animationDelay = `${-rand(0, rise)}s, 0s`;
      layer.append(floaty);
    }
  }

  let themed = null;
  function applyTheme(course) {
    if (themed === course) return;
    themed = course;
    document.body.dataset.theme = course.theme || "home";
    borderText(course.border || HOME.border);
    floaties(course.floaties || HOME.floaties);
    const home = slugOf(course) === "";
    kicker.textContent = home ? "a little album of us" : `now serving · ${course.name}`;
    document.title = home ? "sayangku" : `${course.name} · sayangku`;
    homeOnly.hidden = !home;
  }

  // ---------- the menu ----------

  const dishLinks = new Map();

  function buildMenu() {
    dishList.replaceChildren();
    dishLinks.clear();
    for (const state of courses) {
      const { course, slug } = state;
      const count = state.photos.length;
      const link = el("a", `dish${count ? "" : " soon"}`);
      link.href = slug ? `#${slug}` : location.pathname + location.search;
      link.append(
        el("span", "dish-emoji", course.emoji),
        el("span", "dish-name", course.name),
        el("span", "dish-dots"),
        el("span", "dish-price", count ? `${count} pic${count === 1 ? "" : "s"}` : "coming soon"),
      );
      if (course.note) link.append(el("span", "dish-note", course.note));
      link.setAttribute("aria-label", `${course.name}, ${count ? `${count} photos` : "coming soon"}`);
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const from = e.detail === 0 ? centreOf(link) : [e.clientX, e.clientY];
        burst(...from, 8, [course.emoji, "✨", "💗"]);
        if (state === active) {
          courseHead.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
          return;
        }
        history.pushState(null, "", link.href);
        serve(slug, { animate: true, from, scroll: true });
      });

      const item = el("li");
      item.append(link);
      dishList.append(item);
      dishLinks.set(slug, link);
    }
  }

  // Switch course: new theme, new heading, a fresh plate of photos. No page load.
  function serve(slug, { animate = false, from = null, scroll = false } = {}) {
    const state = courses.find((s) => s.slug === slug) || courses[0];

    const update = () => {
      active = state;
      applyTheme(state.course);
      courseName.textContent = state.course.name;
      courseNote.textContent = state.course.note || "";
      for (const [key, link] of dishLinks) {
        if (key === state.slug) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      }
      plate(state, false);
      if (scroll) courseHead.scrollIntoView({ block: "start" });
    };

    if (animate && !reduceMotion && document.startViewTransition) {
      // The new course opens out in a circle from wherever was tapped.
      const [x, y] = from || [innerWidth / 2, innerHeight / 2];
      document.documentElement.style.setProperty("--vx", `${Math.round(x)}px`);
      document.documentElement.style.setProperty("--vy", `${Math.round(y)}px`);
      document.startViewTransition(update);
    } else {
      update();
    }
  }

  // Back/forward buttons and typed-in #links.
  const followLocation = () => {
    const slug = slugFromLocation();
    if (active && slug !== active.slug) serve(slug, { animate: true });
  };
  addEventListener("popstate", followLocation);
  addEventListener("hashchange", followLocation);

  // ---------- dealing a plate ----------

  // Each course has a shuffled deck. Every plate takes the next few photos,
  // so "next plate" works through the whole album before anything repeats.
  function deal(state) {
    const size = Math.min(state.format.size(), state.pool.length);
    const set = [];
    let guard = 0;
    while (set.length < size && guard++ < 1000) {
      if (state.pos >= state.deck.length) {
        state.deck = shuffleInPlace([...state.pool]);
        state.pos = 0;
      }
      const photo = state.deck[state.pos++];
      if (!set.includes(photo)) set.push(photo);
    }
    return set;
  }

  let plateToken = 0;
  function plate(state, clearFirst) {
    const token = ++plateToken;
    const draw = () => {
      if (token !== plateToken) return; // they've moved on
      gallery.classList.remove("clearing");
      gallery.replaceChildren();
      gallery.dataset.format = state.course.format;
      state.pieces = new Map();
      state.relayout = null;

      if (!state.photos.length) {
        kitchenNote(state.course);
        courseCount.textContent = "";
        shuffleButton.hidden = surpriseButton.hidden = true;
        return;
      }

      const set = deal(state);
      state.set = set;
      state.drawnWidth = gallery.clientWidth;
      state.format.render(gallery, set, state);

      const more = state.pool.length > set.length;
      shuffleButton.hidden = state.pool.length < 2;
      shuffleButton.querySelector(".pill-label").textContent = more ? "next plate" : "shuffle";
      surpriseButton.hidden = false;
      courseCount.textContent = more
        ? `${set.length} of ${state.pool.length} on this plate · ${state.photos.length} in the album`
        : `${state.photos.length} photo${state.photos.length === 1 ? "" : "s"}`;
    };

    if (clearFirst && !reduceMotion && gallery.children.length) {
      gallery.classList.add("clearing");
      setTimeout(draw, 320);
    } else {
      draw();
    }
  }

  function kitchenNote(course) {
    const box = el("div", "message kitchen");
    box.append(
      el("span", "big", "👩‍🍳"),
      el("strong", "", `${course.name} is still cooking`),
      el("p", "", `Put photos in photos/${course.folder ?? "main"}/ and they'll be served here.`),
    );
    gallery.append(box);
  }

  // A photo you can click to open in the viewer.
  function photoButton(photo, state, i, className) {
    const button = el("button", `photo ${className} ${shapeOf(photo)}`);
    button.type = "button";
    button.style.setProperty("--i", i);
    button.style.setProperty("--ratio", ratioOf(photo).toFixed(4));
    button.classList.toggle("fav", favourites.has(photo.src));
    const label = captionOf(photo);
    button.setAttribute("aria-label", label ? `Open photo: ${label}` : `Open photo ${i + 1}`);

    const frame = el("span", "frame");
    const img = new Image();
    img.alt = "";
    img.decoding = "async";
    const done = () => img.classList.add("loaded");
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
    img.src = photo.thumb || photo.src;
    frame.append(img);
    button.append(frame, el("span", "fav-mark", "💖"));

    button.addEventListener("click", (e) => {
      const [x, y] = e.detail === 0 ? centreOf(button) : [e.clientX, e.clientY];
      burst(x, y, 8);
      openViewer(state, state.photos.indexOf(photo));
    });
    state.pieces.set(photo, button);
    return button;
  }

  // ---------- formats ----------

  // home: torn-paper collage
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

  function renderCollage(stage, set, state) {
    const box = el("div", "collage");
    for (let i = 0; i < Math.min(9, 3 + set.length); i++) {
      const deco = el("span", `deco ${DECO_KINDS[i % DECO_KINDS.length]}`);
      deco.style.left = `${rand(-4, 84)}%`;
      deco.style.top = `${rand(-4, 76)}%`;
      deco.style.width = `${rand(12, 26)}%`;
      deco.style.setProperty("--tilt", `${rand(-30, 30).toFixed(0)}deg`);
      box.append(deco);
    }

    const items = set.map((photo, i) => {
      const piece = photoButton(photo, state, i, "piece");
      const print = Math.random() < 0.5;
      piece.classList.toggle("print", print);
      piece.classList.toggle("taped", print && Math.random() < 0.6);
      piece.style.setProperty("--torn", tornEdges(print ? 0.6 : 2.4));
      piece.style.setProperty("--tilt", `${rand(-9, 9).toFixed(1)}deg`);
      piece.style.setProperty("--z", String(Math.ceil(rand(1, 60))));
      piece.style.setProperty("--tape", pick(TAPE_COLOURS));
      piece.style.setProperty("--tape-tilt", `${rand(-10, 10).toFixed(1)}deg`);
      const label = captionOf(photo);
      if (label) piece.append(el("span", "tag", label));
      box.append(piece);
      return { photo, piece, jx: rand(-1, 1), jy: rand(-1, 1), size: rand(1.15, 1.7) };
    });

    stage.append(box);
    state.relayout = () => layoutCollage(box, items);
    state.relayout();
  }

  // Place pieces on a loose grid, then let them overlap and wobble.
  function layoutCollage(box, items) {
    const n = items.length;
    const W = box.clientWidth;
    const small = W < 640;
    const areaPerPhoto = small ? 30000 : 88000;
    const H = Math.round(Math.max(small ? 460 : 520, (n * areaPerPhoto) / W));
    box.style.height = `${H}px`;

    const cols = Math.max(1, Math.round(Math.sqrt((n * W) / H)));
    const rows = Math.ceil(n / cols);
    const cellW = W / cols;
    const cellH = H / rows;

    items.forEach(({ photo, piece, jx, jy, size }, i) => {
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

  // osaka: photo-booth strips, three shots each
  function renderStrips(stage, set, state) {
    const wrap = el("div", "strips");
    chunk(byShape(set), 3).forEach((group, s) => {
      const strip = el("div", "strip");
      strip.style.setProperty("--i", s);
      strip.style.setProperty("--tilt", `${rand(-5, 5).toFixed(1)}deg`);
      group.forEach((photo, j) => strip.append(photoButton(photo, state, s * 3 + j, "booth")));
      const label = state.course.label || state.course.name.toUpperCase();
      const date = dottedDate(group[0].date);
      strip.append(el("span", "strip-foot", date ? `${label} ✿ ${date}` : label));
      wrap.append(strip);
    });
    stage.append(wrap);
  }

  // family malaysia: polaroids pegged on a washing line
  function renderClothesline(stage, set, state) {
    const wrap = el("div", "clothesline");
    const W = stage.clientWidth;
    const h = clamp(W * 0.17, 96, 210); // photo height; widths follow each photo's shape
    wrap.style.setProperty("--h", `${h}px`);
    const widthOf = (photo) => h * ratioOf(photo) + 18; // + polaroid border
    const gap = narrow() ? 14 : 26;

    let i = 0;
    packRows(set, W, (photo) => widthOf(photo) + gap).forEach((group) => {
      const line = el("div", "line");
      line.insertAdjacentHTML(
        "afterbegin",
        '<svg class="rope" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q50 44 100 4"/></svg>'
      );
      // With space-around, each polaroid gets equal room either side; work out
      // where its peg lands along the rope so it hangs on the line.
      const widths = group.map(widthOf);
      const margin = Math.max(0, W - widths.reduce((a, b) => a + b, 0)) / (2 * group.length);
      let x = 0;
      group.forEach((photo, j) => {
        const polaroid = photoButton(photo, state, i++, "polaroid");
        polaroid.append(el("span", "polaroid-caption", captionOf(photo) || " "));
        const t = clamp((x + margin + widths[j] / 2) / W, 0, 1);
        x += widths[j] + margin * 2;
        polaroid.style.setProperty("--sag", `${(4 + 80 * t * (1 - t)).toFixed(1)}px`);
        polaroid.style.setProperty("--tilt", `${rand(-6, 6).toFixed(1)}deg`);
        line.append(polaroid);
      });
      wrap.append(line);
    });
    stage.append(wrap);
  }

  // jakarta: airmail postcards with stamps and postmarks
  function renderPostcards(stage, set, state) {
    const { course } = state;
    const wrap = el("div", "postcards");
    set.forEach((photo, i) => {
      const card = photoButton(photo, state, i, "postcard");
      card.style.setProperty("--tilt", `${rand(-3, 3).toFixed(1)}deg`);
      const stamp = el("span", "stamp");
      stamp.append(el("span", "stamp-art", pick(course.stamps || course.floaties || ["💌"])));
      const postmark = el("span", "postmark");
      postmark.append(el("b", "", (course.label || course.name).toUpperCase()), el("small", "", dottedDate(photo.date)));
      card.append(stamp, postmark, el("span", "postcard-foot", photo.caption || course.greeting || `greetings from ${course.name}`));
      wrap.append(card);
    });
    stage.append(wrap);
  }

  // weebie: a sheet of die-cut stickers
  function renderStickers(stage, set, state) {
    const sheet = el("div", "sticker-sheet");
    set.forEach((photo, i) => {
      // round shapes for square photos; tall photos get arches and tall rounded cards,
      // wide photos get pill-shaped stickers that span two spaces
      const shape = shapeOf(photo);
      const cut = shape === "square" ? pick(STICKER_SHAPES) : shape === "portrait" ? pick(["arch", "squircle"]) : "pill";
      const sticker = photoButton(photo, state, i, `decal ${cut}`);
      sticker.style.setProperty("--tilt", `${rand(-12, 12).toFixed(1)}deg`);
      sticker.style.setProperty("--nx", `${rand(-8, 8).toFixed(0)}px`);
      sticker.style.setProperty("--ny", `${rand(-8, 8).toFixed(0)}px`);
      sheet.append(sticker);
    });
    stage.append(sheet);
  }

  // jija: strips of 35mm film
  function renderFilm(stage, set, state) {
    const wrap = el("div", "film");
    const W = stage.clientWidth;
    const h = clamp(W * 0.22, 120, 250); // frame height; widths follow each photo's shape
    wrap.style.setProperty("--h", `${h}px`);
    let frameNo = Math.floor(rand(1, 20));
    let i = 0;
    packRows(byShape(set), W - 32, (photo) => h * ratioOf(photo) + 12).forEach((group, s) => {
      const strip = el("div", "filmstrip");
      strip.style.setProperty("--i", s);
      strip.style.setProperty("--tilt", `${((s % 2 ? 1 : -1) * rand(0.4, 1.4)).toFixed(2)}deg`);
      strip.append(el("span", "film-label", state.course.label || state.course.name.toUpperCase()));
      group.forEach((photo) => {
        const frame = photoButton(photo, state, i++, "negative");
        frame.dataset.n = `${frameNo}  ▸ ${frameNo}A`;
        frameNo++;
        strip.append(frame);
      });
      wrap.append(strip);
    });
    stage.append(wrap);
  }

  // mommy+daddy: a greeting card that opens. Any other photos sit below it.
  function cardFaces(photos) {
    const named = (re) => photos.find((p) => re.test(p.caption || decodeURIComponent(p.src.split("/").pop())));
    const front = named(/^front/i) || photos[0];
    const inside = named(/^inside/i) || photos.find((p) => p !== front);
    return [front, inside];
  }

  function renderCard(stage, set, state) {
    const { course } = state;
    const [front, inside] = cardFaces(state.photos);

    const greeting = el("div", "greeting");
    const card = el("div", "gcard");
    card.style.setProperty("--ratio", ratioOf(inside || front).toFixed(4)); // the card takes the inside photo's shape

    const right = el("div", "g-page g-inside");
    if (inside) right.append(photoButton(inside, state, 1, "g-photo"));
    else right.append(el("span", "g-message", course.message || ""));

    const cover = el("button", "g-cover");
    cover.type = "button";
    const frontFace = el("span", "g-face g-front");
    const frontPhoto = el("span", "g-front-photo");
    const img = new Image();
    img.alt = "";
    img.src = front.thumb || front.src;
    frontPhoto.append(img);
    frontFace.append(frontPhoto, el("span", "g-front-text", course.cover || `for ${course.name}`));
    const backFace = el("span", "g-face g-back");
    backFace.append(el("span", "g-message", inside ? course.message || "" : ""));
    cover.append(frontFace, backFace);
    card.append(right, cover);

    const toggle = el("button", "pill g-toggle");
    toggle.type = "button";
    const setOpen = (open, celebrate) => {
      greeting.classList.toggle("open", open);
      toggle.textContent = open ? "💌 close the card" : "💌 open the card";
      cover.setAttribute("aria-label", open ? "Close the card" : "Open the card");
      cover.setAttribute("aria-expanded", String(open));
      if (open && celebrate) setTimeout(() => burst(...centreOf(card), 16, ["💌", "💗", "✨", "🌹"]), reduceMotion ? 0 : 500);
    };
    const flip = () => setOpen(!greeting.classList.contains("open"), true);
    cover.addEventListener("click", flip);
    toggle.addEventListener("click", flip);
    setOpen(false, false);

    greeting.append(card, toggle);
    stage.append(greeting);

    if (set.length) {
      const extras = el("div", "card-extras");
      set.forEach((photo, i) => {
        const polaroid = photoButton(photo, state, i + 2, "polaroid loose");
        polaroid.append(el("span", "polaroid-caption", captionOf(photo) || " "));
        polaroid.style.setProperty("--tilt", `${rand(-7, 7).toFixed(1)}deg`);
        polaroid.style.setProperty("--sag", "0px");
        extras.append(polaroid);
      });
      stage.append(extras);
    }
  }

  // size: how many photos are on one plate
  const FORMATS = {
    collage: { size: () => (narrow() ? 8 : 12), render: renderCollage },
    strips: { size: () => (narrow() ? 6 : 12), render: renderStrips },
    clothesline: { size: () => (narrow() ? 6 : 10), render: renderClothesline },
    postcards: { size: () => (narrow() ? 4 : 6), render: renderPostcards },
    stickers: { size: () => (narrow() ? 9 : 12), render: renderStickers },
    film: { size: () => (narrow() ? 6 : 12), render: renderFilm },
    card: {
      size: () => (narrow() ? 4 : 6),
      render: renderCard,
      pool: (photos) => {
        const faces = cardFaces(photos);
        return photos.filter((p) => !faces.includes(p));
      },
    },
  };

  // On resize: the collage just moves its pieces; the other layouts re-pack the same
  // photos into rows for the new width (without replaying their entrance).
  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const state = active;
      if (!state || !state.set) return;
      if (state.relayout) return state.relayout();
      if (Math.abs(gallery.clientWidth - state.drawnWidth) < 40) return;
      state.drawnWidth = gallery.clientWidth;
      gallery.classList.add("settled");
      gallery.replaceChildren();
      state.pieces = new Map();
      state.format.render(gallery, state.set, state);
      requestAnimationFrame(() => requestAnimationFrame(() => gallery.classList.remove("settled")));
    }, 150);
  });

  // ---------- toolbar ----------

  shuffleButton.addEventListener("click", (e) => {
    if (!active) return;
    restartAnimation(e.currentTarget, "spin");
    burst(...centreOf(e.currentTarget), 10, ["🔀", "✨", "🌀", "💫", active.course.emoji]);
    plate(active, true);
  });

  surpriseButton.addEventListener("click", (e) => {
    if (!active || !active.photos.length) return;
    restartAnimation(e.currentTarget, "spin");
    burst(...centreOf(e.currentTarget), 14, PARTY_EMOJI);
    const i = Math.floor(Math.random() * active.photos.length);
    const state = active;
    setTimeout(() => openViewer(state, i), reduceMotion ? 0 : 300);
  });

  // Clicking empty space sprinkles a few hearts.
  document.addEventListener("click", (e) => {
    if (lb.open || e.target.closest("button, a, .title, .player")) return;
    burst(e.clientX, e.clientY, 6);
  });

  // ---------- lightbox ----------

  function openViewer(state, i) {
    if (i < 0) return;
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
    const small = narrow();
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
    const player = $(".player");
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

  function setUp(data) {
    const albums = (data.albums || []).filter((a) => a.photos && a.photos.length);
    const bySlug = new Map(albums.map((a) => [slugify(a.name || ""), a]));
    const list = [HOME, ...MENU];

    // Folders that aren't on the menu still get a line at the bottom.
    for (const album of albums) {
      const slug = slugify(album.name || "");
      if (!list.some((course) => folderSlugs(course).includes(slug))) {
        list.push({ name: album.name, folder: album.name, emoji: "🥢", note: "", format: "collage", theme: "home" });
      }
    }

    for (const course of list) {
      const photos = folderSlugs(course).flatMap((slug) => bySlug.get(slug)?.photos || []);
      const format = FORMATS[course.format] || FORMATS.collage;
      courses.push({
        course,
        slug: slugOf(course),
        format,
        photos,
        pool: format.pool ? format.pool(photos) : photos,
        deck: [],
        pos: 0,
        pieces: new Map(),
        relayout: null,
      });
    }
  }

  // Dress the page for the right course straight away, before the photos arrive.
  applyTheme([HOME, ...MENU].find((c) => slugOf(c) === slugFromLocation()) || HOME);
  bouncyTitle();

  fetch("photos.json", { cache: "no-cache" })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      setUp(data);
      buildMenu();
      const slug = slugFromLocation();
      serve(slug, { scroll: slug !== "" && courses.some((s) => s.slug === slug) });
      setupMusic(data.music);
    })
    .catch((error) => {
      console.error(error);
      courseHead.hidden = true;
      const box = el("div", "message");
      box.append(el("span", "big", "🙈"), el("strong", "", "Couldn't load the photos"));
      const p = el("p");
      p.innerHTML = "<code>photos.json</code> is made when the site is built. To preview on your computer, see the README.";
      box.append(p);
      gallery.replaceChildren(box);
    });
})();
