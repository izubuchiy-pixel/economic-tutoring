import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {renderComponents} from './site-templates.mjs';
import {siteFiles,entryPages} from './site-files.mjs';
import {verifyPreclass,verifyOfferSources,verifyAIAndParents} from './verify-current-offers.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const baseline=process.argv[2] || 'HEAD';
const priceDraft=process.argv.includes("--allow-new-client-price-draft");
// Explicit, page-scoped approval: never disable preservation for other guides.
const guideUpdate=process.argv.includes('--allow-math-guide-update');
const mathGuide='guides/economics-math-basics.html';
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const previous=f=>execFileSync('git',['show',baseline+':'+f],{cwd:root,encoding:'utf8'});
const context={window:{}};
vm.runInNewContext(read('site-config.js'),context);
const config=context.window.ECONOMIC_TUTORING;
const baselineFiles=new Set(execFileSync('git',['ls-tree','-r','--name-only',baseline],{cwd:root,encoding:'utf8'}).trim().split('\n'));
const editorialPages = ["approach/index.html", "consultation/index.html", "before-university/index.html", "learning-notes/product-rule/index.html"];
const files=siteFiles(root);
const pages=new Map(files.map(f=>[f,read(f)]));
const norm=s=>s.replace(/[ \t]+$/gm,'').trim();
const issues=[];
let linkCount=0,jsonCount=0,guideCount=0,updatedGuideCount=0,componentCount=0;
const check=(value,label)=>{ if(!value)issues.push(label); };
function resolve(url,from) {
 const absolute=new URL(url,'https://economic-tutoring.pages.dev/'+from);
 let file=decodeURIComponent(absolute.pathname).slice(1);
 if(!file||file.endsWith('/')) file+='index.html';
 if(!path.extname(file)) file+='.html';
 return {file,anchor:decodeURIComponent(absolute.hash.slice(1))};
}
for(const [file,html] of pages) {
 const old=baselineFiles.has(file)?previous(file):null;
 check(!!old||entryPages.includes(file)||editorialPages.includes(file),file+': unexpected new page');
 check((html.match(/<h1(?:\s|>)/g)||[]).length===1,file+': h1 count');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 check(ids.length===new Set(ids).size,file+': duplicate IDs');
 const canonical=s=>s.match(/<link rel="canonical"[^>]+>/)?.[0]||'';
 if(old) check(canonical(html)===canonical(old),file+': canonical changed');
 else check(canonical(html).includes('href="https://economic-tutoring.pages.dev/'+file.replace(/index\.html$/,'')+'"'),file+': new canonical incorrect');
 const json=s=>[...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
 try {
   if(old) {
     const before=json(old),after=json(html);
     if(priceDraft && file==="pricing.html") for(const block of before) for(const offer of block.itemListElement||[]) {if(offer.name==="単発個別指導 60分") offer.price="6600";if(offer.name==="試験前3回集中パック") offer.price="18000";}
     // The approved subject expansion renames only this collection; all other
     // structured-data fields and all other pages retain strict regression checks.
     if(file==='universities/index.html') {
       const name='大学・科目別の経済学・経済数学サポート';
       check(after[0]?.name===name,file+': collection name mismatch');
       before[0].name=name;
     }
     if(guideUpdate && file===mathGuide) {
       const approved={headline:'経済数学が分からないときの勉強順｜式変形・微分・最適化',description:'式への代入・式変形・微分・偏微分から最適化まで、短い例題と解答で学び直す無料ガイド',dateModified:'2026-09-20'};
       for(const [key,value] of Object.entries(approved)) {
         check(after[0]?.['@graph']?.[0]?.[key]===value,file+': approved '+key+' mismatch');
         before[0]['@graph'][0][key]=value;
       }
     }
     for (const block of before) {
       if (file === 'pricing.html' && block.itemListElement) block.itemListElement = block.itemListElement.filter(x=>!x.name.startsWith('月4回・学習確認コース'));
       if (file === 'web-learning.html' && block['@graph']) block['@graph'] = block['@graph'].filter(x=>x.name !== '月4回・学習確認コース');
       if (file === 'index.html' || file === 'economics-tutor.html') for (const n of block['@graph'] || []) if (Array.isArray(n.serviceType)) n.serviceType = n.serviceType.filter(v=>v !== '授業なしの月4回・学習確認コース');
     }
     if (file === 'economics-tutor.html') for (const block of before) for (const item of block['@graph'] || []) if (item['@type'] === 'FAQPage') item.mainEntity = item.mainEntity.filter(q=>q.name!=='授業を受けないコースもありますか？');
     if(file==='before-university/index.html' && before[0]?.name==='大学入学前コース・受付開始前') before[0].name='大学入学前コース';
     assert.deepEqual(after,before);
   } else check(json(html).length>0,file+': JSON-LD missing');
   jsonCount+=json(html).length;
 }
 catch(error) {issues.push(file+': JSON-LD '+error.message);}
 const comp=renderComponents(config,html.match(/data-page="([^"]+)"/)?.[1]||'top');
 for(const kind of ['header','footer','contact']) {
   const marker=new RegExp('<!-- site:'+kind+' -->([\\s\\S]*?)<!-- /site:'+kind+' -->');
   const match=html.match(marker);
   if(kind!=='contact'||file==='consultation/index.html'||(!editorialPages.includes(file)&&(!old||old.includes('data-site-contact')||old.includes('site:contact')))) {
     check(!!match,file+': static '+kind+' missing');
     if(match) {check(norm(match[1])===norm(comp[kind]),file+': stale '+kind);componentCount++;}
   }
 }
 if(file.startsWith('guides/')&&file!=='guides/index.html') {
   const article=s=>s.match(/<article class="guide-article">[\s\S]*?<\/article>\s*(?=<div data-site-contact|<!-- site:contact|<\/main>)/)?.[0];
   // The complete teaching article ends before the shared consultation area.
   const body=s=>s.slice(s.indexOf('<article class="guide-article">'),s.indexOf('</main>')).replace(/(?:<div data-site-contact><\/div>|<!-- site:contact -->[\s\S]*?<!-- \/site:contact -->)/g,'').trim();
   if(guideUpdate && file===mathGuide) {
     for(const id of ['start','foundations','derivative','partial','self-check','optimization','constrained','study-route']) check(ids.includes(id),file+': missing learning branch '+id);
     check(html.includes('まだ習っていない内容'),file+': unlearned-content boundary missing');
     check(html.includes('q ≥ 0') && html.includes('x,y ≥ 0'),file+': variable domain missing');
     check(html.includes('その地点での変化率'),file+': derivative meaning missing');
     check(html.includes('href="/parents/#share"'),file+': parent share path missing');
     updatedGuideCount++;
   } else {
     check(norm(body(html))===norm(body(old)),file+': teaching article changed');
     guideCount++;
   }
 }
 for(const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
   const url=m[1];
   if(url.startsWith('mailto:')||url.startsWith('tel:')||url.startsWith('data:')||/^https?:/.test(url)&&!url.startsWith('https://economic-tutoring.pages.dev/')) continue;
   const {file:dest,anchor}=resolve(url,file);
   check(fs.existsSync(path.join(root,dest)),file+': missing '+url);
   if(anchor&&pages.has(dest)) check(new RegExp('\\bid="'+anchor.replace(/[.*+?^$()|[\]\\]/g,'\\$&')+'"').test(pages.get(dest)),file+': broken anchor '+url);
   linkCount++;
 }
 check(!/<div data-site-(header|footer|contact)>/.test(html),file+': unbuilt component');
}
const pricing=pages.get('pricing.html');
for(const key of Object.keys(config.products).filter(key=>key!=='quizService')) {
 const item=config.products[key];
 check(pricing.includes(norm(renderComponents(config,'pricing').detailRow(key))), 'pricing: missing complete '+key);
 for(const t of [...item.includes,...(item.excludes||[])]) check(pricing.includes(t),'pricing: missing scope '+key+' '+t);
}
for(const f of ['site-config.js','robots.txt','_redirects']) {
 if(f==='site-config.js' && priceDraft) {
 const oldContext={window:{}};vm.runInNewContext(previous(f),oldContext);const expected=JSON.parse(JSON.stringify(oldContext.window.ECONOMIC_TUTORING));expected.products.single.price=6600;expected.products.exam.price=18000;try{assert.deepEqual(JSON.parse(JSON.stringify(config)),expected);}catch(e){issues.push('Unexpected change outside two draft prices: '+e.message);}continue;
 }
 if(f==='site-config.js' && process.argv.includes('--allow-autumn-2026-campaign')) {
   const oldContext={window:{}};
   vm.runInNewContext(previous(f),oldContext);
   const before=JSON.parse(JSON.stringify(oldContext.window.ECONOMIC_TUTORING));
   const after=JSON.parse(JSON.stringify(config));
   before.trialCampaign={id:'autumn-2026',name:'秋学期スタートキャンペーン',applicationStartsAt:'2026-09-28T00:00:00+09:00',applicationEndsAt:'2026-10-15T00:00:00+09:00',sessionStart:'2026-10-01',sessionDeadline:'2026-10-20',sessionLabel:'2026年10月1日〜20日（日本時間）',applicationLabel:'2026年9月28日〜10月14日（日本時間）',price:0,maxParticipants:6};
   before.cta.primary='初回相談・体験の条件を確認して申し込む';
   try {assert.deepEqual(after,before);} catch(e) {issues.push('site-config.js: unapproved campaign/product change '+e.message);}
   continue;
 }
 if (f==='site-config.js') {
   const oldConfig={window:{}};
   vm.runInNewContext(previous(f),oldConfig);
   const actualConfig={window:{}};
   vm.runInNewContext(read(f),actualConfig);
   const a=JSON.parse(JSON.stringify(oldConfig.window));
   const b=JSON.parse(JSON.stringify(actualConfig.window));
   for (const value of Object.values(a)) if (value.products) delete value.products.quizService;
   try {assert.deepEqual(b,a);} catch(e) {issues.push('site-config.js: non-retired configuration changed '+e.message);}
   continue;
 }
 if(fs.existsSync(path.join(root,f))) check(read(f)===previous(f),f+': changed');
}
check(pages.get('instagram/index.html').includes('noindex,follow'),'Instagram indexing changed');
check(pages.get('index.html').includes('6z-RGrUeDGd1sQDVT5O0i68VGSX6dGDe9CU1xBNgJA4'),'ownership tag missing');
check(read('hp-refresh.css').includes('html:not(.js) .nav'),'no-JS navigation missing');
check(read('hp-refresh.css').includes('visibility:hidden'),'hidden CTA focus exclusion missing');
check(read('script.js').includes('event.key === "Escape"'),'Escape handling missing');
const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const oldUrls=[...previous('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
for(const url of oldUrls) check(urls.includes(url),'old sitemap URL removed '+url);
check(urls.length===18+entryPages.length+4,'sitemap count');
for (const file of editorialPages) {
 const html=pages.get(file);
 check(!!html, file+': missing editorial page');
 if(file==='before-university/index.html') {
  check(html.includes('index,follow')&&!html.includes('noindex'),file+': approved indexing');
  try {verifyPreclass(html);} catch(error) {issues.push(file+': '+error.message);}
  check(urls.filter(x=>x==='https://economic-tutoring.pages.dev/before-university/').length===1,file+': public course sitemap entry');
 } else check(urls.includes('https://economic-tutoring.pages.dev/'+file.replace(/index\.html$/,'')),file+': missing sitemap entry');
}
check(urls.length===new Set(urls).size,'duplicate sitemap URL');
check(read('sitemap.txt')===urls.join('\n')+'\n','text sitemap differs from XML URL list');
for(const url of urls) check(pages.has(resolve(url,'index.html').file),'sitemap unresolved '+url);
for(const f of entryPages) {
 const html=pages.get(f)||'';
 check(html.includes('id="contact"'),f+': inquiry section missing');
 check(html.includes(config.consultationForm.url),f+': existing form missing');
 check(html.includes('3,000円'),f+': paid trial price missing');
 check(!html.includes('noindex'),f+': entry excluded from search');
 const canonical=html.match(/rel="canonical" href="([^"]+)"/)?.[1];
 check(urls.includes(canonical),f+': entry missing from sitemap');
 if(f.startsWith('universities/')&&f!=='universities/index.html') {
   check(html.includes('id="sources"')&&html.includes('id="example"'),f+': sources/example missing');
   check(html.includes('公式・公認・提携サービスでは'),f+': affiliation boundary missing');
   check(html.includes('href="/parents/"'),f+': parent path missing');
 }
}
check(pages.get('parents/index.html')?.includes('本人が同意した相手・情報・範囲に限って'),'parent consent boundary missing');
const movedProof=s=>s.match(/<article class="proof-preview"[\s\S]*?<\/article>/)?.[0];
for(const contract of [verifyOfferSources,verifyAIAndParents]) {
 try {contract(read);} catch(error) {issues.push('current offers: '+error.message);}
}
check(movedProof(pages.get('learning-notes/product-rule/index.html'))===movedProof(previous(baselineFiles.has('learning-notes/product-rule/index.html') ? 'learning-notes/product-rule/index.html' : 'approach/index.html')), 'migrated proof differs from approved original');
const result={ok:issues.length===0,baseline,pages:files.length,staticComponents:componentCount,localLinksChecked:linkCount,jsonLdBlocks:jsonCount,preservedGuideArticles:guideCount,updatedGuideArticles:updatedGuideCount,completeProducts:Object.keys(config.products).filter(key=>key!=='quizService').length,sitemapUrls:urls.length,issues,browserVisualQA:'Not run: not requested',checkedAt:new Date().toISOString()};
console.log(JSON.stringify(result,null,2));
process.exitCode=issues.length?1:0;
