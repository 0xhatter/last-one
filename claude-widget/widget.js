// Last One — a daily tally. Each tap adds a half or a whole: the lid flips open, a filter tip goes in, the lid shuts.
const P = (light, dark) => ({ light, dark });
const GROUND = P("#FBFAF6", "#1A1717");
const INK = P("#141212", "#F5F1EA");
const GRAY = P("#141212B3", "#F5F1EAB3");
const MUTED = P("#1412129E", "#F5F1EA8C");
const RED = P("#C0141C", "#D42A30");
const TRACK = { color: INK, opacity: 0.15 };
// The pack is an object: it keeps its own colors in both modes.
const LID = "#C0141C", LID_DEEP = "#7E0A10", LID_LIGHT = "#E2343A", GOLD = "#A6853F", CARTON_INK = "#141212";
const CORK = "#BA7230", CORK_SHADE = "#7A3D17", CORK_LIGHT = "#D69A4E", CORK_CAP = "#E3B878";
const SHOW = 8, FLASH = 4000;

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const across = colors => ({ linear: colors, from: "leading", to: "trailing" });
const down = colors => ({ linear: colors, from: "top", to: "bottom" });

const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

// Dates
const DAY = 86400000;
const dayKey = (ms, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date(ms));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Counting in half units: 1 = half, 2 = full.
const fmt = u => (u % 2 ? (u - 1) / 2 + ".5" : String(u / 2));
const entriesOn = (ctx, key) => ctx.state.log[key] ?? [];
const todays = ctx => entriesOn(ctx, dayKey(ctx.now, ctx.timeZone));
const sum = list => list.reduce((a, e) => a + e[0], 0);
const lastTime = ctx => { let best = 0; for (const list of Object.values(ctx.state.log)) for (const e of list) best = Math.max(best, e[1] ?? 0); return best || null; };
const week = ctx => Array.from({ length: 7 }, (_, i) => {
  const at = ctx.now - (6 - i) * DAY, key = dayKey(at, ctx.timeZone);
  return { key, at, units: sum(entriesOn(ctx, key)), letter: new Intl.DateTimeFormat(ctx.locale, { weekday: "narrow", timeZone: ctx.timeZone }).format(new Date(at)), name: new Intl.DateTimeFormat(ctx.locale, { weekday: "long", timeZone: ctx.timeZone }).format(new Date(at)) };
});

