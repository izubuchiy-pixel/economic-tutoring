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
 assert.ok(html.includes('index,follow')&&!html.includes('noindex'),'preclass: approved public indexing');
 equalText(one(main,/<p class="preclass-status">([\s\S]*?)<\/p>/g,'preclass status'),'入学前コース・お申込み相談受付中','preclass: consultation status');
 has(plain(main),['税込6,500円・30日間・自動更新なし','フォーム送信だけでは契約・支払い・利用開始は確定しません。','52本','ライブ授業','正式なお申込みは保護者から','土日祝を除く2営業日以内','返金先を確認した後7営業日以内','返金手数料はETが負担します。','法令上認められる権利を制限するものではありません。'],'preclass: full approved terms');
 const facts=one(main,/<dl class="preclass-facts">([\s\S]*?)<\/dl>/g,'preclass facts');
 const pairs=[...facts.matchAll(/<dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd>/g)].map(m=>[plain(m[1]),plain(m[2])]);
 assert.deepEqual(pairs,[['料金','税込6,500円・一括の都度払い'],['お支払い','銀行振込（手数料はお客様負担）・振込案内後7日以内、かつ利用開始前まで'],['利用期間','双方で合意した利用開始時から30日間'],['更新','自動更新なし'],['対象','経済学部への入学を控え、数学の土台を準備したい方'],['18歳未満の方','正式なお申込みは保護者からお手続きください。']],'preclass: price/payment/period/renewal/guardian');
 assert.ok(!/<(?:form|iframe|input|button|object|embed|script)\b/i.test(main),'preclass: no embedded input/payment controls');
 assert.ok(!/\b(?:on\w+|action|formaction)\s*=/i.test(main),'preclass: no inline application actions');
 const formUrl='https://docs.google.com/forms/d/e/1FAIpQLSdDfuzpHmVM8tttRHmbgs8OqMxnbnQH7eaDENhmxJKGRLQxMg/viewform?usp=publish-editor';
 const links=[...main.matchAll(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)].map(m=>m[1]??m[2]??m[3]);
 assert.equal(links.filter(x=>x===formUrl).length,1,'preclass: sole dedicated respondent form');
 const allowed=['/','#preclass-application','mailto:economic.tutoring.office@gmail.com','/terms','/terms#preclass-individual','/tokusho','/privacy','/guides/economics-math-basics','/guides/university-statistics-study-order','/subjects',formUrl];
 assert.ok(links.every(u=>allowed.includes(u)),'preclass: no unapproved links');
 assert.ok(!/受付開始前|準備中|受け付けていません/.test(plain(main)),'preclass: no obsolete closed status');
}
export function verifyHomepage(source){
 const home=source('index.html');
 const box=one(home,/<div class="hub-precollege">([\s\S]*?)<\/div>/g,'homepage preclass');
 equalText(one(box,/<p>([\s\S]*?)<\/p>/g,'homepage preclass paragraph'),"料金は税込6,500円・一括の都度払いです。双方で合意した利用開始時から30日間で、自動更新はありません。お申込み相談の受付を開始しました。",'homepage: exact approved intake terms');
 assert.deepEqual([...box.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/before-university/'],'homepage: introduction link only');
}
export function verifyOfferSources(source){
 verifyHomepage(source);
 const pricing=source('pricing.html'), home=source('index.html'), consultation=source('consultation/index.html');
 const compare=one(pricing,/<div class="hub-intro" id="exam-options">([\s\S]*?)<\/div>/g,'pricing comparison');
 has(plain(compare),['60分6,600円','試験前の3回','60分×3回','18,000円','19,800円','1,800円','月4回29,800円','月8回54,800円','税込'],'public price/value');
 const services=section(home,'services');
 assert.deepEqual([...services.matchAll(/href="(\/pricing#[^"]+)"/g)].map(x=>x[1]),['/pricing#single','/pricing#monthly'],'homepage exactly 2 current routes');
 assert.equal((pricing.match(/<article class="service-card">/g)||[]).length,2,'pricing 2 choices');
 for (const file of ['index.html','pricing.html','consultation/index.html','parents/index.html','economics-tutor.html','instagram/index.html','web-learning.html','tokusho.html','terms.html','site-config.js']) {
   assert.doesNotMatch(source(file),/旧コース|試験特化|月4回・学習確認コース|授業なし学習確認|12,800円|69,800円/,file+' no retired course');
 }
 const trial=section(consultation,'trial-flow'), contact=section(consultation,'contact');
 assert.ok(consultation.indexOf('id="contact"') < consultation.indexOf('id="trial-flow"'),'free route before paid trial');
 has(plain(trial),['60分3,000円','月額伴走','継続契約は必須ではありません'],'trial stays optional');
 has(plain(contact),['無料で相談する','プランは未定で大丈夫','フォーム送信だけで契約・支払いは確定しません。'],'low-commitment contact');
 assert.ok(!/試験特化|授業なし学習確認/.test(consultation),'no obsolete intake in consultation');
 return {comparison:compare,rows:[]};
}
export function verifyAIAndParents(source){
 for(const file of ['ai/index.html','parents/index.html']) {
  const s=source(file);
  has(plain(s),['初回相談・体験','3,000円','18,000円','29,800円'],file);
  assert.ok(!/69,800円|#exam-intensive|#learning-check-course/.test(s),file+' no retired offer in public advice');
 }
}
export function verifyPackSummary(text){
 const summary=one(text,/料金・相談入口の要約（既存の見積・受講契約の条件は変更しません）\n([\s\S]*?)\n\n使い方\n/g,'TXT leading summary');
 has(summary,['単発・短期','6,600円','18,000円','29,800円','54,800円','https://economic-tutoring.pages.dev/pricing#exam-options'],'TXT prices and link');
 assert.ok(!/69,800円|12,800円/.test(summary),'no retired price in recommendations');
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
