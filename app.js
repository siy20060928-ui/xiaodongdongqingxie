(function portal() {
  "use strict";
  const {photos, records, projects, faqs} = window.QingxieContent;
  const main = document.querySelector("#main");
  const navigation = document.querySelector("#site-nav");
  const menuToggle = document.querySelector(".menu-toggle");
  const viewer = document.querySelector("#viewer");
  const categories = ["全部","校园服务","儿童陪伴","社区服务","社会实践"];
  const orderedRecords = [...records].sort((a,b) => dateKey(b).localeCompare(dateKey(a)));

  function dateKey(r) { return r.sortDate || r.to || r.from || (r.month ? r.month+"-01" : ""); }

  const featured = [
    {label:"红安 · 楼子石村",first:"红安夏夜，",second:"一村人，一台戏。",lead:"红歌、朗诵、小品轮番上场。在楼子石村的夏夜里，实践队员和乡亲们留下了这张合影。",ids:["evening"]},
    {label:"校园 · 志愿公益集市",first:"第七届",second:"志愿公益嘉年华",lead:"从记忆挑战到趣味拼图，志愿者把公益故事搬到了集市上。路过摊位的同学，也能加入一场游戏。",ids:["fair"]},
    {label:"马湖 · 儿童陪伴",first:"马湖节日",second:"特色活动",lead:"六一，陪孩子们玩游戏。冬至，一起看表演、包饺子。点开两张照片，看看我们在马湖度过的两个节日。",ids:["june","dumplings"]}
  ];
  let coverIndex = 0;
  const getRecord = id => records.find(r => r.id === id);
  const getProject = id => projects.find(p => p.id === id);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const link = (route,label,cls="text-link") => `<a class="${cls}" href="#/${route}">${label}</a>`;
  const img = (key,cls="",eager=false) => `<img class="${cls}" src="./assets/${key}.webp" alt="${esc(photos[key][0])}" loading="${eager?"eager":"lazy"}" decoding="async">`;
  const crumb = (items) => `<nav class="crumb" aria-label="面包屑">${link("","首页","")}<span>/</span>${items.map((item,i)=>i===items.length-1 ? `<span aria-current="page">${esc(item[0])}</span>` : `${link(item[1],esc(item[0]),"")}<span>/</span>`).join("")}</nav>`;
  const smallLabel = (text) => `<div class="eyebrow"><i aria-hidden="true"></i>${esc(text)}</div>`;
  const pageHead = (title,desc) => `<header class="page-head"><h1>${title}</h1>${desc?`<p>${desc}</p>`:""}</header>`;
  const titleRow = (title,action="") => `<div class="section-head"><h2>${title}</h2>${action}</div>`;
  function archiveImage(r,cls="thumb") {
    return r.cover ? '<div class="'+cls+'">'+img(r.cover)+'</div>' : "";
  }
  function recordCard(r) {
    const status = r.planned ? "待核实" : r.aggregate ? (r.archiveLabel||"学年汇总") : "";
    return `<article class="record-card ${r.cover?"":"text-card"}"><a href="#/event/${r.id}">${archiveImage(r)}<div class="record-meta"><span class="tag">${r.category}</span><span>${r.date}</span></div><h3>${r.title}</h3><p>${r.intro}</p>${status?'<span class="entry-status">'+status+'</span>':""}</a></article>`;
  }
  function projectCard(p,compact=false) {
    return `<a class="project-card" href="#/project/${p.id}">${compact===true?"":'<div class="project-thumb">'+img(p.pic)+'</div>'}<div class="project-info"><span class="small-type">${p.type}</span><h3>${p.name}</h3><p>${p.desc}</p><span class="project-rhythm">${p.rhythm}</span></div></a>`;
  }
  function setTitle(title) { document.title = title ? title+" · 萧栋栋青年志愿者协会" : "萧栋栋青年志愿者协会 · 志愿现场"; }

  let archiveCategory = "全部";
  let archiveQuery = "";
  let album = [];
  let albumIndex = 0;
  let albumTrigger = null;

  function drawCover() {
    const panel = document.querySelector("#cover");
    if (!panel) return;
    const f=featured[coverIndex], pair=f.ids.length===2;
    const pictures=f.ids.map((id,i)=>{
      const t=themes.find(t=>t.id===id);
      const photo=id==="evening"?'<img class="cover-img" src="./assets/hongan-night.jpg" alt="红安夏夜联欢晚会，实践队与乡亲们手持队旗合影">':img(t.pic,"cover-img",true);
      return `<a href="#/theme/${id}" aria-label="${esc(t.title)}">${photo}${pair?'<span>'+(i?'冬至 · 一起包饺子':'六一 · 一起做游戏')+'　→</span>':''}</a>`;
    }).join("");
    panel.innerHTML=`<div class="cover-copy">${smallLabel(f.label)}<h2>${f.first}<br><em>${f.second}</em></h2><p>${f.lead}</p>
      ${pair?'':`<div class="cover-actions">${link("theme/"+f.ids[0],"读活动手记 →","hero-button")}</div>`}
      <div class="slide-controls" aria-label="选择封面故事"><button class="cover-step" data-cover-step="-1" aria-label="上一张封面">上一张</button>${featured.map((story,i)=>`<button data-slide="${i}" class="${i===coverIndex?"current":""}" aria-pressed="${i===coverIndex}" aria-label="封面 ${i+1}，${story.first}${story.second}"><span></span></button>`).join("")}<button class="cover-step" data-cover-step="1" aria-label="下一张封面">下一张</button></div></div>
      <div class="story-pictures${pair?" season-pair":""}">${pictures}</div>`;
  }
  let shelf=0;
  function journalGroup(kind) {
    if(kind==="常规活动") return `<section class="journal-group"><h3>常规活动</h3><div class="photo-row">${projects.map(p=>`<a href="#/journal/${p.id}"><figure>${img(p.pic)}</figure><strong>${journals[p.id]}</strong></a>`).join("")}</div></section>`;
    return `<section class="journal-group"><div class="shelf-head"><h3>特色活动</h3><div><button data-turn="-1" aria-label="上一组特色活动">←</button><span id="shelf-count"></span><button data-turn="1" aria-label="下一组特色活动">→</button></div></div><div id="shelf" class="photo-row" aria-live="polite"></div></section>`;
  }
  function drawShelf(){
    const n=themes.length, start=shelf*3;
    document.querySelector("#shelf-count").textContent=(shelf+1)+" / "+Math.ceil(n/3);
    document.querySelector("#shelf").innerHTML=themes.slice(start,start+3).map(t=>`<a href="#/theme/${t.id}"><figure>${img(t.pic)}</figure><strong><b>${t.no}</b>${esc(t.title)}</strong></a>`).join("");
  }
  function yearStrip() {
    return `<section class="year-strip" aria-label="学年服务统计"><div class="year-intro">${smallLabel("2025–2026 学年")}<h2>学年服务回顾</h2><small>马湖、线上支教与图书馆合计</small></div><div class="big-stat"><strong>34</strong><span>场志愿服务</span></div><div class="big-stat"><strong>1,027</strong><span>参与人次</span></div>${link("about","查看学年记录","strip-link")}</section>`;
  }
  function home() {
    setTitle("");
    main.innerHTML = `<div class="wrap home"><h1 class="home-title">萧栋栋青年志愿者协会</h1>

      <section id="cover" class="cover" aria-label="封面故事" aria-roledescription="轮播" aria-live="polite"></section>
      <section class="home-section projects-home">${titleRow("三大常规活动",link("projects","查看常规活动"))}<div class="project-grid">${projects.map(p=>projectCard(p,true)).join("")}</div></section>
      <section class="home-section">${titleRow("影像手记",link("special","查看特色活动"))}${journalGroup("常规活动")}${journalGroup("特色活动")}</section>
      ${yearStrip()}
      <section class="join-strip"><div>${smallLabel("第一次参加")}<h2>找到适合你的志愿活动</h2><p>先了解活动安排和报名方式，再为第一次出发做准备。</p></div><div class="join-actions">${link("guide","阅读志愿者指南","button-dark")}</div></section></div>`;
    drawCover();drawShelf();
  }
  const themes = window.QingxieContent.themes;
  const journals = {mahu:"马湖",online:"线上支教",rongle:"融乐家长班"};
  function themeCard(t) {
    return `<a href="#/theme/${t.id}" class="theme-item"><div>${img(t.pic)}</div><h2><span>${t.no}</span>${esc(t.title)}</h2></a>`;
  }
  function themeDetail(t) {
    setTitle(t.title);
    album=[t.pic];
    main.innerHTML=`<article class="wrap inside theme-reading">${crumb([["特色活动","special"],[t.no]])}
      <h1>${esc(t.title)}</h1><p>${esc(t.text)}</p>
      <button type="button" data-photo="0" aria-label="放大照片">${img(t.pic,"",true)}</button></article>`;
  }
  function projectJournal(p) {
    const name=journals[p.id]+"影像手记";
    setTitle(name);
    album=Array.from(new Set([p.pic,...orderedRecords.filter(r=>r.project===p.id&&r.kind==="常规活动").flatMap(r=>r.photos)])).filter(k=>k!=="rongle-flag");
    main.innerHTML=`<div class="wrap inside project-journal">${crumb([["常规活动","projects"],[p.name,"project/"+p.id],["影像手记"]])}
      <h1>${name}</h1><div class="album-grid">${album.map((key,i)=>`<figure><button type="button" data-photo="${i}" aria-label="放大照片：${esc(photos[key][0])}">${img(key,"",i<3)}</button><figcaption>${esc(photos[key][0])}</figcaption></figure>`).join("")}</div>
      ${link("project/"+p.id,"返回"+p.name)}</div>`;
  }
  function archive() {
    setTitle("特色活动");
    main.innerHTML = `<div class="wrap inside">${crumb([["特色活动"]])}${pageHead("特色活动","按活动编号、名称或配文查找。")}
      <div class="archive-tools"><div class="filter-stack"><div class="filters" role="group" aria-label="服务类型">${categories.map(c=>`<button type="button" data-cat="${c}" aria-pressed="${c===archiveCategory}">${c}</button>`).join("")}</div></div>
      <label class="search"><span class="search-icon" aria-hidden="true"></span><input type="search" id="archive-search" aria-label="搜索活动名称或配文" placeholder="搜索编号、名称或配文" maxlength="80" value="${esc(archiveQuery)}"></label></div>
      <p class="results-count" id="count" role="status"></p><div id="archive-results" class="archive-groups"></div></div>`;
    drawArchiveResults();
  }
  function drawArchiveResults() {
    const term = archiveQuery.trim().toLocaleLowerCase();
    const list = themes.filter(t=>(archiveCategory==="全部" || archiveCategory===t.category) && (/^\d{1,2}$/.test(term) ? t.no===term.padStart(2,"0") : [t.title,t.category,t.text].join(" ").toLocaleLowerCase().includes(term)));
    document.querySelector("#count").textContent = `共 ${list.length} 项特色活动`;
    document.querySelector("#archive-results").innerHTML = list.length ? `<div class="theme-grid">${list.map(themeCard).join("")}</div>` : `<div class="empty"><h3>没有找到匹配的活动</h3><p>试试其他关键词，或查看全部特色活动。</p><button class="button-line" id="reset-search">查看全部</button></div>`;

    document.querySelectorAll("[data-cat]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.cat===archiveCategory)));
  }
  function openProjects() {
    setTitle("常规活动");
    main.innerHTML = `<div class="wrap inside">${crumb([["常规活动"]])}${pageHead("常规活动","了解招募时间与服务安排，翻看各项目的影像手记。")}<div class="project-grid project-index">${projects.map(projectCard).join("")}</div></div>`;
  }
  function projectDetail(p) {
    setTitle(p.name);

    main.innerHTML = `<div class="wrap inside">${crumb([["常规活动","projects"],[p.name]])}<section class="project-feature"><div>${smallLabel(p.type)}<h1>${p.name}</h1><p>${p.desc}</p><p class="project-rhythm">${p.rhythm}</p><span class="location"><i class="pin" aria-hidden="true"></i>${p.place}</span></div>${img(p.pic,"",true)}</section>
      <section class="two-notes"><div><h2>志愿者做什么</h2><p>${p.task}</p></div><div><h2>招募和服务日期</h2><p>${p.schedule}</p><p>${p.prepare}</p></div></section>
      <section class="journal-entry"><h2>${journals[p.id]}影像手记</h2>${link("journal/"+p.id,"查看影像手记 →","button-dark")}</section></div>`;
  }
  function eventDetail(r) {
    const p = r.project ? getProject(r.project) : null;
    setTitle(r.title);
    const story=r.sections.map(([t,b])=>`<section><h2>${t}</h2><p>${b}</p></section>`).join("");
    const cover=r.cover?`<aside class="event-cover"><button data-photo="0" aria-label="放大封面照片：${esc(photos[r.cover][0])}">${img(r.cover,"",true)}</button><p>${photos[r.cover][1]}</p></aside>`:"";
    const gallery=r.photos.length?`<section class="event-album">${titleRow("现场相册",`<span class="subtle">${r.photos.length} 张 · 点击看大图</span>`)}<div class="album-grid">${r.photos.map((k,i)=>`<figure><button data-photo="${i}" aria-label="放大：${esc(photos[k][0])}">${img(k)}</button><figcaption>${photos[k][0]}</figcaption></figure>`).join("")}</div></section>`:"";
    const regular = r.kind==="常规活动";
    const parent = regular ? ["常规活动","projects"] : ["特色活动","special"];
    main.innerHTML = `<article class="wrap inside event">${crumb([parent,[r.category]])}
      <header class="event-head">${smallLabel(r.kind+"　/　"+r.category)}<h1>${r.title}</h1><p>${r.intro}</p><div class="event-facts"><span>${r.date}</span>${r.location?'<span><i class="pin" aria-hidden="true"></i>'+r.location+'</span>':""}${p?link("project/"+p.id,p.name,""):""}${r.planned?'<span class="entry-status">举行情况待核实</span>':""}${r.aggregate?'<span class="entry-status">'+(r.archiveLabel||'学年汇总')+'</span>':""}</div>${r.timeNote?'<p>'+r.timeNote+'</p>':""}</header>
      ${story||cover?'<div class="event-layout'+(cover?'':' event-text-only')+'"><div class="event-body">'+story+'</div>'+cover+'</div>':""}
      ${r.id==="remember-xdd"?link("xiaodongdong","阅读萧栋栋的故事","text-link memory-entry"):""}${gallery}<div class="source-note"><strong>资料来源</strong><span>${r.source}</span></div>${link(parent[1],"返回"+parent[0])}</article>`;
    album = r.photos;
  }
  function guide() {
    setTitle("志愿者指南");
    main.innerHTML = `<div class="wrap inside">${crumb([["志愿者指南"]])}${pageHead("第一次做志愿者","从报名到服务结束，把第一次参加活动前最想知道的事情放在一起。")}
      <div class="guide-layout"><section class="faq-section"><h2>常见问题</h2>${faqs.map(([q,a],i)=>`<details ${i===0?"open":""}><summary>${q}<i aria-hidden="true"></i></summary><p>${a}</p></details>`).join("")}</section>
      <aside class="guide-note">${smallLabel("出发之前")}<h2>看清当次通知</h2><p>时间、集合点、名额和签到要求可能随场次调整。报名以协会发布的当期招募通知为准。</p>${link("projects","查看常规活动","button-light")}</aside></div>
      <div class="source-note"><strong>指南依据</strong><span>协会活动策划模板、融乐家长班工作手册、线上支教证明材料要求。</span></div></div>`;
  }
  function historyBlock() {

    return `<article class="home-section memory" id="origin">

      <header class="memory-hero">
        <div class="memory-intro">
          ${smallLabel("协会缘起")}
          <h2 class="person-name">萧栋栋</h2>
          <p class="lifespan"><time datetime="1977-06-22">1977.06.22</time><span>—</span><time datetime="1999-02-28">1999.02.28</time></p>
          <p>同学们追忆萧栋栋时，提到了一盏台灯、一件球衣和一顶蚊帐。那都是读书时，他送给大家的。</p>
          <p>这位湖北工学院 1998 届校友，后来在长江里为救人献出了生命。1999 年 9 月，母校以他的名字成立了青年志愿者协会。</p>
        </div>
        <figure>${img("xdd-bust","",true)}<figcaption>萧栋栋塑像</figcaption></figure>
      </header>
      <div class="memory-steps">
        <section>
          <div class="memory-date">1977 — 1998</div>
          <div><h2>从巴东到武汉</h2>
          <p>1977 年 6 月 22 日，萧栋栋出生在湖北巴东。1994 年，他来到武汉，进入湖北工学院工商管理系工业外贸班学习。当年的工商管理系，就是今天湖北工业大学经济与管理学院的前身。</p>
          <p>据家人和同学回忆，读大学时，萧栋栋的生活费并不宽裕，自己过得俭朴，却常常接济比他更困难的人。1998 年毕业后，他又到武汉汽车工业大学继续学习。</p></div>
        </section>
        <section>
          <time class="memory-date" datetime="1999-02-28">1999.02.28</time>
          <div><h2>汉阳门江边的那个傍晚</h2>
          <p>春节过后，萧栋栋从巴东回到武汉。傍晚，他在武昌汉阳门附近的长江边听见呼救声，一名女子落水了。他脱下大衣，来不及脱掉棉靴就跳进江里。他抓住了那名女子，奋力把她往岸边拉，自己却被江水卷走，不幸牺牲。</p>
          <p>萧栋栋牺牲后被追认为中共党员、革命烈士。1999 年 4 月 5 日，共青团中央、全国学联追授他“舍己救人优秀青年”称号。</p></div>
        </section>
        <section>
          <time class="memory-date" datetime="1999-09">1999.09</time>
          <div><h2>协会为什么以他为名</h2>
          <p>为了纪念这位舍己救人的校友，母校于同年 9 月成立了萧栋栋青年志愿者协会。从那时起，一届又一届志愿者带着印有学长名字的会旗，走进校园、社区和乡村。</p>
          <p>学校档案馆保存着一张 2004 年的照片。出发参加志愿活动前，青年志愿者们站在萧栋栋塑像前宣誓。二十多年后，在协会的活动相册里，依然能看到学弟学妹们在雕像前的合影。</p></div>
        </section>
      </div>
      <section class="memory-today">
        <figure>${img("xdd-remembrance")}<figcaption>志愿者在萧栋栋雕像前合影 · 协会迎新宣讲资料</figcaption></figure>
        <div>${smallLabel("今天的青协")}<h2>会旗上的名字</h2>
          <p>2026 年 4 月 2 日，协会志愿者和萧栋栋党支部一起来到巡司河畔，在雕像前默哀，追忆他的故事。</p>
          <p>平日里，志愿者们在马湖陪孩子读书，在线上课堂答疑，在融乐家长班协助开展活动。这些日常的陪伴，是我们纪念学长的方式。</p>
          <nav aria-label="继续阅读">${link("event/remember-xdd","查看缅怀活动档案")}${link("projects","走进三大常规活动")}</nav>
        </div>
      </section>
      <section class="memory-sources">
        <h2>资料出处</h2>
        <ul>
          <li><a href="https://www.hbut.edu.cn/info/1237/17315.htm" target="_blank" rel="noopener noreferrer">湖北工业大学《走进萧栋栋》</a></li>
          <li><a href="https://ems.hbut.edu.cn/info/1053/1193.htm" target="_blank" rel="noopener noreferrer">经济与管理学院《25年前舍己救人牺牲，以他命名的党支部获评全国样板支部》</a></li>
          <li><a href="https://news.cjn.cn/csqpd/wh_20004/202303/t4476964.htm" target="_blank" rel="noopener noreferrer">长江日报《市民纪念萧栋栋烈士，“我们心里要能装着他人”》</a></li>
          <li><a href="https://www.gqt.org.cn/search/zuzhi/documents/1999/zqlf/tlf21.htm" target="_blank" rel="noopener noreferrer">共青团中央、全国学联追授决定（中青联发〔1999〕第21号）</a></li>
          <li><a href="https://dag.hbut.edu.cn/info/1010/1835.htm" target="_blank" rel="noopener noreferrer">湖北工业大学档案馆《学雷锋，悟精神，付行动》</a></li>
        </ul>
        <p>两张照片均来自协会 2025 年迎新宣讲资料。纪念活动记录来自第二十六届活动部年度总结和协会工作时间清单。</p>
      </section>

    </article>`;
  }
  function about() {
    setTitle("关于青协");
    main.innerHTML = `<div class="wrap inside">${crumb([["关于青协"]])}<section class="about-intro"><div>${smallLabel("关于青协")}<h1>萧栋栋<br>青年志愿者协会</h1><p>湖北工业大学经济与管理学院萧栋栋青年志愿者协会成立于 1999 年 9 月，以舍己救人的校友萧栋栋命名。今天，志愿者在校园、社区和线上课堂接续这份服务。</p></div><figure>${img("rongle-flag","",true)}<figcaption>融乐家长班活动合影 · 会旗局部</figcaption></figure></section>
      ${historyBlock()}
      <section class="home-section">${titleRow("一次活动，三个部门的协作")}<div class="dept-grid"><div><h3>活动部</h3><p>联系服务单位，设计活动、招募志愿者，负责带队、现场协调和活动复盘。</p></div><div><h3>管理部</h3><p>做好物资、会议与后勤保障，核对服务时长，整理活动档案。</p></div><div><h3>网宣部</h3><p>制作海报、撰写和发布推文，用照片、视频与报道记录活动现场。</p></div></div></section>
      <section class="home-section about-stats">${titleRow("2025–2026 学年服务统计")}<table><thead><tr><th scope="col">项目</th><th scope="col">活动场次</th><th scope="col">参与人次</th></tr></thead><tbody><tr><th scope="row">马湖儿童陪伴</th><td>18</td><td>188</td></tr><tr><th scope="row">图书馆志愿服务</th><td>5</td><td>344</td></tr><tr><th scope="row">线上支教</th><td>11</td><td>495</td></tr></tbody><tfoot><tr><th scope="row">三项合计</th><td>34</td><td>1,027</td></tr></tfoot></table><p class="source-note">资料来源：协会介绍、活动部 2025–2026 年度工作总结。</p></section></div>`;
  }

  function drawViewer() {
    const key=album[albumIndex];
    const el=document.querySelector("#viewer-img");
    el.src=`./assets/${key}.webp`; el.alt=photos[key][0];
    document.querySelector("#viewer-caption").textContent=`${photos[key][0]} · ${photos[key][1]}`;
    document.querySelector("#viewer-index").textContent=`${albumIndex+1} / ${album.length}`;
    document.querySelector("#viewer-prev").disabled=album.length<=1;
    document.querySelector("#viewer-next").disabled=album.length<=1;
  }
  function stepPhoto(direction) { albumIndex=(albumIndex+direction+album.length)%album.length; drawViewer(); }
  function showPhoto(index,trigger) {
    if (!album[index]) return;
    albumIndex=index; albumTrigger=trigger; drawViewer(); viewer.showModal(); document.body.classList.add("modal-open");
    document.querySelector("#viewer-close").focus();
  }
  viewer.addEventListener("close",()=>{
    document.body.classList.remove("modal-open");
    if (albumTrigger?.isConnected) albumTrigger.focus({preventScroll:true});
    albumTrigger=null;
  });
  viewer.addEventListener("click",e=>{if(e.target===viewer || e.target.closest("#viewer-close")) viewer.close();else if(e.target.closest("#viewer-prev")) stepPhoto(-1);else if(e.target.closest("#viewer-next")) stepPhoto(1);});
  viewer.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();stepPhoto(e.key==="ArrowLeft"?-1:1);}});
  main.addEventListener("keydown", e => {
    if (!e.target.closest(".slide-controls") || !["ArrowLeft","ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    main.querySelector(`[data-cover-step="${e.key==="ArrowLeft"?-1:1}"]`).click();
  });
  main.addEventListener("input",e=>{if(e.target.id==="archive-search"){archiveQuery=e.target.value;drawArchiveResults();}});
  main.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if (!b) return;
    if ("turn" in b.dataset) {const pages=Math.ceil(themes.length/3);shelf=(shelf+Number(b.dataset.turn)+pages)%pages;drawShelf();return;}
    if ("slide" in b.dataset || "coverStep" in b.dataset) {
      const step = b.dataset.coverStep;
      coverIndex = step ? (coverIndex + Number(step) + featured.length) % featured.length : Number(b.dataset.slide);
      drawCover();
      const focusTarget = step ? `[data-cover-step="${step}"]` : `[data-slide="${coverIndex}"]`;
      main.querySelector(focusTarget).focus({preventScroll:true});
      return;
    }

    if ("cat" in b.dataset) {archiveCategory=b.dataset.cat;drawArchiveResults();return;}
    if ("photo" in b.dataset) {showPhoto(Number(b.dataset.photo),b);return;}

    switch(b.id) {
      case "reset-search": archiveCategory="全部";archiveQuery="";archive();document.querySelector("#archive-search").focus();break;

    }
  });
  function setMenu(open) {navigation.classList.toggle("opened",open);menuToggle.setAttribute("aria-expanded",String(open));menuToggle.setAttribute("aria-label",open?"关闭导航":"打开导航");}
  menuToggle.addEventListener("click",()=>setMenu(menuToggle.getAttribute("aria-expanded")!=="true"));
  navigation.addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape" && navigation.classList.contains("opened")){setMenu(false);menuToggle.focus();}});
  document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();main.focus();main.scrollIntoView();});
  document.querySelector("#to-top").addEventListener("click",()=>{window.scrollTo(0,0);document.querySelector(".brand").focus({preventScroll:true});});
  function route(first=false) {
    setMenu(false);
    if(viewer.open) viewer.close();
    album=[];
    const [tab="home", slug=""]=location.hash.replace(/^#\/?/,"").split("/").filter(Boolean);
    let active=tab, valid=true;
    switch(tab) {
      case "home": home();break;
      case "archive":case "special":active="archive";archive();break;
      case "theme": {active="archive";const t=themes.find(t=>t.id===slug);if(t)themeDetail(t);else valid=false;break;}
      case "journal":active="projects";if(getProject(slug))projectJournal(getProject(slug));else valid=false;break;
      case "projects":openProjects();break;
      case "project":active="projects";if(getProject(slug))projectDetail(getProject(slug));else valid=false;break;
      case "event":active=getRecord(slug)?.kind==="常规活动"?"projects":"archive";if(getRecord(slug))eventDetail(getRecord(slug));else valid=false;break;
      case "calendar":active="projects";openProjects();break;
      case "guide":guide();break;
      case "xiaodongdong":active="about";about();break;
      case "about":about();break;
      default:valid=false;
    }
    if (!valid) {setTitle("页面未找到");main.innerHTML=`<div class="wrap inside">${pageHead("没有找到这一页","可以从特色活动继续浏览。")}${link("special","查看特色活动","button-dark")}</div>`;}
    navigation.querySelectorAll("[data-nav]").forEach(a=>{if(a.dataset.nav===active&&valid)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
    if(!first){window.scrollTo(0,0);main.focus({preventScroll:true});}
    if(tab==="xiaodongdong") document.querySelector("#origin").scrollIntoView();
  }
  window.addEventListener("hashchange",()=>route());
  route(true);
})();