// The pack, as in the app: real proportions (55 x 88), the lid standing open above the box with its
// cardboard inside showing, a white collar with a cut-out, crumpled foil, a filter tip for each entry
// today (halves sit lower), and the carton front with the red laurel medallion, wordmark and double rule.
function packArt(w, h, list, open, k = 1) {
  const head = h * 0.13, B = h - head, W = Math.min(w, B * 0.64), seam = B * 0.26;
  const tips = list.slice(-SHOW), gap = Math.max(0.5, W * 0.008);
  const cw = Math.min(W * 0.115, (W * 0.85 - gap * (SHOW - 1)) / SHOW), cap = cw * 0.48;
  const rowW = tips.length * cw + Math.max(0, tips.length - 1) * gap, start = W / 2 - rowW / 2;
  const jitter = [0, 0.012, -0.006, 0.016, 0.004, -0.01, 0.009, 0.002];
  // Tips stand on the base of the recess, side by side and centred; halves are shorter.
  const tip = (e, i) => {
    const th = seam + 2 - ((e[0] === 1 ? B * 0.095 : B * 0.03) + jitter[i % 8] * B);
    return VStack({ id: "tip-" + e[1], transition: "move:top", animation: { curve: "spring", duration: 0.6, value: e[1] }, spacing: 0, width: cw, height: th },
      Ellipse({ fill: CORK_CAP, width: cw, height: cap }),
      Rectangle({ fill: across([CORK_SHADE, CORK, CORK_LIGHT, CORK_SHADE]), width: cw, height: th - cap, margin: { top: -cap / 2 } }));
  };
  // Collar outline, in its own frame of W x (seam + 1).
  const cf = seam + 1, ct = B * 0.135 / cf, cc = B * 0.215 / cf, r = 0.05;
  const collar = [["M", 0.02, ct], ["L", 0.2, ct], ["L", 0.2, cc - r], ["Q", 0.2, cc, 0.2 + r, cc], ["L", 0.8 - r, cc], ["Q", 0.8, cc, 0.8, cc - r], ["L", 0.8, ct], ["L", 0.98, ct], ["L", 0.98, 1], ["L", 0.02, 1], ["Z"]];
  const ridge = [0.07, 0.04, 0.09, 0.05, 0.08, 0.03, 0.07, 0.1, 0.04, 0.08, 0.06];
  const foil = [["M", 0, 1], ...ridge.map((k, i) => ["L", i / 10, Math.max(0.12, k / 0.26)]), ["L", 1, 1], ["Z"]];
  // Medallion: red disc, gold ring, a laurel of 10 leaves, the numeral.
  const m = W * 0.15, leaves = [];
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const deg = 235 - i * 24, th = ((side < 0 ? deg : 180 - deg) * Math.PI) / 180, lr = m * 0.7;
    leaves.push(Ellipse({ fill: GOLD, width: m * 0.38, height: m * 0.16, offset: { x: lr * Math.cos(th), y: -lr * Math.sin(th) }, rotation: (-th + Math.PI / 2 + side * 0.45) * 180 / Math.PI }));
  }
  const medallion = ZStack({ width: m * 2, height: m * 2 },
    Circle({ fill: { radial: [LID, LID, LID_DEEP], radius: m * 1.4 } }),
    Circle({ stroke: GOLD, lineWidth: Math.max(0.8, m * 0.07), padding: m * 0.14 }),
    leaves,
    Text("1", { font: 13 * k, weight: "bold", design: "serif", color: "#FBFAF6" }));
  const rule = Math.max(1.5, B * 0.014), gapPt = n => Rectangle({ fill: "clear", width: W, height: Math.max(0, n) });
  // Top of the box: back wall, lid-coloured rim, foil, tips, collar. All layers fill the same frame.
  const inside = ZStack({ align: "top", width: W, height: seam },
    Rectangle({ fill: down(["#DCD9D3", "#7E7A74"]), width: W, height: seam }),
    VStack({ spacing: 0, width: W, height: seam }, Rectangle({ fill: LID, width: W, height: Math.max(1.5, B * 0.012) }), Spacer({ minLength: 0 })),
    draw(foil, W * 0.92, seam, { fill: across(["#6E706B", "#B9BAB4", "#8C8E89", "#C9C9C3", "#6A6C67"]) }),
    HStack({ align: "bottom", spacing: gap, width: W, height: seam, accentable: true }, tips.map(tip)),
    draw(collar, W, seam, { fill: down(["#F7F6F2", "#DCD8D0"]) }));
  // Carton front: medallion, wordmark, double rule, stacked from the seam down.
  const frontH = B - seam, ruleBlock = rule + Math.max(1.5, B * 0.01) + 1;
  const front = ZStack({ align: "top", width: W, height: frontH },
    Rectangle({ fill: across(["#E2DED7", "#F6F4EF", "#FDFCFA", "#F3F1EC", "#D9D5CD"]), width: W, height: frontH }),
    VStack({ spacing: 0, width: W, height: frontH },
      Rectangle({ fill: "#00000026", width: W, height: 1 }),
      gapPt(B * 0.45 - m - seam - 1),
      medallion,
      Text("Last One", { font: 13 * k, weight: "bold", design: "serif", color: CARTON_INK, lineLimit: 1, textAlign: "center", padding: { top: 3 * k } }),
      Spacer({ minLength: 0 }),
      VStack({ spacing: Math.max(1.5, B * 0.01), width: W }, Rectangle({ fill: LID, width: W, height: rule }), Rectangle({ fill: LID, width: W, height: 1 })),
      gapPt(B * 0.14 - ruleBlock)));
  const carton = VStack({ spacing: 0, width: W, height: B, cornerRadius: W * 0.035, border: { color: "#00000033", width: 0.5 } }, inside, front);
  // The lid of a flip-top turns on a hinge at the BACK of the box top, so as it opens its red front panel
  // lifts up and away: the panel climbs above the box, getting shorter and narrower as it tips back, and
  // the cardboard underside of the lid rises behind it above the box. Open, the panel is a thin red edge at the
  // top and the underside stands above the box. Shutting runs the same path back down.
  const t = open ? 1 : 0, L = seam, D = head;
  const panelH = L * (1 - t) + D * 0.3 * t, underH = D * 0.7 * t, panelW = W * (1 - 0.1 * t), s = panelH / L;
  const trim = Math.max(0.6, B * 0.006), trimGap = Math.max(0.8, B * 0.008), tw = panelW * 0.84;
  const panel = ZStack({ id: "lid-front", align: "top", width: panelW, height: panelH, cornerRadius: W * 0.035, shadow: { color: "#0000004D", radius: 1, y: 1 } },
    Rectangle({ fill: across([LID_DEEP, LID, LID_LIGHT, LID, LID_DEEP]), width: panelW, height: panelH }),
    Rectangle({ fill: down(["#FFFFFF47", "#FFFFFF0D", "#00000000", "#00000038"]), width: panelW, height: panelH }),
    VStack({ spacing: 0, width: tw, height: panelH },
      Rectangle({ fill: "clear", width: tw, height: panelH * 0.56 }),
      Rectangle({ fill: GOLD, width: tw, height: trim * s }),
      Rectangle({ fill: "clear", width: tw, height: trimGap * s }),
      Rectangle({ fill: GOLD, width: tw, height: Math.max(0.5, trim / 2) * s }),
      Spacer({ minLength: 0 })));
  const under = ZStack({ id: "lid-under", width: W, height: underH },
    draw([["M", 0.05, 0], ["L", 0.95, 0], ["L", 1, 1], ["L", 0, 1], ["Z"]], W, underH, { fill: down(["#8F8B85", "#E6E3DD"]) }));
  // The underside only ever shows above the hinge; the panel moves on its own, in front of it.
  const said = (open ? "Open" : "Closed") + " Last One pack, " + list.length + " logged today";
  return ZStack({ align: "top", width: W, height: h, label: said, animation: { curve: "snappy", duration: 0.45, value: t } },
    VStack({ spacing: 0, width: W, height: h }, ZStack({ align: "bottom", width: W, height: D }, under), carton),
    VStack({ id: "lid", spacing: 0, width: W, offset: { y: D * (1 - t) } }, panel));
}

