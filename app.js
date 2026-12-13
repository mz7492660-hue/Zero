const $ = (s) => document.querySelector(s),
  K = new Date().toLocaleDateString("en-CA");
const PR = ["الفجر", "الظهر", "العصر", "المغرب", "العشاء"];
const WS = [
  ["sn", "السنن الرواتب"],
  ["am", "أذكار الصباح"],
  ["pm", "أذكار المساء"],
  ["qr", "الورد القرآني"],
  ["ql", "قيام الليل"],
  ["fs", "صيام تطوع"],
];
const CH = [
  ["c1", "الصلوات الخمس في وقتها"],
  ["c2", "الاستيقاظ لصلاة الفجر"],
  ["c3", "قراءة جزء من القرآن"],
  ["c4", "يوم بلا غيبة"],
  ["c5", "غض البصر"],
  ["c6", "بر الوالدين"],
  ["c7", "صدقة اليوم"],
];
const RQ = [
  ["a", "ماذا أنجزت اليوم؟"],
  ["b", "فيمَ قصّرت؟"],
  ["c", "ما العادة التي أحتاج أن أعالجها؟"],
  ["d", "ماذا سأحسّن غدًا؟"],
];
const MSG = [
  ["«أحبُّ الأعمال إلى الله أدومُها وإن قلّ»", "متفق عليه"],
  [
    "﴿وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا﴾",
    "العنكبوت: 69",
  ],
];
const SM = {
  11: {
    n: "ذو القعدة",
    t: "أول الأشهر الحرم الثلاثة المتوالية.",
    v: [
      [
        "اعتمر النبي ﷺ عُمَرَه كلها في ذي القعدة إلا التي مع حجته.",
        "متفق عليه",
      ],
    ],
    d: "اجتناب ظلم النفس، والاستعداد لعشر ذي الحجة، والإكثار من الطاعات عامة.",
  },
  12: {
    n: "ذو الحجة",
    t: "فيه العشر الأوائل ويوم عرفة وعيد الأضحى.",
    v: [
      [
        "العمل الصالح في العشر الأوائل أحب إلى الله من العمل في غيرها.",
        "رواه البخاري",
      ],
      ["صيام يوم عرفة يكفّر السنة الماضية والباقية.", "رواه مسلم"],
    ],
    d: "التكبير والذكر في العشر، وصيام عرفة لغير الحاج، والأضحية لمن استطاع.",
  },
  1: {
    n: "المحرم",
    t: "أول شهور السنة الهجرية، سمّاه النبي ﷺ «شهر الله».",
    v: [
      ["أفضل الصيام بعد رمضان صيام شهر الله المحرم.", "رواه مسلم"],
      [
        "صيام عاشوراء يكفّر السنة التي قبله، ويُستحب صيام التاسع معه.",
        "رواه مسلم",
      ],
    ],
    d: "الإكثار من الصيام، وصيام التاسع والعاشر.",
  },
  7: {
    n: "رجب",
    t: "الشهر الحرام الفرد، بين جمادى وشعبان.",
    v: [["«ورجبُ مُضَر الذي بين جمادى وشعبان».", "متفق عليه"]],
    d: "لم يثبت تخصيصه بصلاة أو صيام معيّن؛ فيُجتهد فيه بالطاعات العامة واجتناب المعاصي.",
  },
};
let S = { days: {}, target: 4 },
  V = "home";
const day = (k) =>
  S.days[k || K] ||
  (S.days[k || K] = { p: [0, 0, 0, 0, 0], w: {}, pg: 0, ch: {}, r: {} });
