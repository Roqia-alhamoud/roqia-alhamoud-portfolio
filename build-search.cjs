// Run node build-search.cjs after updating docs/content.js. GitHub Pages serves docs/.
process.chdir(__dirname)
const fs = require('node:fs')
const read = path => fs.readFileSync('docs/'+path,'utf8')
const write = (path,data) => fs.writeFileSync('docs/'+path,data)
const {projects, caseNotes} = require('node:vm').runInNewContext(read('content.js')+'\n;({projects,caseNotes})')
const base = 'https://roqia-alhamoud.github.io/roqia-alhamoud-portfolio/'
const name = 'رقية الحمود'
const person = {'@type':'Person','@id':base+'#person',name,alternateName:'Roqia Alhamoud',url:base,jobTitle:'مطوّرة مواقع وتطبيقات',
  alumniOf:{'@type':'CollegeOrUniversity',name:'جامعة الملك سعود'},knowsAbout:['تطوير المواقع','لوحات التحكّم','قواعد البيانات','Android','Java','Firebase']}
const sizes = {pulse:[1800,1227],qei:[2250,1491],law:[2250,1055],wise:[2250,1659]}
const slug = {pulse:'pulsefit',qei:'quality-experts',law:'law-office',wise:'leader-wise'}
const page = p => slug[p.id]+'.html'
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const ld = obj => '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...obj},null,2).replaceAll('<','\\u003c')+'</script>'
function meta(path,title,description,img) {
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#080910">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${base+path}">
<meta property="og:locale" content="ar_SA">
<meta property="og:site_name" content="ملف أعمال رقية الحمود">
<meta property="og:type" content="${path?'article':'profile'}">
<meta property="og:url" content="${base+path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${base}assets/${img}">
<meta name="twitter:card" content="summary_large_image">`
}
const title='رقية الحمود | مطوّرة مواقع وتطبيقات | Roqia Alhamoud'
const desc='تعرّف على رقية الحمود (Roqia Alhamoud) وخبرتها في تطوير المواقع ولوحات التحكّم وتطبيقات أندرويد. استعرض تطبيق PulseFit وموقع معهد خبراء الجودة ومشاريعها الأخرى.'
const head = meta('',title,desc,'share.jpg')+'\n'+ld({'@type':'ProfilePage',url:base,name:title,description:desc,inLanguage:'ar',mainEntity:person,
  hasPart:projects.map(p=>({'@type':'WebPage',url:base+page(p),name:p.title}))})
const links = projects.map(p=>`<a href="${page(p)}" dir="auto">${esc(p.title)}</a>`).join('\n')
const home=read('index.html')
  .replace(/<title>[\s\S]*?(?=<link rel="icon")/,head+'\n')
  .replace(/<!-- cases -->[\s\S]*?<!-- end cases -->\n/,'')
  .replace('</section>\n<section id="lab"',`<!-- cases -->
<div class="caseLinks"><strong>صفحات المشاريع</strong>
${links}
</div><!-- end cases -->
</section>
<section id="lab"`)
write('index.html',home)
projects.forEach((p,i)=>{
  const path=page(p), title=p.title+' | '+p.kind+' | '+name
  const crumbs=['رقية الحمود',p.title].map((name,j)=>({'@type':'ListItem',position:j+1,name,item:j?base+path:base}))
  write(path,`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${meta(path,title,p.story,p.id+'-view.webp')}
<link rel="icon" href="assets/ra.svg">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="case.css">
${ld({'@type':'WebPage',url:base+path,name:title,inLanguage:'ar',description:p.story,author:{'@type':'Person',name,url:base,'@id':person['@id']},image:base+'assets/'+p.id+'-view.webp',breadcrumb:{'@type':'BreadcrumbList',itemListElement:crumbs}})}
</head>
<body class="casePage">
<nav aria-label="مسار التنقل"><a href="./"><img src="assets/ra.svg" alt="" width="48" height="32">رقية الحمود</a><a href="./#work">كل الأعمال ←</a></nav>
<main>
<div class="caseIntro">
<div><p class="eyebrow">${esc(p.kind)}</p>
<h1><bdi>${esc(p.title)}</bdi></h1>
<p>${esc(p.story)}</p></div>
<figure><a href="assets/${p.id}-view.webp"><img width="${sizes[p.id][0]}" height="${sizes[p.id][1]}" src="assets/${p.id}-view.webp" alt="${esc(p.view)}" fetchpriority="high"></a>
<figcaption>${esc(p.caption)}</figcaption></figure>
</div>
<div class="caseBody">
<section><h2>${esc(p.label)}</h2><p>${esc(p.description)}</p></section>
<section><h2>${esc(p.focus)}</h2><p>${esc(p.extra)}</p></section>
</div>
<p class="scope" dir="auto">${esc(caseNotes[i][2])}</p>
<div class="caseLinks"><strong>مشاريع أخرى</strong>
${projects.filter(q=>q!==p).map(q=>`<a href="${page(q)}" dir="auto">${esc(q.title)}</a>`).join('\n')}
</div>
</main>
<nav aria-label="روابط الملف"><a href="./#about">عن رقية الحمود</a><a href="./#contact">تواصل معي ←</a></nav>
</body></html>
`)
})
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['',...projects.map(page)].map(path=>'  <url><loc>'+base+path+'</loc></url>').join('\n')}
</urlset>
`)
