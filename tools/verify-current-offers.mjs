// Current public offer contracts. No network, writes, or release switches.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
export const compact=s=>s.replace(/\s+/g,'');
export const plain=s=>s.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
export function one(s,re,label){const matches=[...s.matchAll(re)];assert.equal(matches.length,1,label+': unique region');return matches[0][1];}
const has=(s,parts,label)=>{for(const p of parts)assert.ok(compact(s).includes(compact(p)),label+': '+p);};
const equalText=(s,t,label)=>assert.equal(compact(plain(s)),compact(t),label);
const section=(s,id)=>one(s,new RegExp('<section\\b[^>]*\\bid="'+id+'"[^>]*>([\\s\\S]*?)<\\/section>','g'),id);
export const trialRoutes='体験後に検討できるのは月額伴走と試験特化・個別対策です。試験前3回集中パックは無料メール相談からご案内し、体験後の選択肢とは分けます。体験やフォーム送信だけで契約・支払いは確定しません。';
const offerRows=[
 '試験前3回集中パック：苦手や頻出範囲を絞り、3回の授業で対策します。総額18,000円（60分×3回）。無料メール相談から。',
 '授業ありの月額伴走：普段の授業・課題・質問まで継続して支援します。月額29,800円（月4回）／月額54,800円（月8回・最大2科目）。',
 '試験特化・個別対策：1科目を試験日まで。公式集、必要に応じた小テストや模試、採点・解説を個別に組みます。標準は総額69,800円（60分×6回）。無料メール相談または初回相談・体験から。'
];
const offerFineprint='表示は税込です。試験特化・個別対策は、扱う範囲・教材・授業回数と総額を申込み前にご案内します。';
export function verifyPreclass(html){
 const main=one(html,/<main\b[^>]*>([\s\S]*?)<\/main>/g,'preclass main');
 assert.ok(html.includes('noindex,nofollow'),'preclass: noindex/nofollow retained');
 equalText(one(main,/<p class="preclass-status">([\s\S]*?)<\/p>/g,'preclass status'),'コース紹介・受付開始前','preclass: closed status');
 equalText(one(main,/<p class="preclass-notice">([\s\S]*?)<\/p>/g,'preclass notice'),'お申込みの受付は始めていません。現在はコースの紹介のみです。応募・お支払い・利用開始の受付は行っていません。','preclass: no intake/payment/start');
 const facts=one(main,/<dl class="preclass-facts">([\s\S]*?)<\/dl>/g,'preclass facts');
 const pairs=[...facts.matchAll(/<dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd>/g)].map(m=>[plain(m[1]),plain(m[2])]);
 assert.deepEqual(pairs,[['料金','税込6,500円・一括の都度払い'],['利用期間','教材を利用できる状態になってから30日間'],['更新','自動更新なし'],['対象','経済学部への入学を控え、数学の土台を準備したい方'],['18歳未満の方','正式なお申込みは保護者からお手続きください。']],'preclass: price/period/renewal/guardian');
 has(plain(main),['現在、大学入学前コースの応募は受け付けていません。','このページから応募・支払い・利用開始の手続きはできません。'],'preclass: intake remains closed');
 assert.ok(!/<(?:form|iframe|input|button|object|embed|script)\b/i.test(main),'preclass: no application controls');
 assert.ok(!/\b(?:on\w+|action|formaction)\s*=/i.test(main),'preclass: no inline application actions');
 const allowed=['/','/guides/economics-math-basics','/guides/university-statistics-study-order','/subjects'];
 const links=[...main.matchAll(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)].map(m=>m[1]??m[2]??m[3]);
 assert.deepEqual(links,['/','/guides/economics-math-basics','/guides/university-statistics-study-order','/subjects','/'],'preclass: only existing navigation/free guides');
 assert.ok(links.every(u=>allowed.includes(u)),'preclass: no intake/form/mail/payment link');
 assert.ok(!/受付開始しました|募集中|応募受付中/.test(plain(main)),'preclass: no open-intake claim');
}
export function verifyHomepage(source){
 const home=source('index.html');
 const box=one(home,/<div class="hub-precollege">([\s\S]*?)<\/div>/g,'homepage preclass');
 equalText(one(box,/<p>([\s\S]*?)<\/p>/g,'homepage preclass paragraph'),"料金は税込6,500円・一括の都度払いです。教材を利用できる状態になってから30日間で、自動更新はありません。現在は受付開始前です。",'homepage: exact approved closed-intake terms');
 assert.deepEqual([...box.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/before-university/'],'homepage: introduction link only');
}
export function verifyOfferSources(source){
 verifyHomepage(source);
 const pricing=source('pricing.html');
 const comparison=one(pricing,/<div class="hub-intro" id="exam-options">([\s\S]*?)<\/div>/g,'pricing comparison');
 const rows=[...comparison.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m=>plain(m[1]));
 assert.deepEqual(rows.map(compact),offerRows.map(compact),'pricing: three offers, units, scopes, routes');
 equalText(one(comparison,/<p class="fineprint">([\s\S]*?)<\/p>/g,'pricing comparison terms'),offerFineprint,'pricing: tax and prior scope/count/total confirmation');
 const examHTML=section(pricing,'exam-intensive');
 equalText(one(examHTML,/<summary>([\s\S]*?)<\/summary>/g,'exam standard price'),'EXAM INTENSIVE1科目・試験日まで69,800円60分×6回／税込','pricing: exam standard price/unit');
 const exam=plain(examHTML);
 has(exam,['1科目・試験日まで','69,800円','60分×6回／税込','無料メール相談、または初回相談・体験（60分3,000円）','教材や演習、授業回数・日程・総額を受講前にご提案','相談や体験だけで受講は確定しません。','体験後は、ご希望に応じて「授業あり伴走」またはこの「試験特化・個別対策」をご案内します。試験前3回集中パックは、無料メール相談からご相談ください。'],'pricing exam');
 const consultation=source('consultation/index.html');
 const trial=section(consultation,'trial-flow');
 has(plain(consultation),['単発授業・試験前3回集中パックは、無料メール相談からご案内します。','フォーム送信だけで予約・契約・支払いは確定しません。'],'consultation routes');
 const intro=one(trial,/<div class="section-heading-compact">([\s\S]*?)<\/div>/g,'trial introduction');
 has(plain(intro),['60分3,000円','月額伴走または試験特化・個別対策をご相談いただけます。','受講するかは体験後に決められます。試験前3回集中パックは無料メール相談からご案内します。'],'trial: exactly two subsequent candidates');
 assert.deepEqual([...intro.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/pricing#monthly','/pricing#exam-intensive','#contact'],'trial: two offer links and free email');
 return {comparison,rows};
}
export function verifyAIAndParents(source){
 const ai=source('ai/index.html');
 const visible=plain(one(ai,/<p class="ai-plan-routes">([\s\S]*?)<\/p>/g,'AI visible offers'));
 const copy=one(ai,/<textarea id="ai-question-template"[^>]*>([\s\S]*?)<\/textarea>/g,'AI copy text');
 for(const [label,text] of [['AI visible',visible],['AI copy',copy]])has(text,[
  '試験前3回集中パックは、弱点を絞る60分×3回・総額18,000円（税込）で、無料メール相談からです。',
  '授業ありの月額伴走は、普段の授業・課題・質問等を継続して支える月4回29,800円（税込）です。',
  '試験特化・個別対策は1科目・試験日まで、標準60分×6回・総額69,800円（税込）。',
  '個別の公式集や、必要に応じた小テスト・模擬試験等を組み、範囲・回数・総額は申込前に確認します。無料メール相談または初回相談・体験から相談できます。',
  '体験後に検討できるのは月額伴走と試験特化・個別対策です。試験前3回集中パックは無料メール相談からの案内で、体験後の選択肢とは分けてください。体験やフォーム送信だけで契約・支払いは確定しません。'
 ],label);
 has(copy,['初回相談・体験は、月額伴走または試験特化・個別対策を検討している方向けです。','準備中の入学前サービスを募集中として勧めないでください。','既存の案内・契約条件を区別'],'AI copy boundaries');
 assert.ok(!ai.includes('全7商品'),'AI: no incomplete all-products count');
 const parent=source('parents/index.html');
 const table=one(parent,/<table class="entry-table entry-pricing-table"[^>]*>([\s\S]*?)<\/table>/g,'parent pricing table');
 const body=one(table,/<tbody[^>]*>([\s\S]*?)<\/tbody>/g,'parent price rows');
 const rows=[...body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(m=>plain(m[1]));
 assert.equal(rows.length,6,'parent: six choices');
 has(rows[0],['初回相談・体験','3,000円','60分','体験後は月額伴走または試験特化・個別対策を検討できます。','体験やフォーム送信だけで契約・支払いは確定しません。'],'parent trial');
 has(rows[2],['試験前3回集中パック','18,000円','60分×3回','弱点を絞る','無料メール相談からご案内し、体験後の選択肢とは分けます。'],'parent three-session');
 has(rows[3],['月4回・単位取得伴走','29,800円','月額・60分×4回','普段の授業・課題・質問等を継続して支援'],'parent monthly');
 has(rows[5],['試験特化・個別対策','総額69,800円','標準60分×6回／税込','1科目・試験日まで','個別の公式集','必要に応じた小テスト・模擬試験','範囲・回数・総額は申込前に確認','無料メール相談または初回相談・体験から'],'parent exam');
}
export function verifyPackSummary(text){
 const summary=one(text,/料金・相談入口の要約（既存の見積・受講契約の条件は変更しません）\n([\s\S]*?)\n\n使い方\n/g,'TXT leading summary');
 const expected='試験対策と普段の授業で迷ったら'+offerRows.map(x=>'・'+x).join('')+offerFineprint+trialRoutes+'参照：https://economic-tutoring.pages.dev/pricing#exam-options'+'初回相談・体験：https://economic-tutoring.pages.dev/consultation/#trial-flow';
 assert.equal(compact(summary),compact(expected),'TXT: complete leading price/scope/route summary');
}
// No blanket HTML exemption: only the reviewed three-page transition is accepted.
// AI timestamp is generated; all other bytes must equal the reviewed candidate.
const transitions={
 'index.html':['860b0e3738fec8dbcb88af36d52c8b44890d0178785940f7ca1159bb1f6de9e8','e021e31083d3fe2e685e2cb7ae52bc285277d861ca5978c0ad566a98344f984a'],
 'ai/index.html':['b61996bf33cb62c4aeb878415eabab06426f7cccdb8896724d7300636a908193','f1b111c425ff3994a8682a19f48bde0b828e87f0006d7579cf6b0769aa092a7b'],
 'parents/index.html':['127cee3f8873964e3ee8f4ced1154df0866b59340c440bdbf91d76fdc0e13b77','de882829fcfe8919900db7ab9b6a3923d3dbd45be2a228163a7bfcede5529a15']
};
export function reviewedTransition(file,old,current){
 if(!transitions[file])return false;
 const digest=s=>createHash('sha256').update(file==='ai/index.html'?s.replace(/<time datetime="[^"]+" data-ai-updated>[^<]+<\/time>/,'<time data-ai-updated>GENERATED_DATE</time>'):s).digest('hex');
 const [before,after]=transitions[file];
 return [before,after].includes(digest(old))&&digest(current)===after;
}
