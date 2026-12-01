(() => {
  const site = window.ECONOMIC_TUTORING;
  if (!site) return;

  document.documentElement.classList.add("js");
  const yen = (value) => new Intl.NumberFormat("ja-JP").format(value);
  const product = (key) => site.products[key];
  const priceText = (key) => `${yen(product(key).price)}円`;
  const consultationHref = site.consultationForm.url;
  // Dates are explicitly qualified in static HTML too; never turn normal prices into zero.
  const campaign = site.trialCampaign;
  if (campaign) {
    const now = Date.now();
    const before = now < Date.parse(campaign.applicationStartsAt);
    const ended = now >= Date.parse(campaign.applicationEndsAt);
    document.querySelectorAll('[data-campaign-status]').forEach(el => {
      el.textContent = ended ? '2026年10月14日で申込期間は終了しました' : before ? '9/28受付開始予定｜' + campaign.applicationLabel : '申込受付中・空き状況は個別確認';
    });
    if (ended) {
      document.querySelectorAll('[data-campaign-offer]').forEach(el => { el.hidden = true; });
      document.querySelectorAll('[data-standard-offer]').forEach(el => { el.hidden = false; });
      document.querySelectorAll('[data-campaign-current]').forEach(el => { el.hidden = true; });
      document.querySelectorAll('[data-standard-trial]').forEach(el => { el.hidden = false; });
      document.querySelectorAll('[data-campaign-title]').forEach(el => { el.textContent = '初回相談・体験'; });
      document.querySelectorAll('[data-trial-cta]').forEach(el => {
        el.textContent = '初回相談・体験について相談する';
        el.href = '#contact';
      });
      document.querySelectorAll('[data-campaign-action]').forEach(el => {
        el.textContent = '通常の初回相談・体験について相談する';
      });
      document.querySelectorAll('[data-campaign-banner]').forEach(el => { el.hidden = true; });
      document.querySelectorAll('[data-campaign-inline]').forEach(el => { el.hidden = true; });
      document.querySelectorAll('[data-campaign-apply-note]').forEach(el => {
        el.textContent = '新規のキャンペーン受付は終了しました。期間内に適用を確認した方の体験は10/20まで0円です。新規の初回相談・体験は通常60分3,000円（税込）です。';
      });
    }
  }
  document.querySelectorAll("[data-direct-consultation], [data-consultation-link]").forEach((link) => {
    link.href = consultationHref;
    link.target = "_blank";
    link.rel = "noopener";
  });

  document.querySelectorAll("[data-price]").forEach((el) => {
    const item = product(el.dataset.price);
    if (item) el.textContent = priceText(el.dataset.price);
  });

  document.querySelectorAll("[data-product-name]").forEach((el) => {
    const item = product(el.dataset.productName);
    if (item) el.textContent = item.name;
  });

  const list = (items) => `<ul class="check-list">${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
  const exclusions = (items) => items?.length ? `<div class="not-included"><strong>確認事項</strong>${items.map((item) => `<p>${item}</p>`).join("")}</div>` : "";
  const card = (key, compact = false) => {
    const item = product(key);
    return `<article class="plan-card${key === "support8" || key === "quizService" ? " plan-card-focus" : ""}">
      <p class="plan-label">${item.label}</p><h3>${item.name}</h3>
      <div class="plan-price"><strong>${yen(item.price)}</strong><span>円<br>${item.unit}</span></div>
      ${item.priceNote ? `<p class="plan-price-note">${item.priceNote}</p>` : ""}
      <p class="plan-summary">${item.summary}</p>
      ${item.lessons || item.subjects ? `<div class="plan-facts">${item.lessons ? `<span>${item.lessons}</span>` : ""}${item.subjects ? `<span>${item.subjects}</span>` : ""}</div>` : ""}
      ${compact ? "" : `<details class="plan-details"><summary>含まれる内容を見る</summary>${list(item.includes)}${exclusions(item.excludes)}</details>`}
      <a class="text-link" href="#contact">このプランを相談する →</a>
    </article>`;
  };

  document.querySelectorAll("[data-plan-cards]").forEach((el) => {
    const keys = (el.dataset.planCards || "").split(",").map((v) => v.trim()).filter(Boolean);
    el.innerHTML = keys.map((key) => card(key)).join("");
  });

  document.querySelectorAll("[data-web-plan-cards]").forEach((el) => {
    el.innerHTML = ["testAddon"].map((key) => card(key, true)).join("");
  });

  const legalPrices = document.querySelector("[data-legal-prices]");
  if (legalPrices) {
    legalPrices.innerHTML = Object.values(site.products).map((item) => `<div><strong>${item.name}</strong><span>${item.legalPrice || `${yen(item.price)}円（${item.unit}）`}</span></div>`).join("");
  }

  const menuButton = document.querySelector(".menu-button");
  const navigation = document.querySelector(".nav");
  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    navigation.classList.remove("is-open");
    menuButton.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "メニューを開く");
    document.body.classList.remove("menu-open");
  };
  menuButton?.addEventListener("click", () => {
    const open = !navigation.classList.contains("is-open");
    closeMenu();
    if (open) {
      navigation.classList.add("is-open");
      menuButton.classList.add("is-open");
      menuButton.setAttribute("aria-expanded", "true");
      menuButton.setAttribute("aria-label", "メニューを閉じる");
      document.body.classList.add("menu-open");
    }
  });
  navigation?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (!navigation?.classList.contains("is-open")) return;
    if (event.key === "Escape") { closeMenu(); menuButton?.focus(); }
    if (event.key === "Tab") {
      const links = [...navigation.querySelectorAll("a")];
      const first = menuButton;
      const last = links.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  });
  const openAnchorDetails = () => {
    let target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); }
    catch { return; }
    if (target?.tagName === "DETAILS") target.open = true;
    target?.closest("details")?.setAttribute("open", "");
  };
  openAnchorDetails();
  window.addEventListener("hashchange", openAnchorDetails);
  window.addEventListener("resize", () => { if (window.innerWidth > 1120) closeMenu(); });

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const area = document.createElement("textarea");
      area.value = text; area.readOnly = true; area.style.position = "fixed"; area.style.opacity = "0";
      document.body.append(area); area.select();
      try { return document.execCommand("copy"); }
      catch { return false; }
      finally { area.remove(); }
    }
  }
  let timer;
  const status = document.querySelector(".copy-status");
  const showStatus = (message) => {
    if (!status) return;
    clearTimeout(timer); status.textContent = message;
    timer = setTimeout(() => { status.textContent = ""; }, 2600);
  };
  document.querySelector("[data-copy-template]")?.addEventListener("click", async () => {
    const copied = await copyText(document.querySelector("#contact-template")?.textContent.trim() || "");
    showStatus(copied ? "相談文をコピーしました。必要なところを書き足して送れます。" : "コピーできませんでした。上のひな形を選択してコピーしてください。");
  });
  document.querySelector("[data-copy-email]")?.addEventListener("click", async () => {
    const copied = await copyText(site.email);
    showStatus(copied ? "メールアドレスをコピーしました。" : "コピーできませんでした。メールアドレスを選択してコピーしてください。");
  });

  const mobileCta = document.querySelector(".hub-mobile-cta");
  const contactSection = document.querySelector("#contact");
  if (mobileCta && contactSection) {
    let contactFrame;
    const updateMobileCta = () => {
      const bounds = contactSection.getBoundingClientRect();
      mobileCta.classList.toggle("is-contact-visible", bounds.top < window.innerHeight && bounds.bottom > 0);
      contactFrame = undefined;
    };
    updateMobileCta();
    window.addEventListener("scroll", () => {
      if (contactFrame) return;
      contactFrame = requestAnimationFrame(updateMobileCta);
    }, { passive: true });
    window.addEventListener("resize", updateMobileCta);
  }

  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    try {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.08 });
      document.documentElement.classList.add("reveal-ready");
      revealElements.forEach((el) => observer.observe(el));
    } catch {
      document.documentElement.classList.remove("reveal-ready");
      revealElements.forEach((el) => el.classList.add("is-visible"));
    }
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }
})();

/* ET mobile reading: loaded through the shared production script. */
(() => {
  const route = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/$/, '');
  if (!new Set(["", "/approach", "/consultation", "/guides", "/index", "/parents", "/pricing", "/subjects", "/universities", "/universities/aoyama-gakuin/economics-math", "/universities/chuo/economics-math", "/universities/doshisha/economics-math", "/universities/gakushuin/economics-math", "/universities/hosei/economics-math", "/universities/kansai/economics-math", "/universities/keio/economics-math", "/universities/keio/macroeconomics", "/universities/keio/microeconomics", "/universities/kindai/economics-math", "/universities/komazawa/economics-math", "/universities/konan/economics-math", "/universities/kwansei-gakuin/economics-math", "/universities/kwansei-gakuin/macroeconomics", "/universities/kwansei-gakuin/microeconomics", "/universities/kyoto-sangyo/economics-math", "/universities/meiji/economics-math", "/universities/nihon/economics-math", "/universities/rikkyo/economics-math", "/universities/rikkyo/macroeconomics", "/universities/rikkyo/microeconomics", "/universities/ritsumeikan/economics-math", "/universities/ryukoku/economics-math", "/universities/senshu/economics-math", "/universities/sophia/economics-math", "/universities/sophia/macroeconomics", "/universities/sophia/microeconomics", "/universities/toyo/economics-math", "/universities/waseda/macroeconomics", "/universities/waseda/microeconomics"]).has(route)) return;
  const style = document.createElement('style');
  style.textContent = "/* Compact reading order is only applied to phone-sized layouts. */\n.et-phone {display:none}\n@media(max-width:640px){\n  .et-phone{display:block}\n  .et-phone-inline{display:inline}\n  .et-phone-desktop, #main .et-phone-desktop{display:none}\n  #main .et-phone-panel{padding-block:18px 24px}\n  .et-phone-panel h1,.et-phone-panel h2{margin:0 0 10px;line-height:1.35}\n  .et-phone-panel p{margin:0 0 10px}\n  .et-phone-panel .button{min-height:44px}\n  .et-phone-list{display:grid;gap:0;margin:0 0 12px;padding:0;list-style:none}\n  .et-phone-list a{display:grid;gap:4px;padding:12px 0;min-height:44px;border-bottom:1px solid #d6d5c5;color:inherit;text-decoration:none}\n  .et-phone-list a:focus-visible,.et-phone-toggle:focus-visible{outline:2px solid #334b34;outline-offset:3px}\n  .et-phone-list strong{color:#34432d}\n  .et-phone-list small,.et-phone-note{font-size:.875rem;color:#4b5148}\n  .et-phone-toggle{cursor:pointer;color:#34432d;font-weight:700;padding:12px 0;min-height:44px;line-height:1.5}\n  .et-phone-fold{border-top:1px solid #d6d5c5}\n  #main .et-phone-fold > section{padding-block:18px}\n  #main [id]{scroll-margin-top:92px}\n  #main .contact-card-form{min-width:0}\n  #main .contact-card-form .contact-form-button{min-height:44px}\n  body.et-phone-consult .hub-mobile-cta{display:none}\n  body.et-phone-consult #contact{padding-block:10px 24px}\n  body.et-phone-directory #universities{padding-top:8px}\n  body.et-phone-directory .university-directory-card{padding:13px}\n  body.et-phone-directory .university-directory-card h3{margin-bottom:6px}\n  body.et-phone-directory .university-finder{margin-top:6px}\n  body.et-phone-directory .university-finder input,body.et-phone-directory .university-finder select{font-size:16px}\n  body.et-phone-university .entry-hero .entry-lead{margin-bottom:10px}\n  body.et-phone-university #example,body.et-phone-university #course,body.et-phone-university #curriculum{padding-block:20px}\n  body.et-phone-home #home-title{font-size:clamp(1.6rem,6.6vw,1.9rem);line-height:1.35}\n  body.et-phone-home .service-first-hero .intro-body .home-mobile-lead{font-size:15px}\n}\n@media(max-width:640px){\n  #main .et-phone-contact{padding-block:15px;background:transparent}\n  #main .et-phone-contact .et-phone-panel{padding-block:12px}\n  #main .et-phone-contact .et-phone-panel h2{font-size:1.22rem}\n  #main .et-phone-contact .et-phone-panel p{color:#4b5148}\n  .site-footer .et-phone-fold{width:100%;grid-column:1/-1;grid-row:1}\n  .et-phone-subjects #subjects-list{padding-top:0}\n  .et-phone-subjects #subjects-list>.shell{padding-top:0}\n  .et-phone-subjects #subjects-list summary small{display:none}\n  .et-phone-jumps{display:flex;gap:20px;flex-wrap:wrap}\n  .et-phone-jumps a{display:inline-flex;align-items:center;min-height:44px;color:#34432d; font-weight:650}\n  .et-phone-university main .entry-hero h1 br{display:none}\n  .et-phone-university main .entry-hero h1{font-size:clamp(1.5rem,6.3vw,1.85rem);line-height:1.38}\n  .et-phone-university main .entry-hero .entry-hero-grid{gap:0}\n  .et-phone-university main .entry-hero + .et-phone-panel{padding-block:0}\n  .et-phone-finder #universities .university-finder h3,.et-phone-finder #universities .university-finder-help{display:none}\n  .et-phone-finder #universities .university-finder-controls{gap:8px}\n  .et-phone-finder #universities .university-finder-controls button{width:auto;min-height:44px}\n  .et-phone-finder #universities .et-phone-fold{margin-top:10px}\n}\n";
  document.head.append(style);
})();
(() => {
  const main = document.querySelector('main');
  if (!main) return;
  const phone = matchMedia('(max-width: 640px)');
  const path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/$/, '');
  if (!new Set(["", "/approach", "/consultation", "/guides", "/index", "/parents", "/pricing", "/subjects", "/universities", "/universities/aoyama-gakuin/economics-math", "/universities/chuo/economics-math", "/universities/doshisha/economics-math", "/universities/gakushuin/economics-math", "/universities/hosei/economics-math", "/universities/kansai/economics-math", "/universities/keio/economics-math", "/universities/keio/macroeconomics", "/universities/keio/microeconomics", "/universities/kindai/economics-math", "/universities/komazawa/economics-math", "/universities/konan/economics-math", "/universities/kwansei-gakuin/economics-math", "/universities/kwansei-gakuin/macroeconomics", "/universities/kwansei-gakuin/microeconomics", "/universities/kyoto-sangyo/economics-math", "/universities/meiji/economics-math", "/universities/nihon/economics-math", "/universities/rikkyo/economics-math", "/universities/rikkyo/macroeconomics", "/universities/rikkyo/microeconomics", "/universities/ritsumeikan/economics-math", "/universities/ryukoku/economics-math", "/universities/senshu/economics-math", "/universities/sophia/economics-math", "/universities/sophia/macroeconomics", "/universities/sophia/microeconomics", "/universities/toyo/economics-math", "/universities/waseda/macroeconomics", "/universities/waseda/microeconomics"]).has(path)) return;
  const q = (s, p = main) => p.querySelector(s);
  const all = (s, p = main) => [...p.querySelectorAll(s)];
  const undo = [];
  const hide = (...nodes) => nodes.filter(Boolean).forEach(node => {
    node.classList.add('et-phone-desktop'); undo.push(() => node.classList.remove('et-phone-desktop'));
  });
  const mount = (target, html, position = 'beforebegin') => {
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    const block = template.content.firstElementChild;
    target.insertAdjacentElement(position, block);
    undo.push(() => block.remove());
    return block;
  };
  const move = (node, target, position) => {
    if (!node || !target || node === target) return;
    const marker = document.createComment('desktop position');
    node.before(marker); target.insertAdjacentElement(position, node);
    undo.push(() => marker.replaceWith(node));
  };
  const fold = (node, label) => {
    if (!node) return;
    const box = mount(node, '<details class="et-phone-fold"><summary class="et-phone-toggle shell"></summary></details>');
    q('summary', box).textContent = label;
    move(node, box, 'beforeend');
  };
  const flag = name => {
    const cls = 'et-phone-' + name;
    document.body.classList.add(cls); undo.push(() => document.body.classList.remove(cls));
  };
  const panel = (target, html, position) => mount(target, '<section class="shell et-phone-panel">' + html + '</section>', position);
  const replaceHeading = (node, label) => {
    if (!node) return;
    const original = [...node.childNodes];
    node.textContent = label;
    undo.push(() => node.replaceChildren(...original));
  };
  const contextFold = (container, nodes, label) => {
    nodes = nodes.filter(Boolean);
    if (!container || !nodes.length) return;
    const wrapper = mount(container, '<details class="et-phone-fold"><summary class="et-phone-toggle"></summary></details>', 'beforeend');
    q('summary', wrapper).textContent = label;
    nodes.forEach(node => move(node, wrapper, 'beforeend'));
  };
  function revealAnchor() {
    if (!phone.matches || !location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!main.contains(target)) return;
    for (let node = target; node && node !== main; node = node.parentElement) {
      if (node.tagName === 'DETAILS' && !node.open) node.open = true;
    }
    const align = () => requestAnimationFrame(() => requestAnimationFrame(() => target.scrollIntoView({block: "start", behavior: "instant"})));
    if (document.readyState === "complete") align();
    else addEventListener("load", align, {once:true});
  }
  function compactContact() {
    const contact = q('#contact');
    if (!contact || !q('.inquiry-intro', contact)) return;
    const block = panel(contact, '<h2>無料でメール相談</h2><p>科目と困りごとが分かる範囲で相談できます。</p><a class="button button-navy" href="/consultation/#contact">相談する →</a>', 'afterbegin');
    all(':scope > :not(.et-phone-panel)', contact).forEach(node => {
      if (node !== block) hide(node);
    });
    contact.classList.add('et-phone-contact');
    undo.push(() => contact.classList.remove('et-phone-contact'));
  }
  function render() {
    while (undo.length) undo.pop()();
    if (!phone.matches) return;
    if (path === '' || path === '/index') {
      flag('home');
      replaceHeading(q('#home-title'), '大学の経済学・統計学のオンライン個別指導');
      replaceHeading(q('.home-mobile-lead'), '講義でつまずいた式も、試験前の1問も。');
      const nav = q('.home-mobile-routes');
      replaceHeading(q('a[href="/pricing"]', nav), '料金を見る →');
      replaceHeading(q('a[href="/subjects"]', nav), '対応科目を見る →');
      const extra = all('a', nav).slice(2);
      contextFold(nav, extra, '大学別・そのほかの案内');
    } else if (path === '/pricing') {
      const hero = q('.hub-page-hero');
      panel(hero, '<h1>料金・サービス</h1><p class="et-phone-note">表示は税込です。プラン未定でも相談できます。</p><ul class="et-phone-list"><li><a href="#single"><strong>単発・短期　6,600円／60分 →</strong><small>必要な問題を1対1で。体験不要。試験前3回は18,000円。</small></a></li><li><a href="#monthly"><strong>授業＋学習サポート　月29,800円〜 →</strong><small>個別授業・計画・授業外の質問・進捗確認。</small></a></li><li><a href="#learning-check-course"><strong>授業なし学習確認　1科目 月12,800円 →</strong><small>小テスト・解説・講師コメント。各科目月4回。</small></a></li></ul><a class="text-link" href="/consultation/">無料でメール相談する →</a>');
      hide(hero, q('#compare'));
      ['single','monthly','learning-check-course','trial','referral','price-revision','faq'].forEach((id,i) => {
        const node = q('#'+id);
        move(node,q('#contact'),'beforebegin');
        fold(node,['単発・3回パックの詳細','月4回・月8回の詳細','授業なし学習確認の詳細','継続を検討する方向けの有料体験','紹介・ペア入会特典','新規申込みの料金について','よくある質問・利用条件'][i]);
      });
    } else if (path === '/consultation') {
      flag('consult');
      const hero = q('.hub-page-hero');
      panel(hero,'<h1>無料でメール相談</h1><p>科目・希望時期・困っていることを、分かる範囲で。教材の添付は不要です。</p><p class="et-phone-note">単発・短期は体験不要。継続を検討する方は<a href="#trial-flow">有料体験（60分3,000円・税込）</a>も選べます。</p>');
      hide(hero,q('.consultation-routes'),q('.inquiry-intro'),q('.contact-card-form .contact-kicker'),q('.contact-card-form > h3'),q('.contact-card-form > p:not([class])'));
      fold(q('#trial-flow'),'継続を検討する方へ：有料体験の詳細');
      move(q('#contact'),q('.et-phone-panel'),'afterend');
      const form = q('.contact-card-form');
      move(q('.contact-form-button'),form,'afterbegin');
      move(q('.contact-assurance'),q('.contact-form-button'),'afterend');
      contextFold(form,[q('#learner-contact'),q('.inquiry-writing-example'),q('.inquiry-steps'),q('.inquiry-button-help'),q('.contact-alternatives')],'入力のヒント・フォーム以外の相談方法');
    } else if (path === '/subjects') {
      const hero = q('.hub-page-hero');
      panel(hero,'<h1>対応科目</h1><p>講義資料に合わせて、分からないところから。</p>');
      hide(hero,q('#subjects-list .section-heading-compact'),q('#subjects-list .hub-intro'));
      const ids = ['micro','macro','statistics','econometrics','mathematics'];
      ids.forEach(id => {
        const item = q('#'+id);
        if (!item) return;
        const opened = item.open; item.open = false; item.name = 'et-phone-subject';
        undo.push(() => { item.open = opened; item.removeAttribute('name'); });
      });
      ['learner-scope','situations','university-entry'].forEach((id,i) => fold(q('#'+id),['大学院・資格・社会人の方へ','授業中・試験前・再履修の相談','大学・科目別の案内'][i]));
      fold(q(':scope > section.hub-band:not([id])'),'相談時に用意するもの');
      fold(all(':scope > section.section-white:not([id])').find(node=>q('.hub-callout',node)), '対応できないご依頼');
      flag('subjects');
    } else if (path === '/universities') {
      flag('directory');
      const hero = q('.entry-hero'), finder = q('#universities');
      panel(hero,'<h1>大学・科目別に探す</h1><p>大学名や授業名で、公式の授業情報と復習例を探せます。</p>');
      hide(hero);
      move(finder,hero,'afterend');
      const shell = q('.shell',finder);
      contextFold(shell,all(':scope > p, :scope > h2',shell),'掲載情報の見方・確認範囲');
      const disclosure = q('.et-phone-fold',shell);
      if (disclosure) move(q('.entry-disclaimer',hero),q('summary',disclosure),'afterend');
      flag('finder');
      const subjects = q('#economics-subjects');
      const last = all('[data-university-group]').at(-1);
      if (last) move(subjects,last,'afterend');
      fold(subjects,'ミクロ・マクロ経済学から探す');
    } else if (path.startsWith('/universities/')) {
      flag('university');
      const hero = q('.entry-hero');
      if (!hero) return;
      const course = q('#course') || q('#curriculum'), example = q('#example') || q('#constrained-example');
      const shell = q('.shell',hero);
      contextFold(shell,[q('.entry-overview',hero),q('.trial-feature',hero),q('.entry-disclaimer',hero),q('.entry-jumps',hero)],'このページについて・有料体験');
      hide(q('.entry-kicker',hero),q('.hero-actions',hero),q('.entry-hero-grid > div > .fineprint',hero));
      if (course && example && example.parentElement === main) {
        const keys = panel(hero,'<p class="et-phone-jumps"><a href="#'+course.id+'">授業内容を見る</a><a href="#'+example.id+'">例題を見る</a></p>','afterend');
        move(course,keys,'afterend');
      }
      if (course && !(example && example.parentElement === main)) move(course,hero,'afterend');
      if (example && example.parentElement === main) move(example,course || hero,'afterend');
      fold(q('#route'),'復習の進め方・無料ガイド');
      fold(q('#prepare'),'相談・受講の進め方');
    } else {
      // Supporting pages keep their actual teaching samples and articles visible.
      const ids = path === '/parents' ? ['where','prepare','support','cost','progress','faq','share']
        : path === '/approach' ? ['method'] : path === '/guides' ? ['learning-start'] : [];
      const labels = {'where':'つまずきの見つけ方','prepare':'相談に必要なもの','support':'授業でできること','cost':'支援回数・費用','progress':'学習の確認方法','faq':'よくある質問','share':'ご家庭への共有','method':'教え方の詳しい考え方','learning-start':'ガイドの選び方'};
      ids.forEach(id => fold(q('#'+id),labels[id]));
      if (path === '/parents') {
        const hero = q('.entry-hero');
        if (hero) contextFold(q('.shell',hero),[q('.entry-overview',hero),q('.trial-feature',hero),q('.entry-jumps',hero)],'詳しい案内・有料体験');
      }
    }
    if (path !== '/consultation' && (path === '/pricing' || path === '/subjects' || path === '/parents' || path === '/guides' || path.startsWith('/universities'))) compactContact();
    const footer = document.querySelector('.site-footer .footer-grid');
    if (footer) {
      hide(q('.footer-brand', footer));
      contextFold(footer,[q('.footer-nav', footer)],'サイト案内・利用条件');
    }
    revealAnchor();
  }
  render();
  phone.addEventListener('change',render);
  addEventListener('hashchange',revealAnchor);
  main.addEventListener('click', event => {
    const a = event.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) revealAnchor();
  });
})();
