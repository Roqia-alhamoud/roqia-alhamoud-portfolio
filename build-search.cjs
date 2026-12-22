// Run node build-search.cjs after updating docs/content.js. GitHub Pages serves docs/.
process.chdir(__dirname)
const fs = require('node:fs')
const read = path => fs.readFileSync('docs/'+path,'utf8')
const write = (path,data) => fs.writeFileSync('docs/'+path,data)
const {projects, caseNotes, englishProjects, translations} = require('node:vm').runInNewContext(read('content.js')+'\n;({projects,caseNotes,englishProjects,translations})')
const base = 'https://roqia-alhamoud.github.io/roqia-alhamoud-portfolio/'
const sizes = {pulse:[1800,1227],qei:[2250,1491],law:[2250,1055],wise:[2250,1659]}
const slug = {pulse:'pulsefit',qei:'quality-experts',law:'law-office',wise:'leader-wise'}
const page = p => slug[p.id]+'.html'
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const ld = obj => '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...obj},null,2).replaceAll('<','\\u003c')+'</script>'
const homeSource=read('index.html')
const paths=[]
for(const en of [false,true]){
const t=(ar,eng)=>en?eng:ar
const lang=t('ar','en'),dir=t('rtl','ltr')
const homePage=t('','en.html')
const name=t('رقية الحمود','Roqia Alhamoud')
const items=projects.map((p,i)=>en?{...p,...englishProjects[i]}:p)
const file=p=>page(p).replace('.html',t('.html','-en.html'))
function meta(path,title,description,img) {
  const arPath=path===homePage?'':path.replace('-en.html','.html')
  const enPath=arPath?arPath.replace('.html','-en.html'):'en.html'
  paths.push(path)
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#080910">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${base+path}">
<link rel="alternate" hreflang="ar" href="${base+arPath}">
<link rel="alternate" hreflang="en" href="${base+enPath}">
<meta property="og:locale" content="${t('ar_SA','en_US')}">
<meta property="og:site_name" content="${name}">
<meta property="og:type" content="${path===homePage?'profile':'article'}">
<meta property="og:url" content="${base+path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${base}assets/${img}">
<meta name="twitter:card" content="summary_large_image">`
}
const title=t('رقية الحمود | العلاقات العامة والتسويق والتنسيق الإداري والتقنية','Roqia Alhamoud | Public Relations, Marketing, Administration and Technology')
const desc=t('تعرّف على خبرات رقية الحمود (Roqia Alhamoud) في العلاقات العامة وتنسيق البرامج والتسويق بالمعارض وتطوير المواقع. تصفّح مشاريعها وحمّل سيرتها الذاتية.', 'Explore Roqia Alhamoud’s work in public relations, training coordination, exhibition marketing and web development. View projects and download her CVs.')
const person={'@type':'Person','@id':base+'#person',name,alternateName:t('Roqia Alhamoud','رقية الحمود'),url:base+homePage,
 alumniOf:{'@type':'CollegeOrUniversity',name:t('جامعة الملك سعود','King Saud University')},
 knowsAbout:t(['العلاقات العامة','التنسيق الإداري','التسويق','إدارة البيانات','تطوير المواقع والتطبيقات'],['Public relations','Administrative coordination','Marketing','Data management','Web and app development'])}
const head = meta(homePage,title,desc,'share.jpg')+'\n'+ld({'@type':'ProfilePage',url:base+homePage,name:title,description:desc,inLanguage:lang,mainEntity:person,
  hasPart:items.map(p=>({'@type':'WebPage',url:base+file(p),name:p.title}))})
const links = items.map(p=>`<a href="${file(p)}" dir="auto">${esc(p.title)}</a>`).join('\n')
let home=homeSource
  .replace(/<title>[\s\S]*?(?=<link rel="icon")/,head+'\n')
  .replace(/<!-- cases -->[\s\S]*?<!-- end cases -->\n/,'')
  .replace('</section>\n<section id="lab"',`<!-- cases -->
<div class="caseLinks"><strong>صفحات المشاريع</strong>
${links}
</div><!-- end cases -->
</section>
<section id="lab"`)
if(en){
 // Only translate text and accessibility labels in the body, keeping SVGs intact.
 const translate=s=>translations[s.trim()]?s.replace(s.trim(),esc(translations[s.trim()])):s
 const [top,body]=home.split('<body>')
 home=top.replace('lang="ar" dir="rtl"','lang="en" dir="ltr"')+'<body>'+body
  .replace(/>([^<>]+)</g,(_,text)=>'>'+translate(text)+'<')
  .replace(/(aria-label|title|alt)="([^"]+)"/g,(_,attr,text)=>attr+'="'+translate(text)+'"')
  .replace(/<a class="locale".*?<\/a>/,'<a class="locale" href="./" aria-label="العربية" lang="ar" hreflang="ar">عربي</a>')
}
write(homePage||'index.html',home)
items.forEach((p,i)=>{
  const path=file(p), title=p.title+' | '+p.kind+' | '+name
  const crumbs=[name,p.title].map((name,j)=>({'@type':'ListItem',position:j+1,name,item:j?base+path:base+homePage}))
  write(path,`<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${meta(path,title,p.story,p.id+'-view.webp')}
<link rel="icon" href="assets/ra.svg">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="case.css">
${ld({'@type':'WebPage',url:base+path,name:title,inLanguage:lang,description:p.story,author:{'@type':'Person',name,url:base,'@id':person['@id']},image:base+'assets/'+p.id+'-view.webp',breadcrumb:{'@type':'BreadcrumbList',itemListElement:crumbs}})}
</head>
<body class="casePage">
<nav aria-label="${t('مسار التنقل','Breadcrumbs')}"><a href="${homePage||'./'}"><img src="assets/ra.svg" alt="" width="48" height="32">${name}</a><a href="${en?page(p):page(p).replace('.html','-en.html')}" lang="${t('en','ar')}">${t('EN','عربي')}</a><a href="${homePage||'./'}#work">${t('كل الأعمال ←','All work →')}</a></nav>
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
<p class="scope" dir="auto">${esc((en?p.facts:caseNotes[i])[2])}</p>
<div class="caseLinks"><strong>${t('مشاريع أخرى','Other projects')}</strong>
${items.filter(q=>q!==p).map(q=>`<a href="${file(q)}" dir="auto">${esc(q.title)}</a>`).join('\n')}
</div>
</main>
<nav aria-label="${t('روابط الملف','Profile links')}"><a href="${homePage||'./'}#experience">${t('خبراتي العملية','Work experience')}</a><a href="${homePage||'./'}#contact">${t('تواصل معي ←','Contact me →')}</a></nav>
</body></html>
`)
})
}
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path=>'  <url><loc>'+base+path+'</loc></url>').join('\n')}
</urlset>
`)