// Every size draws the same box: the large one is drawn at its own size and scaled to fit, so the medallion,
// laurel, "1" and "Last One" wordmark look the same in small, medium and large.
const REF_W = 96, REF_H = 148, REF_BOX_W = Math.min(REF_W, REF_H * 0.87 * 0.64);
function pack(w, h, list, open) {
  const k = Math.min(1, w / REF_BOX_W, h / REF_H);
  if (k === 1) return packArt(REF_W, REF_H, list, open);
  // Drawn at the large size and scaled down; negative margins give back the room the scale frees.
  const mx = -REF_BOX_W * (1 - k) / 2, my = -REF_H * (1 - k) / 2;
  return ZStack({ width: REF_BOX_W, height: REF_H, scale: k, margin: { horizontal: mx, vertical: my } }, packArt(REF_W, REF_H, list, open));
}

// Controls
const pill = (label, fg, bg, h, o = {}) => HStack({ spacing: 6, height: h, background: bg, clip: "capsule", padding: { horizontal: 14 }, ...o }, t(label, 17, "bold", { color: fg }));
const full = (h = 40, o = {}) => Button({ action: "log", args: { units: 2 } }, pill("+1", "#FFFFFF", RED, h, { label: "Add one", maxWidth: "infinity", ...o }));
const halfBtn = (h = 40, o = {}) => Button({ action: "log", args: { units: 1 } }, pill("+½", INK, "fill", h, { label: "Add half", maxWidth: "infinity", border: { color: { color: INK, opacity: 0.2 }, width: 1 }, ...o }));
// Keeps the lid open between taps; a held-open lid shows a red ring and the close icon.
const lidBtn = (held, size = 40) => Button({ action: "lid" }, Icon(held ? "box-arrow-down" : "box-arrow-up", { label: held ? "Close the lid" : "Keep the lid open", font: 17, weight: "semibold", color: held ? RED : INK, width: size, height: size, border: held ? { color: RED, width: 2 } : { color: { color: INK, opacity: 0.2 }, width: 1 }, clip: "circle" }));
const undo = (n, size = 40) => Button({ action: "undo", hidden: n === 0 }, Icon("arrow-bend-up-left", { label: "Undo last entry", font: 17, weight: "semibold", color: INK, width: size, height: size, border: { color: { color: INK, opacity: 0.2 }, width: 1 }, clip: "circle" }));

// Words
const since = (ctx, font = 15) => {
  const last = lastTime(ctx);
  return last ? HStack({ spacing: 6, ...LEFT }, Icon("clock", { font, color: MUTED, label: "Time since the last one" }), Text({ date: last, style: "relative", font, color: MUTED, fixedSize: true, textAlign: "leading", privacy: true }), Spacer({ minLength: 0 }))
    : second("Nothing logged yet", font, { color: MUTED, ...LEFT });
};
const hero = (u, font) => t(fmt(u), font, "bold", { contentTransition: "numericText", accentable: true, privacy: true });

function weekBars(ctx, h) {
  const days = week(ctx), peak = Math.max(2, ...days.map(d => d.units));
  return HStack({ spacing: 0, maxWidth: "infinity" }, days.map((d, i) => {
    const today = i === 6, share = d.units / peak, bw = 18;
    const said = d.name + ", " + fmt(d.units);
    return VStack({ spacing: 4, maxWidth: "infinity" },
      t(fmt(d.units), 13, today ? "semibold" : "regular", { color: today ? INK : GRAY, privacy: true }),
      ZStack({ align: "bottom", width: bw, height: h },
        Capsule({ fill: d.units ? (today ? RED : { color: INK, opacity: 0.35 }) : (today ? RED : TRACK), width: bw, height: Math.max(bw, share * h), accentable: today })),
      t(d.letter, 13, today ? "semibold" : "regular", { color: today ? RED : MUTED, label: said }));
  }));
}