const cnt = (o) => Object.values(o || {}).filter(Boolean).length;
const hp = (d) => {
  const o = {};
  new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  })
    .formatToParts(d)
    .forEach((x) => (o[x.type] = +x.value));
  return o;
};
const add = (d, n) => new Date(d.getTime() + n * 864e5);
function save() {
  try {
    localStorage.setItem(
      "dsc",
      JSON.stringify({ days: S.days, target: S.target }),
    );
  } catch (e) {
    toast("تعذّر الحفظ على هذا الجهاز");
  }
}
function toast(t) {
  const e = $("#toast");
  e.textContent = t;
  e.style.opacity = 1;
  setTimeout(() => (e.style.opacity = 0), 1600);
}
function prog() {
  const d = day();
  return Math.round(((d.p.filter(Boolean).length + cnt(d.w)) / 11) * 100);
}
function points() {
  return Object.values(S.days).reduce(
    (s, d) =>
      s +
      d.p.filter(Boolean).length * 10 +
      cnt(d.w) * 10 +
      cnt(d.ch) * 15 +
      (d.pg || 0) * 2 +
      (cnt(d.r) ? 5 : 0),
    0,
  );
}
function streak() {
  let n = 0,
    d = new Date();
  if (!day().p.every(Boolean)) d = add(d, -1);
  for (;;) {
    const x = S.days[d.toLocaleDateString("en-CA")];
    if (x && x.p.every(Boolean)) {
      n++;
      d = add(d, -1);
    } else return n;
  }
}
function season() {
  let d = new Date(),
    m = hp(d).month,
    n = 0;
  if (SM[m]) {
    while (hp(d).month === m && n < 32) {
      d = add(d, 1);
      n++;
    }
    return { m, cur: 1, n };
  }
  while (!SM[hp(d).month] && n < 400) {
    d = add(d, 1);
    n++;
  }
  return { m: hp(d).month, cur: 0, n };
}
const ck = (on, a, l) =>
  `<button class="chk${on ? " on" : ""}" data-a="${a}" aria-pressed="${!!on}" aria-label="${l}">${on ? "✓" : ""}</button>`;
