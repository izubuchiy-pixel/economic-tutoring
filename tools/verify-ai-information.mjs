import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {siteFiles} from './site-files.mjs';
import {verifyPreclass,verifyOfferSources,verifyAIAndParents,verifyPackSummary,reviewedTransition} from './verify-current-offers.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=f=>fs.readFileSync(root+f,'utf8');
const hash=s=>createHash('sha256').update(s).digest('hex');
const meta=JSON.parse(read('downloads/economic-tutoring-ai-sources.json'));
const baseline=process.argv.find((x,i)=>i>1&&!x.startsWith('--'))||meta.source_base_commit;
assert.match(meta.source_base_commit,/^[0-9a-f]{40}$/, 'source base commit format');
const baselineCommit=execFileSync('git',['rev-parse','--verify',baseline+'^{commit}'],{cwd:root,encoding:'utf8'}).trim();
execFileSync('git',['merge-base','--is-ancestor',baselineCommit,'HEAD'],{cwd:root});
const pack=read('downloads/economic-tutoring-ai-information.txt');
const excluded=['404.html','ai/index.html'];
const expected=siteFiles(root).filter(f=>!excluded.includes(f)).sort();
// Reuse only the existing read-only HTML extractor, never the writing build entry point.
// Commercial rules above are independently asserted, not derived from this extractor.
const extracted=JSON.parse(execFileSync('python3',['-B','-c',`
import importlib.util,json,sys
from pathlib import Path
from urllib.parse import urljoin
root=Path(sys.argv[1])
spec=importlib.util.spec_from_file_location('et_public_extractor',root/'tools/build-ai-information.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
result=[]
for file in json.load(sys.stdin):
 p=module.PublicText();p.feed((root/file).read_text());p.close()
 result.append({'file':file,'text':p.result(),'url':p.canonical,'title':''.join(p.title_parts).strip(),'links':list(dict.fromkeys(urljoin(p.canonical,h) for h in p.links))})
print(json.dumps(result,ensure_ascii=False))
`,root],{input:JSON.stringify(expected),encoding:'utf8',maxBuffer:20*1024*1024}));
function verify(m,text,source=read){
 verifyPreclass(source('before-university/index.html'));
 verifyOfferSources(source);
 verifyAIAndParents(source);
 verifyPackSummary(text);
 assert.equal(m.source_base_commit,baselineCommit,'source commit: exact declared build base');
 assert.equal(m.selection_summary_source,'pricing.html#exam-options');
 assert.equal(m.product_count_scope,'Current public intake offers');
 assert.equal(m.pack_file,'economic-tutoring-ai-information.txt');
 assert.equal(expected.length,56,'approved source count');
 assert.equal(m.page_count,56);assert.equal(m.guide_count,9);assert.equal(m.product_count,6);
 assert.deepEqual(m.pages.map(p=>p.file).sort(),expected,'exact source coverage');
 assert.equal(hash(text),m.pack_sha256,'pack bytes');
 assert.equal(Buffer.byteLength(text),m.pack_bytes);
 assert.equal(hash(source('site-config.js')),m.config_sha256,'configuration');
 assert.ok(!/草案|未公開|\/Users\/|IN_PROGRESS|funnel\.csv/.test(text),'private content');
 const ctx={window:{}};vm.runInNewContext(source('site-config.js'),ctx);
 const products=Object.fromEntries(Object.entries(ctx.window.ECONOMIC_TUTORING.products).filter(([key])=>key!=='quizService'));
 assert.equal(Object.keys(products).length,6);
 for(const p of Object.values(products)){
  assert.ok(text.includes(`【${p.name}】`),p.name);
  assert.ok(text.includes(`${p.price.toLocaleString('ja-JP')}円／${p.unit}`),p.name+' price');
  for(const item of [...p.includes,...p.excludes])assert.ok(text.includes(item),item);
 }
 for(const marker of ['6,600円','18,000円','29,800円','入会金：0円',
 '60分3,000円（税込）の初回相談・体験は、月額伴走を検討している方向けです',
 '単発・短期の申込みに体験は必須ではありません',
 '掲載の新料金は改定公開後の新規受付が対象です',
 '大学入学前コースはお申込み相談受付中です。税込6,500円・合意した利用開始時から30日間・自動更新なし。教材52点と質問対応（返信目安：土日祝を除く2営業日以内）、ライブ授業なし。18歳未満は保護者が手続きし、フォーム送信だけでは契約・支払い・利用開始は確定しません。公式案内：https://economic-tutoring.pages.dev/before-university/',
 'ご自身のAI','全文を扱えるかは利用先・設定によって異なります'])assert.ok(text.includes(marker),marker);
 const blocks=text.split('\n'+'='.repeat(50)+'\n').slice(1);
 assert.equal(blocks.length,expected.length,'exact generated source blocks');
 for(const [i,p] of m.pages.entries()){
  const actual=extracted[i];assert.equal(p.file,actual.file,'source ordering');
  assert.equal(hash(source(p.file)),p.html_sha256,p.file+': current source');
  assert.equal(p.url,actual.url,p.file+': canonical URL');
  assert.ok(p.url.startsWith('https://economic-tutoring.pages.dev/'),p.file+': official source URL');
  assert.equal(p.title,actual.title,p.file+': source title');
  assert.equal(p.text_sha256,hash(actual.text),p.file+': extracted text hash');
  const header=`資料 ${String(i+1).padStart(2,'0')}｜${p.title}\n公式URL：${p.url}\n本文\n${actual.text}\n\n本文内のリンク（同一ページ内へのリンクを含む）\n`;
  const body=[header,...actual.links.map(url=>'・'+url+'\n')].join('\n').trim();
  assert.equal(blocks[i].trim(),body,p.file+': full public body and links');
 }
 const page=source('ai/index.html');
 assert.ok(page.includes('download="economic-tutoring-ai-information.txt"'));
 assert.ok(page.includes('このHP内にAIチャットを設置するものではありません'));
 assert.ok(page.includes('data-copy-ai-question'));
 assert.match(m.generated_at_jst,/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+\+09:00$/,'generated JST timestamp');
 const date=m.generated_at_jst.slice(0,10).split('-').map(Number);
 assert.ok(page.includes(`<time datetime="${m.generated_at_jst.slice(0,10)}" data-ai-updated>${date[0]}年${date[1]}月${date[2]}日</time>`),'displayed snapshot date');
 assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|localStorage/.test(source('ai-information.js')));
}
verify(meta,pack);
// Fail-closed regression cases: neither updated hashes nor edited metadata may hide contradictions.
const cases=[
 ['wrong source base',()=>verify({...meta,source_base_commit:'0'.repeat(40)},pack)],
 ['missing source',()=>{const m=structuredClone(meta);m.pages.pop();verify(m,pack)}],
 ['source changed',()=>verify(meta,pack,f=>f==='approach/index.html'?read(f)+'changed':read(f))],
 ['pack altered',()=>verify(meta,pack+'changed')],
 ['wrong price with refreshed hash',()=>{const t=pack.replaceAll('6,600円','6,500円');verify({...meta,pack_sha256:hash(t),pack_bytes:Buffer.byteLength(t)},t)}],
 ['incorrect preclass status',()=>verify(meta,pack,f=>f==='before-university/index.html'?read(f).replace('入学前コース・お申込み相談受付中','コース紹介・受付開始前'):read(f))],
 ['trial eligibility removed',()=>{const t=pack.replaceAll('月額伴走を検討している方向けです','どなたでも利用できます');verify({...meta,pack_sha256:hash(t),pack_bytes:Buffer.byteLength(t)},t)}]
];
for(const [name,fn] of cases)assert.throws(fn,undefined,name);
// Preserve all HTML, including the separate homepage and preclass page.
// Only the exact reviewed homepage/AI/parent transition may differ (no general page exemption).
const beforeFiles=execFileSync('git',['ls-tree','-r','--name-only',baseline],{cwd:root,encoding:'utf8'}).trim().split('\n');
for(const f of beforeFiles.filter(f=>f.endsWith('.html'))){
 let old=execFileSync('git',['show',baseline+':'+f],{cwd:root,encoding:'utf8'});
 let current=read(f);
 if(process.argv.includes('--allow-trial-wording-update')) {
   old=old.replaceAll('継続受講を検討する','これから継続的な受講を検討している');
   if(f==='ai/index.html')old=old.replace(/<time datetime="[^"]+" data-ai-updated>[^<]+<\/time>/,current.match(/<time datetime="[^"]+" data-ai-updated>[^<]+<\/time>/)[0]);
 }
 if(process.argv.includes('--allow-teaching-example-update')&&f==='approach/index.html') {
   const strip=s=>s.replace(/<section class="section section-white" id="teaching-example">[\s\S]*?<\/section>/,'').replace(/<link rel="stylesheet" href="\/(?:proof-example|teaching-example)\.css\?v=1">/,'');
   old=strip(old);current=strip(current);
 }
 const searchReview=process.argv.includes('--allow-search-entry-update') ? JSON.parse(read('tools/search-entry-approved-html.json'))[f] : null;
 if(searchReview) {
   assert.equal(hash(old),searchReview.before,f+': exact search-entry baseline');
   assert.equal(hash(current),searchReview.after,f+': exact reviewed search-entry result');
 } else {
   const approved=JSON.parse(read('tools/preclass-launch-approved-html.json'))[f];
   if(approved && old!==current) { assert.equal(hash(old),approved.before,f+': exact preclass baseline');assert.equal(hash(current),approved.after,f+': exact preclass release'); }
   else if(!reviewedTransition(f,old,current))assert.equal(current,old,f+': unrelated HTML changed');
 }
}
for(const f of ['site-config.js','script.js','robots.txt','_redirects','styles.css','hp-refresh.css','entry-navigation.css','ai-information.js'].filter(f=>beforeFiles.includes(f)))assert.equal(read(f),execFileSync('git',['show',baseline+':'+f],{cwd:root,encoding:'utf8'}),f+': unchanged');
console.log(JSON.stringify({ok:true,baseline,publicSourcePages:56,negativeCases:cases.map(([name])=>name),allSourceHashesMatch:true,pricesAndApprovedPreclassTermsVerified:true,fullExtractedBodiesAndLinksMatch:true,scopedReviewedHTMLTransition:true},null,2));