// Week in numbers: worked out from the same 7 days, so it holds values from day 1.
function weekNumbers(ctx) {
  const days = week(ctx), total = days.reduce((a, d) => a + d.units, 0), top = days.reduce((m, d) => (d.units > m.units ? d : m), days[6]);
  const avg = total / 2 / 7, row = (name, value) => HStack({ height: 36, ...LEFT }, t(name, 15, "regular", { color: GRAY }), Spacer(), t(value, 15, "semibold", { privacy: true }));
  return VStack({ spacing: 0, align: "leading", ...LEFT },
    t("This week", 15, "semibold", { ...LEFT, padding: { bottom: 4 } }),
    row("Total", fmt(total)),
    row("Daily average", (Math.round(avg * 10) / 10).toLocaleString(ctx.locale)),
    row("Most in a day", top.units ? top.name + ", " + fmt(top.units) : "None yet"));
}

widget = {
  layout: 2,
  initialState: { log: {}, held: false, flash: 0 },
  refreshMinutes: 720,
  leftOut: { small: ["lid"] },
  // The lid shuts again a few seconds after each tap, unless it is held open.
  timeline(ctx) { const shut = (ctx.state.flash ?? 0) + FLASH; return [...(shut > ctx.now ? [{ at: shut, state: {} }] : []), ...midnights(ctx.now)]; },
  actions: {
    log(ctx, args) {
      const key = dayKey(ctx.now, ctx.timeZone), units = args?.units === 1 ? 1 : 2;
      ctx.state.log[key] = [...entriesOn(ctx, key), [units, ctx.now]].slice(-60);
      const keep = new Set(Array.from({ length: 31 }, (_, i) => dayKey(ctx.now - i * DAY, ctx.timeZone)));
      for (const k of Object.keys(ctx.state.log)) if (!keep.has(k)) delete ctx.state.log[k];
      ctx.state.flash = ctx.now;
    },
    lid(ctx) { ctx.state.held = !ctx.state.held; ctx.state.flash = 0; },
    undo(ctx) {
      const key = dayKey(ctx.now, ctx.timeZone), list = entriesOn(ctx, key);
      if (list.length) ctx.state.log[key] = list.slice(0, -1);
    },
  },
  render(ctx) {
    const f = ctx.family, list = todays(ctx), u = sum(list), n = list.length;
    const label = second("Smoked today", 15);
    const held = !!ctx.state.held, open = held || ctx.now - (ctx.state.flash ?? 0) < FLASH;
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: RED, color: INK, lineGap: 3, padding: 4, ...FULL };

    if (f === "small") {
      return VStack({ ...root, align: "leading", spacing: 0 },
        // Label and count share a column; the pack stands in its own column beside them, so the lid has room to open.
        HStack({ align: "top", spacing: 8, ...LEFT },
          VStack({ align: "leading", spacing: 0, ...LEFT },
            second("Smoked today", 13, { lineLimit: 2, lineGap: 0, ...LEFT }),
            hero(u, 34)),
          pack(40, 72, list, open)),
        Spacer({ minLength: 4 }),
        HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, full(40), undo(n)));
    }

    const controls = (h, o = {}) => HStack({ spacing: 8, ...o }, halfBtn(h), full(h), undo(n, h), lidBtn(held, h));

    if (f === "medium") {
      return HStack({ ...root, spacing: 16, align: "top" },
        pack(70, 118, list, open),
        VStack({ align: "leading", spacing: 0, ...FULL },
          label,
          hero(u, 34),
          since(ctx),
          Spacer({ minLength: 8 }),
          controls(36, { margin: { trailing: -4, bottom: -4 } })));
    }

    const top = HStack({ spacing: 16, align: "top" },
      pack(96, 148, list, open),
      VStack({ align: "leading", spacing: 0, ...LEFT }, label, hero(u, 48), since(ctx)));
    // Large has no room for a heading: the day letters and today's red bar name the week.
    const history = f === "extraLarge" ? VStack({ spacing: 8, align: "leading" }, t("Last 7 days", 15, "semibold", LEFT), weekBars(ctx, 56)) : weekBars(ctx, 40);
    const buttons = controls(40, { margin: { horizontal: -4 } });

    if (f === "large") return VStack({ ...root, align: "leading", spacing: 16 }, top, buttons, history, Spacer({ minLength: 0 }));
    return VStack({ ...root, align: "leading", spacing: 16 }, top, buttons, history, weekNumbers(ctx), Spacer({ minLength: 0 }));
  },
};