const R = {
  home() {
    const s = season(),
      p = prog(),
      pt = points(),
      c = 2 * Math.PI * 64,
      m = MSG[new Date().getDate() % 2];
    return `<div class="hero"><div class="mut">${new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).format(new Date())} — ${new Date().toLocaleDateString("ar-EG", { day: "numeric", month: "long" })}</div>
 <div class="big">${SM[s.m].n}</div><div class="mut">${s.cur ? `شهر حرام — بقي ${s.n} يومًا` : `يبدأ بعد ${s.n} يومًا`}</div>
 <div class="ring"><svg viewBox="0 0 150 150" width="150" height="150"><circle cx="75" cy="75" r="64" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="75" cy="75" r="64" fill="none" stroke="var(--gold)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}" transform="rotate(-90 75 75)"/></svg><b>${p}%</b></div><div class="mut">إنجاز اليوم</div></div>
 <div class="box" style="text-align:center"><div class="big" style="font-size:1.3rem">${m[0]}</div><div class="src">${m[1]}</div></div>
 <div class="box stats"><div><b>${pt}</b>نقطة</div><div><b>${Math.floor(pt / 200) + 1}</b>المستوى</div><div><b>${streak()}</b>أيام متتالية</div></div>
 <p class="mut">النقاط تقيس ثباتك على العادات فقط، ولا تقيس إيمانك ولا منزلتك عند الله.</p>
 <p class="mut" style="text-align:center;margin-top:24px">تطوير: <span style="color:var(--gold)">محمد عبدالحليم زهران</span></p>`;
  },
  worship() {
    const d = day();
    return `<h2>العبادات اليوم</h2><div class="box">${PR.map((n, i) => `<div class="row"><span>صلاة ${n}</span>${ck(d.p[i], "p" + i, n)}</div>`).join("")}</div>
 <div class="box">${WS.map(([k, n]) => `<div class="row"><span>${n}</span>${ck(d.w[k], "w" + k, n)}</div>`).join("")}</div>`;
  },
  quran() {
    const d = day(),
      l7 = [...Array(7)].map(
        (_, i) => S.days[add(new Date(), -i).toLocaleDateString("en-CA")] || {},
      ),
      wk = l7.reduce((s, x) => s + (x.pg || 0), 0),
      ok = l7.filter((x) => (x.pg || 0) >= S.target).length,
      mo = Object.entries(S.days)
        .filter(([k]) => k.slice(0, 7) === K.slice(0, 7))
        .reduce((s, [, x]) => s + (x.pg || 0), 0);
    return `<h2>القرآن</h2><div class="box" style="text-align:center"><div class="mut">صفحات اليوم (الهدف ${S.target})</div><div class="ctr"><button class="btn" data-a="pg-">−</button><span class="big">${d.pg || 0}</span><button class="btn" data-a="pg+">+</button></div></div>
 <div class="box stats"><div><b>${wk}</b>هذا الأسبوع</div><div><b>${mo}</b>هذا الشهر</div><div><b>${ok}/7</b>أيام حققت الهدف</div></div>
 <div class="box"><label>الهدف اليومي (صفحات)<input id="tg" type="number" min="1" max="604" value="${S.target}"></label></div>`;
  },
  challenges() {
    const d = day();
    return `<h2>تحديات اليوم</h2><div class="box">${CH.map(([k, n]) => `<div class="row"><span>${n}</span>${ck(d.ch[k], "c" + k, n)}</div>`).join("")}</div><p class="mut">كل تحدٍّ تُتمّه = 15 نقطة.</p>`;
  },
  reflect() {
    return `<h2>محاسبة النفس</h2><div class="box">${RQ.map(([k, q]) => `<label style="display:block;margin-bottom:10px">${q}<textarea id="r${k}" rows="2"></textarea></label>`).join("")}<button class="btn" data-a="rs">احفظ المحاسبة</button></div>`;
  },
  months() {
    const s = season();
    return `<h2>الأشهر الحرم</h2><div class="box"><div class="big" style="font-size:1.15rem;line-height:2">﴿إِنَّ عِدَّةَ الشُّهُورِ عِندَ اللَّهِ اثْنَا عَشَرَ شَهْرًا فِي كِتَابِ اللَّهِ يَوْمَ خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ مِنْهَا أَرْبَعَةٌ حُرُمٌ ۚ ذَٰلِكَ الدِّينُ الْقَيِّمُ ۚ فَلَا تَظْلِمُوا فِيهِنَّ أَنفُسَكُمْ﴾</div><div class="src">التوبة: 36</div></div>
 ${[11, 12, 1, 7]
   .map((m) => {
     const x = SM[m];
     return `<div class="box${s.m == m ? " cur" : ""}"><h2 style="margin-top:0">${x.n}${s.m == m ? ` <span class="mut">(${s.cur ? "بقي " + s.n + " يومًا" : "بعد " + s.n + " يومًا"})</span>` : ""}</h2><p>${x.t}</p>${x.v.map((v) => `<p>${v[0]} <span class="src">${v[1]}</span></p>`).join("")}<p class="mut">أعمال مقترحة: ${x.d}</p></div>`;
   })
   .join("")}`;
  },
};
const TABS = [
  ["home", "الرئيسية"],
  ["worship", "العبادات"],
  ["quran", "القرآن"],
  ["challenges", "التحديات"],
  ["reflect", "المحاسبة"],
  ["months", "الأشهر الحرم"],
];
function render() {
  $("#app").innerHTML = R[V]();
  $("#nav").innerHTML = TABS.map(
    ([k, n]) =>
      `<button data-v="${k}" class="${k == V ? "on" : ""}">${n}</button>`,
  ).join("");
  if (V == "reflect")
    RQ.forEach(([k]) => ($("#r" + k).value = day().r[k] || ""));
  const t = $("#tg");
  if (t)
    t.onchange = () => {
      const v = Math.max(1, Math.min(604, +t.value || 1));
      S.target = v;
      save();
      render();
      toast("حُفظ الهدف");
    };
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.v) {
    V = b.dataset.v;
    render();
    scrollTo(0, 0);
    return;
  }
  const a = b.dataset.a,
    d = day();
  if (!a) return;
  if (a == "pg+") d.pg = (d.pg || 0) + 1;
  else if (a == "pg-") d.pg = Math.max(0, (d.pg || 0) - 1);
  else if (a[0] == "p") d.p[+a[1]] = d.p[+a[1]] ? 0 : 1;
  else if (a[0] == "w") {
    const k = a.slice(1);
    d.w[k] = !d.w[k];
  } else if (a[0] == "c") {
    const k = a.slice(1);
    d.ch[k] = !d.ch[k];
  } else if (a == "rs") {
    RQ.forEach(([k]) => (d.r[k] = $("#r" + k).value.trim()));
    save();
    toast("حُفظت المحاسبة");
    return;
  }
  save();
  render();
});
function norm() {
  for (const x of Object.values(S.days)) {
    if (!Array.isArray(x.p)) x.p = [0, 0, 0, 0, 0];
    for (const f of ["w", "ch", "r"])
      if (!x[f] || Array.isArray(x[f])) x[f] = {};
    x.pg = +x.pg || 0;
  }
}
try {
  const j = JSON.parse(localStorage.getItem("dsc") || "{}");
  S = { days: j.days || {}, target: j.target || 4 };
} catch (e) {}
norm();
render();
