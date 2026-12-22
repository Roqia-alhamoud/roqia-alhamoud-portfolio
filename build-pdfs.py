"""Generate the three bilingual downloads after running build-search.cjs.
Requires Python Playwright, Chromium and Node.js. Reuses the site's fonts and images.
"""
import json
from html import escape
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
from shutil import which

root = Path(__file__).resolve().parent
docs = root / 'docs'
base = 'https://roqia-alhamoud.github.io/roqia-alhamoud-portfolio/'
data = subprocess.check_output(['node','-e',(docs/'content.js').read_text()+
    '\nconsole.log(JSON.stringify({projects,englishProjects,caseNotes}))'])
source = json.loads(data)
email = 'roqia.alhamoud@gmail.com'
phone = '+966559962613'
css = """
@page{size:A4;margin:0}
@font-face{font-family:Plex;src:url(assets/IBMPlexSansArabic400.woff2)}
@font-face{font-family:Plex;src:url(assets/IBMPlexSansArabic600.woff2);font-weight:600}
@font-face{font-family:Alex;src:url(assets/Alexandria600.woff2);font-weight:600}
@font-face{font-family:Alex;src:url(assets/Alexandria700.woff2);font-weight:700}
@font-face{font-family:Man;src:url(assets/Manrope800.woff2);font-weight:800}
*{box-sizing:border-box;margin:0;padding:0}
html{print-color-adjust:exact;-webkit-print-color-adjust:exact}
body{font:12pt/1.54 Plex,Arial,sans-serif;color:#22263f}
article{width:210mm;height:296.8mm;position:relative;padding:15mm 16mm;break-after:page}
article:last-child{break-after:auto}
article:lang(en){font:11.2pt/1.48 Arial,sans-serif}
h1,h2,h3,strong{font-family:Alex,Arial,sans-serif;font-weight:600;line-height:1.52}
:lang(en):is(h1,h2,h3,strong){font-family:Man,Arial,sans-serif;letter-spacing:-.02em}
h1{font-size:27pt;font-weight:700;line-height:1.4}
a{color:inherit;text-decoration:none}
.kicker,footer,.contact{display:flex;justify-content:space-between;align-items:center}
.kicker{font:600 10pt Alex,sans-serif;color:#6551aa;padding-bottom:3mm;border-bottom:.35mm solid #a99dd9;margin-bottom:5mm}
.kicker img{width:13mm;filter:brightness(.65)}
footer{position:absolute;inset-inline:16mm;bottom:9mm;border-top:1px solid #c5c4d8;padding-top:3mm;color:#605a78;font-size:9.6pt}
.role{color:#563fa4;font:600 13pt/1.6 Alex,sans-serif;margin:1mm 0 2mm}
.contact{font:10.4pt Arial;color:#292345;direction:ltr;padding:3.4mm 0;border-block:1px solid #dcd9ec;margin:3mm 0}
.contact a:last-child{color:#503ba4;text-decoration:underline;text-underline-offset:3px}
h2{font-size:14pt;color:#513c99;margin:4.5mm 0 1.8mm;border-inline-start:1.1mm solid #9180ee;padding-inline-start:3mm}
h3{font-size:11.4pt}
.entry{margin:0 0 3.4mm}
.entry p{margin-top:.8mm}
.org{font:600 11pt/1.5 Plex,Arial;color:#5c5674}
.cv .entry:last-child{margin-bottom:0}
.cv:lang(en) .entry{margin-bottom:4.5mm}
.cv:lang(en) h2{margin-top:5mm}
.cv:lang(en) .org{font:normal 10.6pt Arial}
.cv .summary{margin-top:5mm}
.cv .entry p{margin-top:1.9mm}
.cv .entry{margin-bottom:4.7mm}
.cv h2{margin-top:5.5mm}
.cover .toc{margin-top:8mm}
.toc h3{margin-bottom:2mm;color:#c5b7ff}
.toc div{display:flex;justify-content:space-between;border-bottom:1px solid #403757;padding-block:2.4mm}
.toc bdi{color:#b3c8ff;font:800 10pt Man}
.cv .level{margin-top:1.3mm}
.cover{background:radial-gradient(ellipse at 10% 0%,#251d4b,transparent 55%),#0a0a14;color:white}
.cover .kicker,.cover footer{border-color:#4a4765;color:#d9d3ff}
.cover .kicker img{filter:none}
.cover h1{font-size:36pt}
.cover .role{color:#c5b7ff;font-size:15pt}
.cover .summary{max-width:166mm;font-size:14pt;line-height:1.65;color:#eeeafa;margin:4mm 0 6mm}
.cover .contact{color:#fff;border-color:#4a4765;margin-top:7mm}
.cover .contact a:last-child{color:#c5b7ff}
.profile{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin:7mm 0}
.profile div{border-top:1px solid #5f5786;padding:4mm 0}
.profile h3{color:#c5b7ff;font-size:12pt;margin-bottom:2mm}
.profile p{font-size:11.5pt;color:#eeecff;line-height:1.6}
.cover .study{color:#e4defe;line-height:1.8}
.history h1,.work h1{font-size:23pt;margin-bottom:3mm}
.history .entry{padding:7mm 0;border-top:1px solid #d3cfe6;margin:0}
.history h3{font-size:13pt;color:#4c3797}
.history .org{display:block;font-size:12pt;margin:1mm 0}
.history .dash,.cover .dash{display:none}
.history .entry p{font-size:12pt}
.history:lang(en) .entry p{font-size:11.45pt}
.project{border-top:1px solid #b8aedc;padding:4mm 0 6mm}
.project img{display:block;width:100%;height:52mm;object-fit:contain;background:#0b0c15;border-radius:3.5mm}
.project h2{margin:2.5mm 0 1mm;font-size:14pt}
.project .description{margin:2mm 0;line-height:1.55;font-size:11.7pt}
.project small{display:block;font-size:9.8pt;color:#5b5871;margin-top:1mm}
.project .link{font:600 10pt Alex,Arial;color:#5946ad;text-decoration:underline;text-underline-offset:3px}
.work:lang(en) .description{font-size:11.1pt}
"""
def make(lang, kind, jobs, skills):
    en=lang=='en'
    def t(ar,english):return english if en else ar
    name=t('رقية الحمود','Roqia Alhamoud')
    home=base+t('','en.html')
    admin=kind=='Admin-Marketing-CV'
    portfolio=kind=='Portfolio'
    title=t('السيرة الذاتية','Curriculum vitae') if not portfolio else t('ملف الأعمال','Portfolio')
    topic=t('العلاقات العامة والتنسيق الإداري والتسويق','Public relations, administration and marketing')
    if portfolio:topic=t('العلاقات العامة والتنسيق الإداري والتسويق والتطوير التقني','Public relations, administration, marketing and web development')
    elif not admin:topic=t('مطوّرة مواقع وتطبيقات','Web and application developer')
    edu=t('دبلوم متوسط في البرمجة وقواعد البيانات، جامعة الملك سعود','Intermediate Diploma in Programming and Databases, King Saud University')
    languages=t('العربية (ممتازة)  ·  الإنجليزية (جيدة)','Arabic (excellent)  ·  English (good)')
    contact=f'<div class="contact"><a href="mailto:{email}">{email}</a><a href="tel:{phone}">+966 55 996 2613</a><a href="{home}">{t("الموقع الشخصي","Portfolio site")}</a></div>'
    pages=[]
    def page(style,label,body):
        foot=t('النسخة العربية','English edition')
        if portfolio:foot=title+'  /  '+foot
        num=len(pages)+1+(4 if en and portfolio else int(en))
        total=8 if portfolio else 2
        pages.append(f"""<article class="{style}" lang="{lang}" dir="{t('rtl','ltr')}">
        <div class="kicker"><span>{label}</span><img src="assets/ra.svg" alt=""></div>
        <div class="body">{body}</div>
        <footer><a href="{home}">{name}</a><span>{foot}</span><bdi dir="ltr">{num:02} / {total:02}</bdi></footer></article>""")
    def entry(i,detail=None):
        org,role,text=jobs[i]
        return f'<div class="entry"><h3>{role}<span class="dash">  —  </span><span class="org">{org}</span></h3><p>{detail or text}</p></div>'
    hero=f'<h1>{name}</h1><p class="role">{topic}</p>'
    if not portfolio:
        if admin:
            summary=t('أدرت التواصل المؤسسي في جمعية «سمعية»، ونسّقت مع الشركاء لمتابعة برامجها التدريبية ومبادراتها. شاركت في تسويق المنتجات في المعارض، وأستخدم خبرتي التقنية لتنظيم البيانات ومتابعة الأعمال الإدارية.',
            'I managed communications at Samiyah and coordinated training programs with partners. My experience also includes presenting products at exhibitions, working with customers and maintaining records for administrative teams.')
            exp=entry(0)+entry(1)+entry(2,t('نظّمت بيانات المعهد وحدّثتها وتابعت المهام الإدارية والتقنية. طوّرت الموقع ولوحة التحكّم التي يستخدمها الفريق لإدارة السجلات.',
            'I maintained the institute’s records, coordinated administrative and technical tasks, and built its website and dashboard for managing data.'))+entry(3,t('شاركت في متابعة الأعمال الإدارية والتقنية واقتراح حلول لاحتياجات المكتب. طوّرت الموقع ولوحة التحكّم لإدارة المحتوى.',
            'I supported office operations, proposed solutions for the team and built a website and dashboard for managing content.'))
            skills_text=t('التواصل مع الشركاء والعملاء، تنسيق البرامج، متابعة المهام، تشغيل أجنحة المعارض، تنظيم البيانات، <bdi>Excel</bdi> و<bdi>Word</bdi>.',
            'Partner and customer communication, program coordination, task tracking, exhibition operations, data management, Microsoft Excel and Microsoft Word.')
        else:
            summary=t('أطوّر مواقع ولوحات تحكّم للفرق الإدارية. صمّمت واجهات لعرض البرامج التدريبية والخدمات القانونية، وطوّرت تطبيق أندرويد للعضويات الرياضية باستخدام Java وFirebase.',
            'I build websites and dashboards for administrative teams. My work includes a training catalog, a legal services website and an Android app for gym memberships built with Java and Firebase.')
            exp=entry(2)+entry(3)+entry(4)
            exp+=f"""<h2>{t('مشروع التخرّج','Graduation project')}</h2>
            <div class="entry"><h3><a href="{home.replace('en.html','')}pulsefit{t('','-en')}.html">PulseFit · Android</a></h3>
            <p>{t('طوّرت تطبيقًا يتيح للمشترك استخدام عضوية واحدة في أندية شريكة في دول مختلفة. برمجت إنشاء الحسابات وتسجيل الدخول باستخدام Firebase Authentication وحفظت بيانات المشتركين في Cloud Firestore.',
            'I developed an Android app for using one membership across partner gyms in multiple countries. I implemented sign-up and sign-in with Firebase Authentication and stored member records in Cloud Firestore.')}</p></div>"""
            skills_text=t('تصميم المواقع وتطوير تطبيقات الويب ولوحات التحكّم، إدارة قواعد البيانات، تطوير تطبيقات أندرويد باستخدام Java وFirebase.',
            'Web design and development, admin dashboards, database management, Android, Java, Firebase Authentication and Cloud Firestore.')
        page('cv',title,hero+contact+f"""<p class="summary">{summary}</p><h2>{t('خبرات مختارة','Selected experience')}</h2>{exp}
        <h2>{t('المهارات','Skills')}</h2><p>{skills_text}</p><h2>{t('المؤهل العلمي واللغات','Education and languages')}</h2><p>{edu}</p><p class="level">{languages}</p>""")
    else:
        summary=t('أبدأ من احتياج الفريق أو الزائر. في «سمعية» نسّقت مع الشركاء وتابعت تنفيذ المبادرات، وفي المعارض عرّفت الزوّار بالمنتجات. وفي عملي التقني صمّمت أدوات تساعد الموظفين على تحديث البيانات والوصول إليها.',
        'At Samiyah, I worked with partners to coordinate training and community initiatives. At exhibitions, I introduced visitors to products. In my development work, I design tools that help staff find and update records.')
        grid=''.join(f'<div><h3>{label}</h3><p>{" · ".join(values)}</p></div>' for label,values in skills)
        toc='<div class="toc"><h3>'+t('دليل الصفحات','Contents')+'</h3>'
        for j,section in enumerate([t('خبراتي العملية','Work experience'),t('مواقع ولوحات تحكّم','Websites and dashboards'),t('تطبيقات وواجهات','Apps and interfaces')]):
            toc+=f'<div><span>{section}</span><bdi dir="ltr">AR &nbsp;0{2+j} &nbsp; / &nbsp; EN &nbsp;0{6+j}</bdi></div>'
        toc+='</div>'
        page('cover',title,hero+f'<p class="summary">{summary}</p><div class="profile">{grid}</div><p class="study">{edu}<br>{languages}</p>'+contact+toc)
        page('history',title,f'<h1>{t("خبراتي العملية","Work experience")}</h1>'+''.join(entry(i) for i in range(5)))
        for pair,label in [([1,2],t('مواقع ولوحات تحكّم','Websites and dashboards')),([0,3],t('تطبيقات وواجهات','Apps and interfaces'))]:
            body=f'<h1>{label}</h1>'
            for i in pair:
                p=source['englishProjects' if en else 'projects'][i]
                url=base+['pulsefit','quality-experts','law-office','leader-wise'][i]+t('','-en')+'.html'
                body+=f"""<div class="project"><img src="assets/{source['projects'][i]['id']}.webp" alt="{escape(p['alt'])}">
                <small>{p['caption']}</small><h2><bdi>{p['title']}</bdi></h2>
                <p class="description">{p['story']} {p['extra']}</p><a class="link" href="{url}">{t('عرض تفاصيل المشروع','View project details')}</a></div>"""
            page('work',t('مشاريع مختارة','Selected projects'),body)
    return ''.join(pages)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(java_script_enabled=True)
    info={}
    for lang,filename in [('ar','index.html'),('en','en.html')]:
        page.set_content((docs/filename).read_text().split('<body>')[1])
        jobs=page.locator('.jobs details').evaluate_all('els=>els.map(el=>[el.querySelector("summary span").firstChild.textContent,el.querySelector("small").textContent,el.querySelector("p").textContent])')
        skills=page.locator('.skillList>div').evaluate_all('els=>els.map(el=>[el.querySelector("h3").textContent,[...el.querySelectorAll("li")].map(x=>x.textContent)])')
        info[lang]=(jobs,skills)
    import base64, mimetypes
    def asset(file):
        mime=mimetypes.guess_type(file.name)[0]
        return 'data:'+mime+';base64,'+base64.b64encode(file.read_bytes()).decode()
    for kind in ['Admin-Marketing-CV','Technical-CV','Portfolio']:
        body=''.join(make(lang,kind,*info[lang]) for lang in ['ar','en'])
        for path in (docs/'assets').iterdir():
            key='assets/'+path.name
            if key in css:css=css.replace(key,asset(path))
            if key in body:body=body.replace(key,asset(path))
        page.set_content(f'<!doctype html><html><head><meta charset="utf-8"><title>Roqia Alhamoud | {kind.replace("-"," ")}</title><style>{css}</style></head><body>{body}</body></html>')
        page.evaluate('document.fonts.ready')
        gaps=page.locator('article').evaluate_all('els=>els.map(el=>Math.round(el.querySelector("footer").getBoundingClientRect().top-el.querySelector(".body").getBoundingClientRect().bottom))')
        print(kind,gaps)
        assert min(gaps)>=8, 'Content too close to footer'
        assert page.evaluate('[...document.images].every(i=>i.naturalWidth>0)')
        page.pdf(path=docs/f'Roqia-Alhamoud-{kind}.pdf',print_background=True,prefer_css_page_size=True,tagged=True)
    browser.close()
