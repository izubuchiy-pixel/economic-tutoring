import {universityEntries,universityEntryId} from './university-entry-data.mjs';
// Build-time markup. Prices and service scope come only from site-config.js.
export function renderComponents(site, page) {
  const list = (items) => `<ul class="check-list">${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
  const yen = (value) => new Intl.NumberFormat("ja-JP").format(value);
  const product = (key) => site.products[key];
  const priceText = (key) => `${yen(product(key).price)}円`;
  const campaign = site.trialCampaign;
  const isInstagramPage = page === "instagram";
  const isParentPage = page === "parents";
  const isMathGuide = page === "guide-economics-math";
  // Audience expansion is supplemental: keep every university/guide landing page intact.
  const hasLearnerScope = ['top', 'subjects', 'pricing', 'ai-information', 'consultation'].includes(page);
  const campaignLink = isInstagramPage ? site.instagram.url : site.consultationForm.url;
  const trialOutline = `<ol class="trial-outline" aria-label="相談・体験の内容"><li><strong>相談</strong><span>つまずいているテーマを一つ選びます。</span></li><li><strong>授業体験</strong><span>実際の授業のように説明・練習し、途中の疑問も確認します。</span></li><li><strong>振り返り</strong><span>今後受講するかどうかを、体験してから検討できます。</span></li></ol>`;
  // Preserve historical post links without retaining the ended offer itself.
  const standardTrial = `<div class="inquiry-trial"${campaign ? '' : ' id="autumn-trial"'} data-standard-trial${campaign ? ' hidden' : ''}><p class="inquiry-trial-note"><strong>メールでのご相談は無料です。</strong><br>単発・短期の利用、継続的な学習支援、まだ決まっていない方も、同じ窓口でご相談いただけます。</p><p class="inquiry-trial-note">これから継続的な受講を検討している方の初回相談・体験は60分3,000円（税込）。メール相談とは別の有料サービスです。単発・短期の申込みに体験は必須ではありません。</p><a class="text-link" href="/consultation/#trial-flow">体験の内容・条件を見る →</a></div>`;
  const trialFeature = `
          <aside class="trial-feature${page === 'top' ? '' : ' trial-feature-wide'}" aria-label="初回相談・体験と入会金のご案内">
            <div class="trial-feature-main">
              ${campaign ? `<div data-campaign-offer>
                <p class="offer-eyebrow">${campaign.name}</p>
                <h2>相談しながら、<br>授業を体験する60分。</h2>
                <p class="offer-price"><span>初回相談・体験</span><strong>${campaign.price}<small>円</small></strong><span>通常${priceText('trial')}（税込）</span></p>
                <p class="offer-dates">申込：${campaign.applicationLabel}<br>実施：${campaign.sessionLabel}</p>
                <p class="offer-conditions">大学の経済学系科目で困っている新規の方／1人1回・最大${campaign.maxParticipants}名。空き状況・適用は個別確認。定員で受付終了、他特典との併用不可。</p>
                <a class="button button-trial" href="#autumn-trial">無料の相談・体験の条件を見る <span aria-hidden="true">→</span></a>
              </div>` : ''}
              <div data-standard-offer${campaign ? ' hidden' : ''}>
                <p class="offer-eyebrow">継続利用を検討する方への体験授業・相談</p>
                <h2>相談しながら、<br>授業を体験する60分。</h2>
                <p class="offer-standard-price">通常60分 <strong>${priceText('trial')}</strong>（税込）</p>
                <a class="button button-trial" href="#contact">初回相談・体験について相談する →</a>
              </div>
            </div>
            <div class="trial-feature-support">
              <p class="offer-benefit">悩みを相談し、一つのテーマで説明・練習を体験。教え方や進め方を確かめてから、受講を検討できます。</p>
              <div class="admission-note"><span>いつでも</span><strong>入会金 0円</strong><small>授業料・各プランの料金は別途</small></div>
              <p class="offer-reassurance">メール相談は原則無料です。体験だけの利用もOK。継続契約は任意です。<br>フォーム送信だけで契約・支払いは確定しません。</p>
              ${isParentPage ? '<p class="offer-reassurance">保護者から内容・費用の相談もできます。<br>実際の受講は、学生ご本人の希望を確認して進めます。</p>' : ''}
              <a class="text-link" href="/pricing">継続する場合の料金・支援範囲 →</a>
            </div>
          </aside>`;
  const campaignInline = campaign ? `<span data-campaign-inline> ${campaign.name}は条件付き0円（申込2026年9/28〜10/14・実施10/1〜20）。<a href="#autumn-trial">対象・条件を見る →</a></span>` : '';
  const campaignNotice = campaign ? `
          <aside class="trial-campaign" id="autumn-trial" aria-labelledby="trial-campaign-title">
            <p class="campaign-eyebrow" data-campaign-status>申込対象期間：${campaign.applicationLabel}</p>
            <h3 id="trial-campaign-title" data-campaign-title>${campaign.name}</h3>
            <div data-campaign-current>
            <p class="campaign-price">初回相談・体験60分 <strong>${campaign.price}円</strong><span>通常${priceText('trial')}（税込）</span></p>
            ${trialOutline}
            <p class="campaign-note">相談・授業体験・振り返りを合わせて60分。継続契約は必須ではありません。</p>
            <dl class="campaign-terms"><div><dt>申込期間</dt><dd>${campaign.applicationLabel}</dd></div><div><dt>実施期間</dt><dd>${campaign.sessionLabel}</dd></div><div><dt>対象・上限</dt><dd>大学の経済学系科目で困っている新規の方。受講者1人1回・最大${campaign.maxParticipants}名。</dd></div></dl>
            <p class="campaign-note">自動課金はありません。紹介・ペア特典など他特典との併用はできません。定員で受付終了。申込みだけで適用・日程は確定せず、対応科目と空き状況を確認して返信します。期間外・対象外は通常料金です。</p>
            <p class="campaign-apply-note" data-campaign-apply-note>${isInstagramPage ? 'DMで「秋学期無料体験希望」とお知らせください。' : 'フォームの「希望する相談内容」で「初回相談・体験を希望」を選んでください。合言葉の手入力は不要です。'}</p>
            <a class="button button-trial" data-campaign-action href="${campaignLink}" target="_blank" rel="noopener">${isInstagramPage ? '条件を確認して、Instagramで相談する' : '条件を確認して、相談・体験を申し込む'}</a>
            <p class="campaign-note">${isInstagramPage ? 'プロフィールの「メッセージ」から送信してください。' : 'Googleフォームが開きます。資料の添付は不要です。'}入会金はキャンペーン期間にかかわらず0円です。</p>
            </div>
            ${standardTrial}
          </aside>` : '';

  const entryExamples = {
    'university-keio-math': '慶應経済学部で数学概論Ⅱを履修しています。偏微分で、どの文字を定数として扱うのか分かりません。授業の進度に合わせて、1変数の微分から確認したいです。',
    'guide-economics-math': '経済数学で、微分の式は追えますが、なぜ利潤が最大になるのか説明できません。試験は○月ごろです。今の授業に必要な範囲から復習したいです。',
    ...Object.fromEntries(universityEntries.map(d => [universityEntryId(d), d.inquiry])),
    'university-sophia': '上智大学の経済数学解析で、微分の計算はできるのですが、最大だと確認するところが分かりません。現在の授業に合わせて復習したいです。',
    'university-kwansei': '関西学院大学の経済数学入門で、関数に代入することはできますが、微分の意味が分かりません。何から復習すべきか相談したいです。',
    'university-rikkyo': '立教大学の経済数学入門で、連立方程式と行列の関係が分かりません。いまの単元の前提から確認したいです。'
  };
  const navItems = [["pricing","料金・サービス","/pricing"],["subjects","対応科目","/subjects"],["approach","教え方・学び方","/approach/"],["guides","学習ガイド","/guides/"]];
  const consultationHref = site.consultationForm.url;
  const contactIsOnPage = isInstagramPage || hasLearnerScope;
  const primaryContactHref = isInstagramPage ? "#contact" : "/consultation/";

  const header = `
    <a class="skip-link" href="#main">本文へ移動</a>
    <header class="site-header">
      <div class="shell header-inner">
        <a class="brand" href="/" aria-label="economic_tutoring ホームへ">
          <span class="brand-name">Economic Tutoring</span>
          <span class="brand-sub">大学の経済学・統計学 学習サポート</span>
        </a>
        <button class="menu-button" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="global-nav"><span></span><span></span><span></span></button>
        <nav class="nav" id="global-nav" aria-label="メインナビゲーション">
          ${navItems.map(([id, label, href]) => `<a href="${href}"${page === id ? ' aria-current="page"' : page.startsWith('guide-') && id === 'guides' || page.startsWith('university-') && id === 'universities' ? ' aria-current="location"' : ""}>${label}</a>`).join("")}
          <a class="nav-cta" href="${primaryContactHref}">無料相談</a>
        </nav>
      </div>
    </header>${campaign ? `
    <div class="campaign-banner" data-campaign-banner><a href="${['legal','error'].includes(page) ? '/#autumn-trial' : '#autumn-trial'}"><span class="banner-label">秋学期スタートキャンペーン</span> <strong>初回相談・体験60分 0円</strong><span>2026年9/28〜10/14申込対象・条件あり →</span></a></div>` : ''}`;

  const footer = `
    <footer class="site-footer">
      <div class="shell footer-grid">
        <div class="footer-brand"><strong>${site.brand}</strong><p>大学生向け 経済学系専門科目のオンライン個別指導・学習確認</p></div>
        <nav class="footer-nav" aria-label="サイト案内">
          <div class="footer-nav-group"><h2>学習の入口</h2>
            <a href="/subjects">対応科目</a><a href="/universities/">大学・科目別の案内</a><a href="/guides/">学習ガイド</a><a href="/ai/">自分のAIでETを確認する</a>
          </div>
          <div class="footer-nav-group"><h2>サービス</h2>
            <a href="/">ホーム</a><a href="/economics-tutor">経済学塾・オンライン家庭教師</a><a href="/pricing">料金・サービス</a><a href="/web-learning">学習環境</a><a href="/parents/">保護者の方へ</a>
          </div>
          <div class="footer-nav-group"><h2>利用条件</h2>
            <a href="/terms">利用案内・受講規約</a><a href="/privacy">プライバシーポリシー</a><a href="/tokusho">特定商取引法に基づく表記</a>
          </div>
        </nav>
        <small>© 2026 ${site.brand}</small>
      </div>
    </footer>`;

  const inquirySource = isInstagramPage ? "Instagram LP" : isParentPage ? "保護者向けページ" : isMathGuide ? "経済数学の学習ガイド" : page.startsWith('university-') ? page : "公式サイト";
  const inquirySubject = encodeURIComponent("【サイト相談】受講について");
  const inquiryBody = encodeURIComponent(hasLearnerScope ? `学習の目的：
相談したい科目・教材名（版・該当箇所も分かれば）：
現在困っていること：
試験・学習の期限（未定でも可）：
大学・学部・学年（在学中の方のみ、分かる範囲で）：
相談経路：${inquirySource}` : `大学名・学部：
相談したい科目：
試験・課題の時期：
現在困っていること：
相談経路：${inquirySource}`);

  // On detailed pricing/consultation pages, avoid repeating the full trial explanation.
  const compactTrial = `<div class="inquiry-trial" id="autumn-trial" data-standard-trial><p class="inquiry-trial-note"><strong>メールでのご相談は無料です。</strong> 内容を確認して返信します。</p><a class="text-link" href="${page === 'consultation' ? '#trial-flow' : '#trial'}">有料の初回相談・体験について →</a></div>`;
  const consultationIntro = `
        <div class="inquiry-intro">
          <p class="section-label">相談の入口</p>
          <h2>プランは未定でも、<br>相談できます。</h2>
          <p>科目と、いま困っていることを分かる範囲で。「どこが分からないか」が整理できていなくても大丈夫です。</p>${campaignNotice || (['pricing', 'consultation'].includes(page) ? compactTrial : standardTrial)}
          ${page.startsWith('university-') || page === 'universities' || isMathGuide ? `
          <div class="inquiry-example"><h3>ご家族に説明したいときは</h3><p>支援内容・費用・進め方をまとめたページを、そのまま送れます。成人の受講者の学習状況は、ご本人の同意なく保護者へ共有しません。</p><a href="/parents/#share">保護者への説明用ページを見る →</a></div>` : ''}
        </div>`;

  const inquirySteps = `
          <ol class="inquiry-steps" aria-label="問い合わせから利用開始まで">
            <li><span>01</span><div><strong>状況を送る</strong><p>科目・時期・困りごと。プランは未定でも構いません。</p></div></li>
            <li><span>02</span><div><strong>対応可否と日程を確認</strong><p>内容を確認して返信し、必要な支援と条件をご案内します。</p></div></li>
            <li><span>03</span><div><strong>希望する支援を、合意後に開始</strong><p>単発授業や体験など、ご希望に応じて内容・料金・日程を確認します。メール相談のみで終えても構いません。</p></div></li>
          </ol>`;

  const instagramContact = `
    <section class="section contact inquiry-contact" id="contact">
      <div class="shell contact-grid">
        ${consultationIntro}
        <div class="contact-card">
          <p class="contact-kicker">INSTAGRAM</p>
          <h3>まずは、科目と困りごとをDMで。</h3>
          <p>大学・学年や試験時期も、分かる範囲で添えてください。</p>
          <div class="inquiry-example"><span>相談文の例</span><p>ミクロ経済学の予算制約が分かりません。式は書けるのですが、グラフから解き方を選ぶところで止まります。</p></div>
          <details class="inquiry-template-details"><summary>書き始めに迷ったら、ひな形を使う</summary><div class="contact-template" id="contact-template">相談したい科目：
いま困っていること：
大学・学年（分かる範囲で）：
試験などの時期（未定でも可）：</div><button class="button button-outline" type="button" data-copy-template>ひな形をコピー</button></details>
          <p class="copy-status" aria-live="polite"></p>
          <a class="button button-gold" href="${site.instagram.url}" target="_blank" rel="noopener">Instagramのプロフィールを開く</a>
          <p class="inquiry-button-help">プロフィールの「メッセージ」から送信してください。</p>
          ${inquirySteps}
          <div class="instagram-form-option">
            <p><strong>DM以外をご希望の方は、フォームでも。</strong><span>項目に沿って相談内容を送れます。資料の添付は不要です。</span></p>
            <a class="button button-navy contact-form-button" href="${site.consultationForm.url}" target="_blank" rel="noopener">フォームから相談する</a>
            <p class="contact-assurance">講義資料や答案の添付は不要です。送信だけで契約・支払いは確定しません。</p>
          </div>
          <div class="email-row"><a href="mailto:${site.email}?subject=${inquirySubject}&body=${inquiryBody}">${site.email}</a><button type="button" data-copy-email>コピー</button></div>
        </div>
      </div>
    </section>`;

  const officialContact = `
    <section class="section contact inquiry-contact" id="contact">
      <div class="shell contact-grid">
        ${consultationIntro}
        <div class="contact-card contact-card-form">
          <p class="contact-kicker">CONSULTATION FORM</p>
          <h3>${isParentPage ? '保護者の方からも、相談できます。' : 'フォームで、今の状況を送る。'}</h3>${hasLearnerScope ? `
          <div class="inquiry-example" id="learner-contact"><h4>社会人・大学院生の方も、同じフォームから。</h4><p>「ご相談者」で、在学していない方は「本人（学生以外）」、大学院生・専門職大学院生は「学生本人」を選んでください。保護者の方は「保護者」を選べます。</p><p>学校情報は在学中の方のみ、期限は分かる範囲で構いません。会社名・年齢は不要です。対応可否は教材・問題を確認してご案内します。</p></div>` : ''}
          <p>${isParentPage ? 'フォームの「ご相談者」で「保護者」を選んでください。大学・期限などは「不明」「未定」でも構いません。科目が分からない場合は「その他」を選べます。入力が難しい場合は下記メールでも相談できます。' : hasLearnerScope ? (page === 'consultation' ? '科目、困っていること、いつまでに取り組みたいかを分かる範囲でお知らせください。プランは未定で大丈夫です。教材・答案は返信後にご案内する方法で共有できます。' : '学習の目的、科目・教材名、困っている問題や箇所を分かる範囲でお知らせください。教材や答案の添付は不要です。資料の共有方法は返信後にご案内します。') : '大学・学年、科目、希望時期、困りごとなどを入力します。講義資料や答案の添付は不要です。'}</p>
          <details class="inquiry-example inquiry-writing-example"><summary>困りごとの書き方の例を見る</summary><p>${isParentPage ? '保護者です。大学生の子どもが経済数学の授業で困っています。まず、支援内容と費用について確認したいです。' : entryExamples[page] || '統計学の検定で、どの公式を使うのか判断できません。授業の演習を一人で進められるようになりたいです。'}</p></details>
          <a class="button button-navy contact-form-button" href="${site.consultationForm.url}" target="_blank" rel="noopener">${isParentPage ? '保護者として相談する' : page === 'consultation' ? '無料で相談する' : '科目と困りごとを相談する'}</a>
          <p class="contact-assurance">フォーム送信だけで契約・支払いは確定しません。</p>${isParentPage ? '\n          <p class="fineprint">成績や答案など、本人の個人情報は同意なく送らないでください。実際の受講はご本人の希望も確認して進めます。</p>' : ''}
          ${inquirySteps}
          <p class="inquiry-button-help">フォームでいただいた内容を確認し、事業用メールからご連絡します。</p>
          <div class="contact-alternatives">
            <p>入力前に短く相談したい方は</p>
            <a href="${site.instagram.url}" target="_blank" rel="noopener">Instagram DM</a>
            <span>または</span>
            <a href="mailto:${site.email}?subject=${inquirySubject}&body=${inquiryBody}">メール</a>
          </div>
        </div>
      </div>
    </section>`;

  const contact = page === "top" ? "<section class=\"section section-white hub-short-contact\" id=\"contact\"><div class=\"shell\"><div><p class=\"section-label\">CONTACT</p><h2>学びについて、相談する。</h2><p>単発でも継続でも、まだ未定でも。メールでのご相談は無料です。</p></div><a class=\"button\" href=\"/consultation/\">無料相談の案内を見る →</a></div></section>" : isInstagramPage ? instagramContact : officialContact;

  const detailRow = (key) => {
    const item = product(key);
    const price = `${yen(item.price)}円`;
    return `<details class="hub-plan-detail">
      <summary><span><small>${item.label}</small><strong>${item.name}</strong></span><b>${price}<em>${item.unit}</em></b></summary>
      <div class="hub-plan-detail-body">
        <p>${item.summary}</p>
        ${key === 'trial' ? '<p>授業や勉強の悩みを相談しながら、つまずいているテーマを一つ選び、実際の授業のように説明・練習を進めます。体験後に今後受講するかどうかをご検討いただけます。相談・授業体験・振り返りを合わせて60分です。</p>' : ''}
        ${key === 'trial' && campaign ? '<p class="hub-plan-price-note">表示は通常料金です。2026年9/28〜10/14申込み・10/1〜20実施の期間限定無料体験は、対象・上限などの条件があります。<a href="#autumn-trial">条件を見る →</a></p>' : ''}
        ${item.priceNote ? `<p class="hub-plan-price-note">${item.priceNote}</p>` : ""}
        ${item.lessons || item.subjects ? `<div class="hub-details-meta">${item.lessons ? `<b>${item.lessons}</b>` : ""}${item.subjects ? `<b>${item.subjects}</b>` : ""}</div>` : ""}
        <div class="hub-plan-columns"><div><h4>含まれる内容</h4>${list(item.includes)}</div>${item.excludes?.length ? `<div><h4>確認事項</h4>${list(item.excludes)}</div>` : ""}</div>
        <a class="text-link" href="#contact">このプランを相談する →</a>
      </div>
    </details>`;
  };


  return { header, footer, contact, detailRow, campaignInline, 'trial-feature': trialFeature };
}
