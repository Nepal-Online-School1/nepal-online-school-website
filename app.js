(function(){
  var C = window.NOS_COURSES || []; // [group, subject, title, videos, url]
  var PREVIEW = 6, q = "", lang = "en", expanded = {};

  var ORDER = ["Class 1-5","Class 6-8","Class 9","Class 10 (SEE)","Class 11 (NEB)","Class 12 (NEB)","University & College","Entrance & Bridge Course","Loksewa / Banking / IQ / GK","Computer, IT & Networking","Languages","CTEVT & Engineering Diploma","Yoga / Life Skills","Other"];
  var ICONS = {"Class 1-5":"1–5","Class 6-8":"6–8","Class 9":"9","Class 10 (SEE)":"10","Class 11 (NEB)":"11","Class 12 (NEB)":"12","University & College":"UNI","Entrance & Bridge Course":"EXAM","Loksewa / Banking / IQ / GK":"JOB","Computer, IT & Networking":"IT","Languages":"ABC","CTEVT & Engineering Diploma":"DIP","Yoga / Life Skills":"LIFE","Other":"ALL"};
  var DESC = {
    "Class 1-5":["Foundations in Nepali, English, math, science and social studies for the early grades.","प्रारम्भिक कक्षाका लागि नेपाली, अंग्रेजी, गणित, विज्ञान र सामाजिक अध्ययनको आधार।"],
    "Class 6-8":["Core subjects for the middle grades: build strong basics before the SEE years.","आधारभूत तहका मुख्य विषय: SEE अघि बलियो जग बनाउनुहोस्।"],
    "Class 9":["Class 9 lessons in every subject, step by step.","कक्षा ९ का सबै विषयका पाठ, चरणबद्ध रूपमा।"],
    "Class 10 (SEE)":["SEE preparation: concept revision, worked examples and practice.","SEE तयारी: अवधारणा दोहोर्याइ, उदाहरण र अभ्यास।"],
    "Class 11 (NEB)":["NEB Class 11 lessons: science, management, humanities and more.","NEB कक्षा ११ का पाठ: विज्ञान, व्यवस्थापन, मानविकी र अन्य।"],
    "Class 12 (NEB)":["NEB Class 12 lessons and exam preparation.","NEB कक्षा १२ का पाठ र परीक्षा तयारी।"],
    "University & College":["Bachelor and master level support for Nepali university programs.","नेपाली विश्वविद्यालयका स्नातक र स्नातकोत्तर तहका लागि सहयोग।"],
    "Entrance & Bridge Course":["Entrance exam and bridge-course preparation for college admission.","कलेज भर्नाका लागि प्रवेश परीक्षा र ब्रिज कोर्स तयारी।"],
    "Loksewa / Banking / IQ / GK":["Public service, banking, IQ and general knowledge exam preparation.","लोकसेवा, बैंकिङ, IQ र सामान्य ज्ञानको परीक्षा तयारी।"],
    "Computer, IT & Networking":["Computer basics, programming, networking and IT skills.","कम्प्युटर आधारभूत, प्रोग्रामिङ, नेटवर्किङ र आईटी सीप।"],
    "Languages":["Learn languages for study, work and life.","अध्ययन, काम र जीवनका लागि भाषा सिक्नुहोस्।"],
    "CTEVT & Engineering Diploma":["Technical and diploma-level lessons for CTEVT and engineering students.","CTEVT र इन्जिनियरिङ डिप्लोमा विद्यार्थीका लागि प्राविधिक पाठ।"],
    "Yoga / Life Skills":["Yoga, meditation, mindfulness and practical life skills.","योग, ध्यान, माइन्डफुलनेस र व्यावहारिक जीवन सीप।"],
    "Other":["More free lessons from across the channel.","च्यानलका थप निःशुल्क पाठहरू।"]
  };

  // stable sort: by class order, then original order
  C = C.map(function(r,i){return {r:r,i:i};}).sort(function(a,b){
    var x=ORDER.indexOf(a.r[0]), y=ORDER.indexOf(b.r[0]);
    return (x<0?99:x)-(y<0?99:y) || a.i-b.i;
  }).map(function(o){return o.r;});

  var counts = {}, videos = {};
  C.forEach(function(r){counts[r[0]]=(counts[r[0]]||0)+1; videos[r[0]]=(videos[r[0]]||0)+(+r[3]||0);});
  var GROUPS = ORDER.filter(function(g){return counts[g];});
  var totalVideos = C.reduce(function(a,r){return a+(+r[3]||0);},0);
  function slug(g){return "g-"+ORDER.indexOf(g);}
  function esc(s){return String(s).replace(/[&<>"']/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m];});}
  function t(en,ne){return lang==="ne"?ne:en;}

  // top level cards jump to each class section
  var lv = document.getElementById("levels");
  lv.innerHTML = GROUPS.map(function(g){
    return '<a class="level" href="#'+slug(g)+'"><i>'+esc(ICONS[g]||"•")+'</i><b>'+esc(g)+'</b><span>'+counts[g]+' <span class="t-courses">courses</span></span></a>';
  }).join("");

  // jump chips
  var chips = document.getElementById("chips");
  chips.innerHTML = GROUPS.map(function(g){
    return '<a class="chip" href="#'+slug(g)+'">'+esc(g)+' <span style="opacity:.65">'+counts[g]+'</span></a>';
  }).join("");

  function match(r){ return !q || (r[0]+" "+r[1]+" "+r[2]).toLowerCase().indexOf(q)>-1; }

  var wrap=document.getElementById("groups"), meta=document.getElementById("libmeta");
  // subject helpers: short label, icon and accent colour per subject
  var SUBJ = {
    "Mathematics":["Mathematics","➗","#1b6ac9"],"Compulsory Mathematics":["Compulsory Math","➗","#1b6ac9"],"Optional Mathematics":["Optional Math","📐","#2f80ed"],
    "Science":["Science","🔬","#138a8a"],"Physics":["Physics","⚛️","#6a4fd6"],"Chemistry":["Chemistry","🧪","#c2410c"],"Biology / Botany / Zoology":["Biology","🌱","#2f9e44"],
    "English":["English","🔤","#d92323"],"Nepali":["Nepali","क","#b4231f"],"Sanskrit":["Sanskrit","ॐ","#9a6b00"],
    "Computer Science / ICT":["Computer / ICT","💻","#0b2e59"],"Social Studies / EPH":["Social Studies","🌏","#0e7490"],"Moral Education":["Moral Education","🤝","#7c3aed"],
    "Health & Physical Education":["Health & PE","🏃","#16a34a"],"Creative Arts / Drawing":["Arts","🎨","#db2777"],
    "Accountancy":["Accountancy","🧾","#0f766e"],"Business Studies / Marketing / Management":["Business & Mgmt","💼","#334155"],"Business Statistics":["Statistics","📊","#1d4ed8"],
    "Finance":["Finance","💰","#a16207"],"Economics":["Economics","📈","#4d7c0f"],"Human Resource Management":["HR Management","👥","#be185d"],
    "Other / General":["General","📚","#64748b"]
  };
  function sj(s){return SUBJ[s]||[s,"📚","#64748b"];}
  var sel = {}; // selected subject tab per class group

  function card(r){
    var s=sj(r[1]);
    return '<a class="course" style="border-top-color:'+s[2]+'" href="'+esc(r[4])+'" target="_blank" rel="noopener"><small style="color:'+s[2]+'"><span aria-hidden="true">'+s[1]+'</span> '+esc(s[0])+'</small><h3>'+esc((r[2]||"").trim()||(s[0]+" playlist"))+'</h3><div class="foot"><span>'+r[3]+' videos</span><b>'+t("Watch ↗","हेर्नुहोस् ↗")+'</b></div></a>';
  }
  function render(){
    var html="", total=0, idx=0;
    GROUPS.forEach(function(g){
      var all=C.filter(function(r){return r[0]===g && match(r);});
      if(!all.length) return;
      total+=all.length;
      // subject tabs for this class
      var sc={}; all.forEach(function(r){sc[r[1]]=(sc[r[1]]||0)+1;});
      var subs=Object.keys(sc).sort(function(a,b){
        if(a==="Other / General") return 1; if(b==="Other / General") return -1; return sc[b]-sc[a];
      });
      if(sel[g] && !sc[sel[g]]) sel[g]=null;
      var cur=sel[g]||null;
      var list = cur ? all.filter(function(r){return r[1]===cur;}) : all;
      var open = !!q || !!cur || expanded[g];
      var slice = open ? list : list.slice(0,PREVIEW);
      var d = DESC[g]||["",""];
      var tabs = subs.length>1 ? '<div class="subj" role="tablist" aria-label="Subjects in '+esc(g)+'">'
        + '<button type="button" role="tab" aria-selected="'+(!cur)+'" class="stab'+(!cur?' on':'')+'" data-g="'+esc(g)+'" data-s="">'+t("All subjects","सबै विषय")+' <em>'+all.length+'</em></button>'
        + subs.map(function(s){var x=sj(s);return '<button type="button" role="tab" aria-selected="'+(cur===s)+'" class="stab'+(cur===s?' on':'')+'" data-g="'+esc(g)+'" data-s="'+esc(s)+'"><span aria-hidden="true">'+x[1]+'</span> '+esc(x[0])+' <em>'+sc[s]+'</em></button>';}).join("")
        + '</div>' : '';
      html += '<section class="sec grp '+(idx%2?'':'alt')+'" id="'+slug(g)+'"><div class="wrap">'
        + '<div class="grp-head"><div class="grp-badge">'+esc(ICONS[g]||"•")+'</div><div class="grp-title"><h2>'+esc(g)+'</h2><p>'+esc(t(d[0],d[1]))+'</p></div>'
        + '<div class="grp-stats"><b>'+all.length+'</b> '+t("courses","कोर्स")+' · <b>'+all.reduce(function(a,r){return a+(+r[3]||0);},0).toLocaleString("en-US")+'</b> '+t("videos","भिडियो")+'</div></div>'
        + tabs
        + '<div class="courses">'+slice.map(card).join("")+'</div>'
        + (!q && !cur && list.length>PREVIEW ? '<div class="more"><button class="btn btn-navy" type="button" data-toggle="'+esc(g)+'">'+(open?t("Show fewer","कम देखाउनुहोस्"):t("Show all "+list.length+" courses","सबै "+list.length+" कोर्स हेर्नुहोस्"))+'</button></div>' : '')
        + '</div></section>';
      idx++;
    });
    wrap.innerHTML = html || '<section class="sec"><div class="wrap"><div class="empty">'+t("No course found. Try a different search.","कुनै कोर्स भेटिएन। अर्को शब्दले खोज्नुहोस्।")+'</div></div></section>';
    meta.textContent = q ? t(total+" courses match your search", total+" कोर्स भेटिए") : t(C.length+" courses in "+GROUPS.length+" class groups", GROUPS.length+" समूहमा "+C.length+" कोर्स");
  }
  wrap.addEventListener("click",function(e){
    var tb=e.target.closest(".stab");
    if(tb){
      var gg=tb.getAttribute("data-g"); sel[gg]=tb.getAttribute("data-s")||null; render();
      var bt=wrap.querySelector('.stab.on[data-g="'+gg.replace(/"/g,'\\"')+'"]'); if(bt) bt.focus({preventScroll:true});
      return;
    }
    var b=e.target.closest("[data-toggle]"); if(!b) return;
    var g=b.getAttribute("data-toggle"); expanded[g]=!expanded[g]; render();
    var el=document.getElementById(slug(g)); if(el) el.scrollIntoView({block:"start"});
  });

  // search
  var inp=document.getElementById("libq");
  function setQuery(v){
    q=v.toLowerCase().trim(); render();
    if(q) document.getElementById("library").scrollIntoView({behavior:"smooth"});
  }
  inp.addEventListener("input",function(){ q=inp.value.toLowerCase().trim(); render(); });
  document.getElementById("heroSearch").addEventListener("submit",function(e){
    e.preventDefault(); var v=document.getElementById("heroq").value; inp.value=v; setQuery(v);
    if(!v.trim()) document.getElementById("library").scrollIntoView({behavior:"smooth"});
  });
  document.querySelectorAll("[data-q]").forEach(function(b){
    b.addEventListener("click",function(){ var v=b.getAttribute("data-q"); inp.value=v; setQuery(v); });
  });
  render();

  document.getElementById("statVideos").textContent=totalVideos.toLocaleString("en-US");
  document.getElementById("statCourses").textContent=C.length;

  // mobile menu
  var burger=document.getElementById("burger"), menu=document.getElementById("menu");
  burger.addEventListener("click",function(){var o=menu.classList.toggle("open");burger.setAttribute("aria-expanded",o);});
  menu.addEventListener("click",function(e){if(e.target.tagName==="A")menu.classList.remove("open");});

  // language toggle: elements with data-ne hold the Nepali text
  var langBtn=document.getElementById("langBtn");
  function applyLang(l){
    lang=l; document.documentElement.lang = l==="ne"?"ne":"en";
    document.querySelectorAll("[data-ne]").forEach(function(el){
      if(!el.hasAttribute("data-en")) el.setAttribute("data-en",el.innerHTML);
      el.innerHTML = l==="ne" ? el.getAttribute("data-ne") : el.getAttribute("data-en");
    });
    document.querySelectorAll("[data-ne-ph]").forEach(function(el){
      if(!el.hasAttribute("data-en-ph")) el.setAttribute("data-en-ph",el.placeholder);
      el.placeholder = l==="ne" ? el.getAttribute("data-ne-ph") : el.getAttribute("data-en-ph");
    });
    document.querySelectorAll(".t-courses").forEach(function(el){el.textContent = l==="ne"?"कोर्स":"courses";});
    langBtn.textContent = l==="ne" ? "English" : "नेपाली";
    render();
    try{localStorage.setItem("nos-lang",l);}catch(e){}
  }
  langBtn.addEventListener("click",function(){applyLang(lang==="en"?"ne":"en");});
  try{ if(localStorage.getItem("nos-lang")==="ne") applyLang("ne"); }catch(e){}

  document.getElementById("year").textContent=new Date().getFullYear();
})();
