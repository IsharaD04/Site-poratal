
/* ===== CONFIG ===== */
const CFG={
 url:'https://xtuzvmgmgmxnxmbwklio.supabase.co',
 key:'sb_publishable_iWKfa5n_t27lmx_iME0tWg_XTbVeeMZ'
};
let sb=null,cfgErr='';
try{
 if(!/^https:\/\/.+/.test(CFG.url)||/PASTE/.test(CFG.url+CFG.key))throw new Error('Supabase URL / key not set.');
 if(typeof supabase==='undefined')throw new Error('Supabase library could not load.');
 sb=supabase.createClient(CFG.url,CFG.key);
}catch(err){cfgErr=err.message}

const MAX=20*1024*1024;
const MAGIC={
 pdf:['25504446'],png:['89504e47'],jpg:['ffd8ff'],jpeg:['ffd8ff'],
 doc:['d0cf11e0'],ppt:['d0cf11e0'],xls:['d0cf11e0'],
 docx:['504b0304'],pptx:['504b0304'],xlsx:['504b0304'],zip:['504b0304']
};

const DEF={
 site_name:{en:'HND Mechanical Engineering'},site_suffix:{en:''},
 site_tagline:{en:'Colombo 15'},logo_image:{en:''},
 nav_home:{en:'Home',si:'මුල් පිටුව'},nav_about:{en:'About',si:'අප ගැන'},
 nav_notes:{en:'Study Notes',si:'අධ්‍යයන සටහන්'},
 nav_notices:{en:'Notices',si:'දැන්වීම්'},nav_contact:{en:'Contact',si:'අප අමතන්න'},
 nav_admin:{en:'Admin',si:'පරිපාලක'},
 hero_title:{en:'Engineering notes for every HNDE student',si:'සෑම HNDE ශිෂ්‍යයෙකුටම ඉංජිනේරු සටහන්'},
 hero_sub:{en:'Free Mechanical Engineering study notes, organised by academic year and subject.',si:'වසර සහ විෂය අනුව සංවිධානය කළ යාන්ත්‍රික ඉංජිනේරු අධ්‍යයන සටහන්.'},
 btn_browse:{en:'Browse notes',si:'සටහන් බලන්න'},
 course_title:{en:'Mechanical Engineering'},
 course_desc:{en:'The HND in Engineering (Mechanical) covers thermodynamics, fluid mechanics, machine design, manufacturing technology, engineering mathematics and workshop practice across four academic years.'},
 course_image:{en:''},course_image_position:{en:'center'},course_layout:{en:'left'},
 pick_year:{en:'Choose your academic year',si:'ඔබේ අධ්‍යයන වසර තෝරන්න'},
 latest:{en:'Latest notices',si:'නවතම දැන්වීම්'},
 y1:{en:'1st Year',si:'1 වසර'},y2:{en:'2nd Year',si:'2 වසර'},
 y3:{en:'3rd Year',si:'3 වසර'},y4:{en:'4th Year',si:'4 වසර'},
 about_title:{en:'About',si:'අප ගැන'},
 about_text:{en:'HNDE.lk is a student-run portal that shares lecture notes, past papers and announcements for the Higher National Diploma in Engineering (Mechanical).'},
 about_image:{en:''},
 about_vision_title:{en:'Our Vision',si:'අපගේ දැක්ම'},
 about_vision:{en:'To become a leading center for technical education and excellence in Mechanical Engineering.'},
 about_mission_title:{en:'Our Mission',si:'අපගේ මෙහෙවර'},
 about_mission:{en:'To provide quality education and practical training for future engineering professionals.'},
 contact_title:{en:'Contact',si:'අප අමතන්න'},
 contact_email:{en:'isharadilshanb35@gmail.com'},
 footer_text:{en:'Higher National Diploma in Engineering · Mechanical Engineering'}
};

const LONG=['hero_sub','course_desc','about_text','about_vision','about_mission','footer_text'];
const HIDDEN=['about_image','logo_image','site_name','site_suffix','site_tagline','course_image','course_image_position','course_layout'];
const U={
 en:{search:'Search…',dl:'Download',pv:'Preview',none:'Nothing here yet.',root:'All years'},
 si:{search:'සොයන්න…',dl:'බාගන්න',pv:'පෙරදසුන',none:'තවම කිසිවක් නැත.',root:'සියලු වසර'}
};
const USER_FMT=/^COL\/ME\/\d{4}\/[A-Z]\/\d{3}$/;
const USER_EX='COL/ME/2025/F/001';
const uidEmail=n=>n.trim().toLowerCase().replace(/\//g,'.')+'@users.hnde.lk';
const SIZES={s:'Small (1/3 width)',m:'Medium (1/2 width)',l:'Large (full width)'};
const PAGES={home:'Home page',about:'About page',notes:'Study Notes page',both:'Home + About'};
const STYLES={card:'Card (top border)',panel:'Panel (side border)'};

let ISADMIN=false,SESSION=null,stats=null,authMode='login',loginMsg='',lang=localStorage.getItem('lang')||'en',tab='files',editId=null,editBlk=null,adm={year:1,fid:null};
const S={settings:{},folders:[],notes:[],notices:[],blocks:[]};
const $=s=>document.querySelector(s),app=$('#app');
const tx=k=>S.settings[k]?.[lang]||S.settings[k]?.en||DEF[k]?.[lang]||DEF[k]?.en||'';
const u=k=>U[lang][k]||U.en[k];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=d=>new Date(d).toLocaleDateString('en-GB');
const ext=p=>(p||'').split('.').pop().toLowerCase();
const pub=p=>sb.storage.from('notes').getPublicUrl(p).data.publicUrl;
const pathOf=url=>{const m=(url||'').split('/notes/');return m[1]?decodeURIComponent(m[1].split('?')[0]):''};
const get=async(tb,col,asc)=>{
 const{data,error}=await sb.from(tb).select('*').order(col,{ascending:!!asc});
 if(error)console.error(tb,error);
 return data||[];
};

async function load(){
 const[a,b,c,d,e]=await Promise.all([
  get('settings','key',1),get('folders','name',1),
  get('notes','created_at',0),get('notices','created_at',0),
  get('blocks','sort_order',1)
 ]);
 S.settings=Object.fromEntries(a.map(r=>[r.key,r]));
 S.folders=b;S.notes=c;S.notices=d;S.blocks=e;
}
async function checkAdmin(){
 ISADMIN=false;if(!SESSION)return;
 const{data}=await sb.from('admins').select('user_id').maybeSingle();
 ISADMIN=!!data;
}
async function loadStats(){
 const{data,error}=await sb.rpc('visit_stats');
 if(error)console.error('visit_stats',error);
 stats=data||null;
}
async function recordVisit(){
 if(!SESSION||sessionStorage.getItem('visited'))return;
 sessionStorage.setItem('visited','1');
 const{error}=await sb.from('visits').insert({user_id:SESSION.user.id});
 if(error)console.error('visit',error);
}
const folder=id=>S.folders.find(f=>f.id==id);
const kids=id=>S.folders.filter(f=>(f.parent_id||null)===id);
const subtree=id=>[id,...kids(id).flatMap(k=>subtree(k.id))];
const crumbPath=id=>{
 const p=[];while(id){const f=folder(id);if(!f)break;p.unshift(f);id=f.parent_id}
 return p;
};
const fullName=id=>crumbPath(id).map(f=>f.name).join(' / ');
const yl=y=>tx('y'+y);
async function magicOk(f,x){
 const h=[...new Uint8Array(await f.slice(0,4).arrayBuffer())].map(n=>n.toString(16).padStart(2,'0')).join('');
 return(MAGIC[x]||[]).some(m=>h.startsWith(m));
}
async function imgErr(file,maxMB){
 const x=ext(file.name);
 if(!['jpg','jpeg','png'].includes(x))return'Choose a JPG or PNG image.';
 if(file.size>maxMB*1024*1024)return`Image must be smaller than ${maxMB} MB.`;
 if(!await magicOk(file,x))return'Image content does not match its file extension.';
 return'';
}

/* ===== CHROME ===== */
function chrome(){
 const name=tx('site_name')+tx('site_suffix');
 const r=S.settings.site_tagline;
 const tag=r?((lang==='si'&&r.si)?r.si:r.en):DEF.site_tagline.en;
 const logo=S.settings.logo_image?.en;
 $('#nav').innerHTML=`<a class="logo" href="#/">${logo?`<img class="logo-img" src="${esc(logo)}" alt="Logo">`:''}<span class="logo-txt"><span class="l1">${esc(name)}</span>${tag?`<span class="l2">${esc(tag)}</span>`:''}</span></a>`+
 (SESSION?[['','nav_home'],['about','nav_about'],['notes','nav_notes'],['notices','nav_notices'],['contact','nav_contact'],['admin','nav_admin']].filter(x=>x[0]!=='admin'||ISADMIN):[])
 .map(([h,k])=>`<a class="l" href="#/${h}">${esc(tx(k))}</a>`).join('')+
 `<button class="alt" id="lg" aria-label="Language">සිං / EN</button>`+
 (SESSION?`<button class="alt" id="lo">Log out</button>`:'');
 $('#foot').innerHTML=`
 <p><b>${esc(name)}</b> – ${esc(tx('footer_text'))}</p>
 <p>© ${new Date().getFullYear()} ${esc(name)}${tag?' · '+esc(tag):''} · Sri Lanka</p>
 ${stats?`<p>👁 Visits: <b>${stats.total}</b> · Visitors: <b>${stats.unique}</b> · Members: <b>${stats.users}</b></p>`:''}
 <p>Developed by <b>Ishara Dilshan</b></p>`;
 document.title=name;document.documentElement.lang=lang;
}

/* ===== CONTENT BOXES ===== */
const blockCard=b=>{
 const t=(lang==='si'&&b.title_si)?b.title_si:b.title;
 const d=(lang==='si'&&b.body_si)?b.body_si:b.body;
 const pos=['center','top','bottom','left','right'].includes(b.image_position)?b.image_position:'center';
 return`<article class="blk${b.style==='panel'?' pnl':''} blk-${esc(b.size||'m')}">
 ${b.image_url?`<img src="${esc(b.image_url)}" alt="${esc(t||'')}" loading="lazy" style="object-position:${pos}">`:''}
 <div class="blk-in">
 ${t||b.icon?`<h3>${b.icon?esc(b.icon)+' ':''}${esc(t)}</h3>`:''}
 ${d?`<p>${esc(d)}</p>`:''}
 ${b.file_path?`<a class="btn alt block-file" href="${esc(pub(b.file_path))}" target="_blank" rel="noopener" download="${esc(b.file_name||'study-file')}">📄 ${esc(b.file_name||'Download file')}</a>`:''}
 </div></article>`;
};
const blocksOn=page=>{
 const a=S.blocks.filter(b=>
  (b.page===page||(b.page==='both'&&(page==='home'||page==='about'))) &&
  b.is_published!==false
 ).sort((x,y)=>(x.sort_order||0)-(y.sort_order||0));
 if(!a.length)return'';
 const groups=[...new Set(a.map(b=>(b.group_name||'').trim()))];
 return groups.map(group=>{
  const items=a.filter(b=>(b.group_name||'').trim()===group);
  return`<div class="block-group">${group?`<h2>${esc(group)}</h2>`:''}<div class="blocks">${items.map(blockCard).join('')}</div></div>`;
 }).join('');
};

/* ===== PUBLIC PAGES ===== */
const gear=`<svg class="gear" viewBox="0 0 200 200" fill="none" stroke="#22d3ee" aria-hidden="true"><circle cx="100" cy="100" r="78" stroke-width="22" stroke-dasharray="15.3 15.3"/><circle cx="100" cy="100" r="66" stroke-width="3"/><circle cx="100" cy="100" r="30" stroke-width="3"/><circle cx="100" cy="100" r="8" stroke-width="3"/></svg>`;
const years=()=>`<div class="grid">${[1,2,3,4].map(y=>`<a class="yr" href="#/notes/${y}"><h3>${esc(yl(y))}</h3><span>${esc(tx('course_title'))}</span></a>`).join('')}</div>`;
const noticeList=a=>a.length?`<div class="list">${a.map(n=>`<div class="card"><h4 style="margin:0">${esc(n.title)}</h4><p class="mut" style="margin:4px 0">${fmt(n.created_at)}</p><p style="margin:0">${esc(n.body)}</p></div>`).join('')}</div>`:`<p class="mut">${u('none')}</p>`;

const home=()=>{
 const bx=blocksOn('home');
 const pos=S.settings.course_image_position?.en||'center';
 const layout=S.settings.course_layout?.en||'left';
 return`<section class="hero"><div class="wrap"><div><h1>${esc(tx('hero_title'))}</h1><p>${esc(tx('hero_sub'))}</p><a class="btn" href="#/notes">${esc(tx('btn_browse'))}</a></div>${gear}</div></section>
 <section class="wrap"><div class="course-intro ${layout==='right'?'image-right':''}">
 <div class="course-copy"><h2>${esc(tx('course_title'))}</h2><p>${esc(tx('course_desc'))}</p></div>
 ${tx('course_image')?`<div class="course-photo"><img src="${esc(tx('course_image'))}" alt="${esc(tx('course_title'))}" style="object-position:${esc(pos)}"></div>`:''}
 </div></section>
 ${bx?`<section class="alt-bg"><div class="wrap">${bx}</div></section>`:''}
 <section class="${bx?'wrap':'alt-bg'}">${bx?'':'<div class="wrap">'}<h2>${esc(tx('pick_year'))}</h2>${years()}${bx?'':'</div>'}</section>
 <section class="${bx?'alt-bg':'wrap'}">${bx?'<div class="wrap">':''}<h2>${esc(tx('latest'))}</h2>${noticeList(S.notices.slice(0,3))}<p><a href="#/notices">${esc(tx('nav_notices'))}</a></p>${bx?'</div>':''}</section>
 <section class="${bx?'wrap':'alt-bg'}">${bx?'':'<div class="wrap">'}<h2>${esc(tx('contact_title'))}</h2><p>${esc(tx('contact_email'))} · Sri Lanka</p>${bx?'':'</div>'}</section>`;
};

const about=()=>{
 const bx=blocksOn('about');
 return`<section class="wrap"><h2>${esc(tx('about_title'))}</h2>
 <div class="about-layout"><div><h3>Welcome to the Department of Mechanical Engineering</h3>
 <p>${esc(tx('about_text'))}</p>
 <p>We focus on theoretical knowledge and practical experience, helping students develop strong technical skills and professional confidence.</p>
 ${bx?`<div style="margin-top:20px">${bx}</div>`:''}</div>
 <div class="about-photo"><img src="${esc(tx('about_image')||'images/about-image.png')}" alt="Mechanical Engineering students practical training"></div></div></section>`;
};
const noticesPage=()=>`<section class="wrap"><h2>${esc(tx('nav_notices'))}</h2>${noticeList(S.notices)}</section>`;
const contact=()=>`<section class="wrap"><h2>${esc(tx('contact_title'))}</h2><form id="cf" style="max-width:520px"><label>Name<input name="name" required maxlength="100"></label><label>Email<input name="email" type="email" required maxlength="150"></label><label>Message<textarea name="message" rows="5" required maxlength="2000"></textarea></label><button>Send message</button> <span id="st"></span></form></section>`;

function notesPage(y,fid){
 if(!y)return`<section class="wrap"><h2>${esc(tx('nav_notes'))}</h2>${blocksOn('notes')}<h3 class="sec">${esc(tx('pick_year'))}</h3>${years()}</section>`;
 y=+y;fid=fid?+fid:null;
 const fo=S.folders.filter(f=>f.year===y&&(f.parent_id||null)===fid);
 const no=S.notes.filter(n=>n.year===y&&(n.folder_id||null)===fid);
 const crumb=`<p class="crumb"><a href="#/notes">${esc(tx('nav_notes'))}</a> › <a href="#/notes/${y}">${esc(yl(y))}</a>${crumbPath(fid).map(f=>` › <a href="#/notes/${y}/${f.id}">${esc(f.name)}</a>`).join('')}</p>`;
 return`<section class="wrap"><h2>${esc(fid&&folder(fid)?folder(fid).name:yl(y))}</h2>${crumb}
 <input id="q" placeholder="${u('search')}" aria-label="Search">
 ${fo.length?`<div class="grid">${fo.map(f=>`<a class="yr fold" data-s="${esc(f.name.toLowerCase())}" href="#/notes/${y}/${f.id}"><h3>📁 ${esc(f.name)}</h3><span>${S.notes.filter(n=>subtree(f.id).includes(n.folder_id)).length} files</span></a>`).join('')}</div>`:''}
 <div class="list" style="margin-top:16px">${no.map(n=>`<div class="card note" data-s="${esc((n.title+' '+(n.description||'')).toLowerCase())}"><div><h4>${n.file_path?`<a href="#" data-act="pv" data-v="${n.id}">${esc(n.title)}</a>`:esc(n.title)}</h4><p class="mut" style="margin:2px 0">${esc(n.description)}</p><p class="mut" style="margin:0">${fmt(n.created_at)}</p></div>${n.file_path?`<div class="acts"><button data-act="pv" data-v="${n.id}">👁 ${u('pv')}</button><a class="btn alt dkb" target="_blank" rel="noopener" href="${esc(pub(n.file_path))}" download>${u('dl')}</a></div>`:''}</div>`).join('')}</div>
 ${!fo.length&&!no.length?`<p class="mut">${u('none')}</p>`:''}</section>`;
}

/* ===== AUTH PAGE ===== */

function authPage(){
 return`<section class="auth wrap"><div class="auth-card">
 <h2>${authMode==='signup'?'Create account':authMode==='reset'?'Reset password':'Login'}</h2>
 ${loginMsg?`<p class="msg">${esc(loginMsg)}</p>`:''}
 <form id="authf">
 ${authMode==='signup'?`<label>Full name<input name="name" required maxlength="100"></label>`:''}
 <label>Enter your registration number
 <input
   name="reg"
   type="text"
   placeholder="COL/ME/2025/F/001"
   required
   maxlength="20"
   autocomplete="username"
   pattern="COL/ME/[0-9]{4}/[A-Z]/[0-9]{3}"
   title="Example: COL/ME/2025/F/001"
   style="text-transform:uppercase"
 >
 </label>
 <label>Password
 <input name="password" type="password" required minlength="6"
 autocomplete="${authMode==='signup'?'new-password':'current-password'}">
 </label>
 ${authMode==='signup'?`<label>Confirm password
 <input name="confirm" type="password" required minlength="6">
 </label>`:''}
 <button>${authMode==='signup'?'Create account':authMode==='reset'?'Send reset link':'Login'}</button>
 </form>
 <p><a href="#" data-auth="login">Login</a> ·
 <a href="#" data-auth="signup">Create account</a></p>
 <p><a href="#" data-auth="reset">Forgot password?</a></p>
 </div></section>`;
}


/* ===== ADMIN NAV ===== */
const adminTabs=[
 ['files','📁 Study files'],['blocks','🧩 Content boxes'],
 ['brand','🏷️ Branding'],['notices','📢 Notices'],
 ['messages','✉️ Messages'],['visitors','📊 Visitors'],
 ['site','⚙️ Site texts']
];
function admin(){
 if(!ISADMIN)return`<section class="wrap"><h2>Admin access required</h2><p>Please log in with an authorised admin account.</p><a class="btn" href="#/login">Login</a></section>`;
 return`<section class="wrap admin"><h2>Admin dashboard</h2>
 <div class="admin-tabs">${adminTabs.map(([id,t])=>`<button class="${tab===id?'active':''}" data-tab="${id}">${t}</button>`).join('')}</div>
 <div id="adm-content">${adminContent()}</div></section>`;
}
function adminContent(){
 return({files:adminFiles,blocks:adminBlocks,brand:adminBrand,notices:adminNotices,messages:adminMessages,visitors:adminVisitors,site:adminSite}[tab]||adminFiles)();
}

/* ===== FILE MANAGER ===== */
function adminFiles(){
 const y=adm.year||1;
 const fid=adm.fid||null;
 const fo=S.folders.filter(f=>f.year===y&&(f.parent_id||null)===fid);
 const no=S.notes.filter(n=>n.year===y&&(n.folder_id||null)===fid);
 return`<h3>Study Notes — files and folders</h3>
 <div class="row wrap-row"><label>Academic year<select id="ay">${[1,2,3,4].map(n=>`<option value="${n}" ${n===y?'selected':''}>${esc(yl(n))}</option>`).join('')}</select></label>
 <button data-newfolder>+ New folder</button><button data-newnote>+ Upload note</button></div>
 <p class="crumb"><button class="alt" data-upfolder>← Back</button> ${esc(yl(y))} ${crumbPath(fid).map(f=>' / '+esc(f.name)).join('')}</p>
 <div class="list">${fo.map(f=>`<div class="card admin-row"><div><b>📁 ${esc(f.name)}</b><small>${esc(f.description||'')}</small></div><div class="acts"><button data-openfolder="${f.id}">Open</button><button data-editfolder="${f.id}">Edit</button><button class="danger" data-delfolder="${f.id}">Delete</button></div></div>`).join('')}
 ${no.map(n=>`<div class="card admin-row"><div><b>📄 ${esc(n.title)}</b><small>${esc(n.description||'')}</small></div><div class="acts"><button data-editnote="${n.id}">Edit</button><button class="danger" data-delnote="${n.id}">Delete</button></div></div>`).join('')}
 ${!fo.length&&!no.length?'<p class="mut">No folders or notes in this location.</p>':''}</div>
 <div id="file-form"></div>`;
}

/* ===== CONTENT BOXES ===== */
const BLOCK_TEMPLATES=[
 {title:'Our Vision',title_si:'අපගේ දැක්ම',body:'To become a leading center for technical education and excellence.',body_si:'තාක්ෂණික අධ්‍යාපනයේ විශිෂ්ටත්වය කරා යාම.' ,group_name:'About'},
 {title:'Our Mission',title_si:'අපගේ මෙහෙවර',body:'To provide quality education and practical training.',body_si:'ගුණාත්මක අධ්‍යාපනය සහ ප්‍රායෝගික පුහුණුව ලබාදීම.',group_name:'About'},
 {title:'Facilities',title_si:'පහසුකම්',body:'Modern laboratories, workshops and learning resources.',body_si:'නවීන විද්‍යාගාර, වැඩමුළු සහ ඉගෙනුම් සම්පත්.',group_name:'Specializations'},
 {title:'Specializations',title_si:'විශේෂීකරණ',body:'Explore the major areas of Mechanical Engineering.',body_si:'යාන්ත්‍රික ඉංජිනේරු විද්‍යාවේ ප්‍රධාන ක්ෂේත්‍ර.',group_name:'Specializations'}
];
function adminBlocks(){
 const a=S.blocks.slice().sort((x,y)=>(x.sort_order||0)-(y.sort_order||0));
 return`<div class="row wrap-row"><div><h3>Content boxes / Flex & Grid cards</h3><p class="mut">Manage home, about and Study Notes cards. Drag cards to reorder.</p></div><button data-newblock>+ Add content box</button></div>
 <div class="row wrap-row"><label>Quick templates<select id="block-template"><option value="">Choose a template</option>${BLOCK_TEMPLATES.map((b,i)=>`<option value="${i}">${esc(b.title)}</option>`).join('')}</select></label><button data-template>Use template</button></div>
 <div class="list block-admin-list">${a.map((b,i)=>`<div class="card admin-row" draggable="true" data-dragblock="${b.id}">
 <div class="admin-block-preview">${b.image_url?`<img src="${esc(b.image_url)}" alt="">`:''}<div><b>${esc(b.title||'Untitled')}</b><small>${esc(PAGES[b.page]||b.page)} · ${esc(b.group_name||'No group')} · ${esc(SIZES[b.size]||b.size||'')}</small><small>${b.is_published===false?'Hidden':'Published'} ${b.file_name?' · 📎 '+esc(b.file_name):''}</small></div></div>
 <div class="acts"><button data-editblock="${b.id}">Edit</button><button data-moveblock="${b.id}" data-dir="-1" ${i===0?'disabled':''}>↑</button><button data-moveblock="${b.id}" data-dir="1" ${i===a.length-1?'disabled':''}>↓</button><button data-hideblock="${b.id}">${b.is_published===false?'Show':'Hide'}</button><button class="danger" data-delblock="${b.id}">Delete</button></div></div>`).join('')}
 ${!a.length?'<p class="mut">No content boxes added yet.</p>':''}</div><div id="block-form"></div>`;
}
function blockForm(b={}){
 editBlk=b.id||null;
 const val=(k,d='')=>esc(b[k]??d);
 return`<div class="card form-card"><h3>${b.id?'Edit content box':'Add content box'}</h3>
 <form id="blockf" enctype="multipart/form-data">
 <label>Page<select name="page">${Object.entries(PAGES).map(([k,v])=>`<option value="${k}" ${val('page','home')===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>Group / section name<input name="group_name" value="${val('group_name')}" placeholder="e.g. Specializations"></label>
 <div class="grid two"><label>Title (English)<input name="title" value="${val('title')}" required maxlength="150"></label><label>Title (Sinhala)<input name="title_si" value="${val('title_si')}" maxlength="150"></label></div>
 <div class="grid two"><label>Description (English)<textarea name="body" rows="4">${val('body')}</textarea></label><label>Description (Sinhala)<textarea name="body_si" rows="4">${val('body_si')}</textarea></label></div>
 <div class="grid two"><label>Card width<select name="size">${Object.entries(SIZES).map(([k,v])=>`<option value="${k}" ${val('size','m')===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>Card style<select name="style">${Object.entries(STYLES).map(([k,v])=>`<option value="${k}" ${val('style','card')===k?'selected':''}>${v}</option>`).join('')}</select></label></div>
 <label>Icon / emoji<input name="icon" value="${val('icon')}" placeholder="⚙️"></label>
 <label>Image (JPG / PNG, max 5 MB)<input type="file" name="image" accept="image/jpeg,image/png"></label>
 ${b.image_url?`<div class="admin-block-preview"><img src="${esc(b.image_url)}" alt="Current image"><label><input type="checkbox" name="remove_image" value="1"> Remove current image</label></div>`:''}
 <label>Image position<select name="image_position">${['center','top','bottom','left','right'].map(p=>`<option value="${p}" ${val('image_position','center')===p?'selected':''}>${p}</option>`).join('')}</select></label>
 <label>Attach a file (PDF, Word, PowerPoint, Excel, ZIP — max 20 MB)<input type="file" name="attachment" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip"></label>
 ${b.file_path?`<p>Current attachment: <a target="_blank" href="${esc(pub(b.file_path))}">${esc(b.file_name||'Download file')}</a></p><label><input type="checkbox" name="remove_file" value="1"> Remove current attachment</label>`:''}
 <label><input type="checkbox" name="is_published" value="1" ${b.is_published===false?'':'checked'}> Published / visible</label>
 <div class="acts"><button type="submit">Save content box</button><button type="button" class="alt" data-cancelblock>Cancel</button></div><p id="block-msg" class="mut"></p>
 </form></div>`;
}

/* ===== BRANDING ===== */
function adminBrand(){
 const logo=tx('logo_image');
 return`<h3>Website branding</h3><form id="brandf">
 <label>Site name<input name="site_name" value="${esc(tx('site_name'))}"></label>
 <label>Site suffix<input name="site_suffix" value="${esc(tx('site_suffix'))}"></label>
 <label>Tagline<input name="site_tagline" value="${esc(tx('site_tagline'))}"></label>
 <label>Logo image (JPG / PNG)<input name="logo" type="file" accept="image/jpeg,image/png"></label>
 ${logo?`<img class="brand-preview" src="${esc(logo)}" alt="Logo"><label><input type="checkbox" name="remove_logo"> Remove logo</label>`:''}
 <button>Save branding</button><p id="brand-msg"></p></form>`;
}

/* ===== NOTICES ===== */
function adminNotices(){
 return`<h3>Manage notices</h3><form id="noticef"><label>Title<input name="title" required maxlength="150"></label><label>Message<textarea name="body" required rows="4"></textarea></label><button>Add notice</button></form>
 <div class="list">${S.notices.map(n=>`<div class="card admin-row"><div><b>${esc(n.title)}</b><small>${fmt(n.created_at)}</small><p>${esc(n.body)}</p></div><button class="danger" data-delnotice="${n.id}">Delete</button></div>`).join('')}</div>`;
}
function adminMessages(){
 return`<h3>Contact messages</h3><div class="list">${S.messages?.map(m=>`<div class="card"><b>${esc(m.name)}</b> · ${esc(m.email)}<p>${esc(m.message)}</p><small>${fmt(m.created_at)}</small></div>`).join('')||'<p class="mut">No messages loaded.</p>'}</div>`;
}
function adminVisitors(){
 return`<h3>Website visitors</h3><div class="grid"><div class="card"><h3>${stats?.total??'—'}</h3><p>Total visits</p></div><div class="card"><h3>${stats?.unique??'—'}</h3><p>Unique visitors</p></div><div class="card"><h3>${stats?.users??'—'}</h3><p>Registered users</p></div></div>`;
}

/* ===== SITE TEXTS ===== */
function adminSite(){
 const keys=Object.keys(DEF).filter(k=>!HIDDEN.includes(k));
 const input=k=>`<label>${esc(k.replaceAll('_',' '))}${LONG.includes(k)?`<textarea name="${k}" rows="3">${esc(tx(k))}</textarea>`:`<input name="${k}" value="${esc(tx(k))}">`}</label>`;
 return`<h3>Site texts and course introduction</h3><p class="mut">Edit the text shown on the website. Course image and layout can also be changed here.</p>
 <form id="sitef"><div class="site-fields">${keys.map(input).join('')}</div>
 <hr><h3>Course introduction image</h3>
 ${tx('course_image')?`<img class="course-admin-preview" src="${esc(tx('course_image'))}" alt="Current course image">`:''}
 <label>Upload / replace course image (JPG / PNG, max 5 MB)<input type="file" name="course_image" accept="image/jpeg,image/png"></label>
 ${tx('course_image')?`<label><input type="checkbox" name="remove_course_image"> Remove course image</label>`:''}
 <div class="grid two"><label>Image position<select name="course_image_position">${['center','top','bottom','left','right'].map(p=>`<option value="${p}" ${(S.settings.course_image_position?.en||'center')===p?'selected':''}>${p}</option>`).join('')}</select></label>
 <label>Image layout<select name="course_layout"><option value="left" ${(S.settings.course_layout?.en||'left')==='left'?'selected':''}>Image left / text right</option><option value="right" ${S.settings.course_layout?.en==='right'?'selected':''}>Text left / image right</option><option value="top" ${S.settings.course_layout?.en==='top'?'selected':''}>Image above text</option></select></label></div>
 <button>Save all site texts</button><p id="site-msg" class="mut"></p></form>`;
}

/* ===== FILE UPLOAD HELPERS ===== */
async function uploadFile(file,folderPath){
 if(!file)return null;
 const extension=ext(file.name);
 const path=`${folderPath}/${crypto.randomUUID()}.${extension}`;
 const{error}=await sb.storage.from('notes').upload(path,file,{upsert:false,contentType:file.type||'application/octet-stream'});
 if(error)throw error;
 return path;
}
async function removeStorage(path){
 if(!path)return;
 const{error}=await sb.storage.from('notes').remove([path]);
 if(error)console.warn('Could not remove storage file',error);
}
async function saveSetting(key,en,si){
 const row={key,en:String(en??''),si:String(si??'')};
 const{error}=await sb.from('settings').upsert(row,{onConflict:'key'});
 if(error)throw error;
}
async function saveBlock(form){
 const fd=new FormData(form);
 const old=S.blocks.find(b=>b.id===editBlk)||{};
 let imagePath=old.image_path||pathOf(old.image_url);
 let imageUrl=old.image_url||'';
 let filePath=old.file_path||'';
 let fileName=old.file_name||'';
 const image=fd.get('image'),attachment=fd.get('attachment');
 if(image?.size){
  const err=await imgErr(image,5);if(err)throw new Error(err);
  const p=await uploadFile(image,'blocks/images');
  if(imagePath)await removeStorage(imagePath);
  imagePath=p;imageUrl=pub(p);
 }
 if(fd.get('remove_image')){
  if(imagePath)await removeStorage(imagePath);
  imagePath='';imageUrl='';
 }
 if(attachment?.size){
  if(attachment.size>MAX)throw new Error('Attachment must be under 20 MB.');
  const allowed=['pdf','doc','docx','ppt','pptx','xls','xlsx','zip'];
  const x=ext(attachment.name);
  if(!allowed.includes(x))throw new Error('Unsupported attachment type.');
  if(MAGIC[x]&&!await magicOk(attachment,x))throw new Error('File signature does not match its extension.');
  const p=await uploadFile(attachment,'blocks/files');
  if(filePath)await removeStorage(filePath);
  filePath=p;fileName=attachment.name;
 }
 if(fd.get('remove_file')){
  if(filePath)await removeStorage(filePath);
  filePath='';fileName='';
 }
 const row={
  page:fd.get('page'),group_name:fd.get('group_name')||'',
  title:fd.get('title')||'',title_si:fd.get('title_si')||'',
  body:fd.get('body')||'',body_si:fd.get('body_si')||'',
  size:fd.get('size')||'m',style:fd.get('style')||'card',
  icon:fd.get('icon')||'',image_url:imageUrl,image_path:imagePath,
  image_position:fd.get('image_position')||'center',
  file_path:filePath,file_name:fileName,
  is_published:fd.has('is_published'),
  sort_order:old.sort_order??S.blocks.length
 };
 const q=editBlk?sb.from('blocks').update(row).eq('id',editBlk):sb.from('blocks').insert(row);
 const{error}=await q;if(error)throw error;
 await load();editBlk=null;return true;
}

/* ===== AUTH ACTIONS ===== */
async function login(reg,password){
 if(!USER_FMT.test(reg.trim().toUpperCase()))throw new Error('Registration number format is incorrect. Example: '+USER_EX);
 const{data,error}=await sb.auth.signInWithPassword({email:uidEmail(reg),password});
 if(error)throw error;
 SESSION=data.session;await checkAdmin();await recordVisit();await load();
}
async function signup(reg,password,name){
 if(!USER_FMT.test(reg.trim().toUpperCase()))throw new Error('Registration number format is incorrect. Example: '+USER_EX);
 const{data,error}=await sb.auth.signUp({email:uidEmail(reg),password,options:{data:{full_name:name,reg_no:reg.trim().toUpperCase()}}});
 if(error)throw error;
 if(data.session){SESSION=data.session;await checkAdmin();await load();}
 else loginMsg='Account created. Check your email to confirm your account.';
}
async function logout(){
 await sb.auth.signOut();SESSION=null;ISADMIN=false;location.hash='#/login';
}
async function initAuth(){
 const{data}=await sb.auth.getSession();SESSION=data.session;
 if(SESSION){await checkAdmin();await recordVisit();}
}

/* ===== NOTES / FOLDERS CRUD ===== */
async function folderForm(id){
 const old=S.folders.find(f=>f.id==id)||{};
 const name=prompt('Folder name:',old.name||'');
 if(name===null)return;
 if(!name.trim())return alert('Folder name is required.');
 const description=prompt('Folder description:',old.description||'')||'';
 const row={name:name.trim(),description,year:adm.year,parent_id:adm.fid||null};
 const q=id?sb.from('folders').update(row).eq('id',id):sb.from('folders').insert(row);
 const{error}=await q;if(error)alert(error.message);else{await load();render();}
}
async function deleteFolder(id){
 if(!confirm('Delete this folder and all its subfolders and notes?'))return;
 const ids=subtree(id);
 const files=S.notes.filter(n=>ids.includes(n.folder_id)).map(n=>n.file_path).filter(Boolean);
 if(files.length)await sb.storage.from('notes').remove(files);
 let{error}=await sb.from('notes').delete().in('folder_id',ids);
 if(error)return alert(error.message);
 ({error}=await sb.from('folders').delete().in('id',ids));
 if(error)alert(error.message);else{await load();render();}
}
async function noteForm(id){
 const old=S.notes.find(n=>n.id==id)||{};
 const title=prompt('Note title:',old.title||'');
 if(title===null)return;
 if(!title.trim())return alert('Title is required.');
 const description=prompt('Description:',old.description||'')||'';
 const fileInput=document.createElement('input');fileInput.type='file';fileInput.accept='.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip';
 const chosen=await new Promise(resolve=>{
  fileInput.onchange=()=>resolve(fileInput.files[0]||null);
  if(old.file_path&&confirm('Keep existing file? Press OK to keep it, Cancel to choose a replacement.'))resolve(null);
  else{fileInput.click();fileInput.oncancel=()=>resolve(null);}
 });
 let filePath=old.file_path||'';
 if(chosen){
  if(chosen.size>MAX)return alert('File must be under 20 MB.');
  const x=ext(chosen.name);
  if(!['pdf','doc','docx','ppt','pptx','xls','xlsx','zip'].includes(x))return alert('Unsupported file type.');
  if(MAGIC[x]&&!await magicOk(chosen,x))return alert('Invalid file content.');
  try{const p=await uploadFile(chosen,'notes/files');if(filePath)await removeStorage(filePath);filePath=p}catch(e){return alert(e.message)}
 }
 const row={title:title.trim(),description,year:adm.year,folder_id:adm.fid||null,file_path:filePath};
 const q=id?sb.from('notes').update(row).eq('id',id):sb.from('notes').insert(row);
 const{error}=await q;if(error)alert(error.message);else{await load();render();}
}
async function deleteNote(id){
 const n=S.notes.find(x=>x.id==id);
 if(!confirm('Delete this note?'))return;
 if(n?.file_path)await removeStorage(n.file_path);
 const{error}=await sb.from('notes').delete().eq('id',id);
 if(error)alert(error.message);else{await load();render();}
}

/* ===== PREVIEW ===== */
function previewNote(id){
 const n=S.notes.find(x=>x.id==id);if(!n?.file_path)return;
 const url=pub(n.file_path),x=ext(n.file_path);
 let content='';
 if(x==='pdf')content=`<iframe src="${esc(url)}" class="preview-frame"></iframe>`;
 else if(['jpg','jpeg','png'].includes(x))content=`<img src="${esc(url)}" class="preview-image" alt="${esc(n.title)}">`;
 else content=`<div class="preview-office"><h3>${esc(n.title)}</h3><p>Preview is not available for this file type.</p><a class="btn" href="${esc(url)}" target="_blank" rel="noopener" download>Download file</a></div>`;
 modal(`<div class="preview-head"><b>${esc(n.title)}</b><button data-close>✕</button></div>${content}`);
}
function modal(html){
 let el=$('#modal');if(!el){el=document.createElement('div');el.id='modal';document.body.append(el)}
 el.innerHTML=`<div class="modal-bg" data-close></div><div class="modal-box">${html}</div>`;
 el.classList.add('show');
}
function closeModal(){const el=$('#modal');if(el){el.classList.remove('show');el.innerHTML='';}}

/* ===== REORDER BLOCKS ===== */
async function moveBlock(id,dir){
 const a=S.blocks.slice().sort((x,y)=>(x.sort_order||0)-(y.sort_order||0));
 const i=a.findIndex(b=>b.id==id),j=i+dir;
 if(i<0||j<0||j>=a.length)return;
 const one=a[i],two=a[j];
 const{error}=await sb.from('blocks').update({sort_order:two.sort_order??j}).eq('id',one.id);
 if(error)return alert(error.message);
 const{error:e2}=await sb.from('blocks').update({sort_order:one.sort_order??i}).eq('id',two.id);
 if(e2)return alert(e2.message);
 await load();render();
}
let dragBlockId=null;
async function reorderBlocks(from,to){
 if(!from||!to||from===to)return;
 const a=S.blocks.slice().sort((x,y)=>(x.sort_order||0)-(y.sort_order||0));
 const i=a.findIndex(b=>b.id==from),j=a.findIndex(b=>b.id==to);
 if(i<0||j<0)return;
 const [item]=a.splice(i,1);a.splice(j,0,item);
 for(let k=0;k<a.length;k++){
  const{error}=await sb.from('blocks').update({sort_order:k}).eq('id',a[k].id);
  if(error){alert(error.message);break;}
 }
 await load();render();
}

/* ===== ROUTER ===== */
function route(){
 const parts=location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
 const page=parts[0]||'home';
 if(page==='login'||page==='signup'){
  authMode=page==='signup'?'signup':'login';app.innerHTML=authPage();return;
 }
 if(page==='reset'){authMode='reset';app.innerHTML=authPage();return;}
 if(!SESSION){
  app.innerHTML=authPage();return;
 }
 if(page==='admin'&&!ISADMIN){app.innerHTML=admin();return;}
 if(page==='notes')app.innerHTML=notesPage(parts[1],parts[2]);
 else if(page==='about')app.innerHTML=about();
 else if(page==='notices')app.innerHTML=noticesPage();
 else if(page==='contact')app.innerHTML=contact();
 else if(page==='admin')app.innerHTML=admin();
 else app.innerHTML=home();
 if(page==='admin'&&ISADMIN)app.innerHTML=admin();
 chrome();
}

/* ===== RENDER ===== */
function render(){
 chrome();route();
}

/* ===== GLOBAL CLICK HANDLERS ===== */
document.addEventListener('click',async e=>{
 const t=e.target.closest('button,a,[data-act]');
 if(!t)return;
 if(t.id==='lg'){lang=lang==='en'?'si':'en';localStorage.setItem('lang',lang);render();return;}
 if(t.id==='lo'){await logout();return;}
 if(t.dataset.auth){e.preventDefault();authMode=t.dataset.auth;loginMsg='';render();return;}
 if(t.dataset.tab){tab=t.dataset.tab;const c=$('#adm-content');if(c)c.innerHTML=adminContent();return;}
 if(t.hasAttribute('data-close')){closeModal();return;}
 if(t.dataset.act==='pv'){e.preventDefault();previewNote(t.dataset.v);return;}
 if(t.hasAttribute('data-newfolder')){await folderForm();return;}
 if(t.hasAttribute('data-newnote')){await noteForm();return;}
 if(t.dataset.openfolder){adm.fid=+t.dataset.openfolder;render();return;}
 if(t.dataset-editfolder){await folderForm(t.dataset.editfolder);return;}
 if(t.dataset-delfolder){await deleteFolder(t.dataset.delfolder);return;}
 if(t.dataset-editnote){await noteForm(t.dataset.editnote);return;}
 if(t.dataset-delnote){await deleteNote(t.dataset.delnote);return;}
 if(t.hasAttribute('data-upfolder')){const p=crumbPath(adm.fid);p.pop();adm.fid=p.length?p[p.length-1].id:null;render();return;}
 if(t.dataset.newblock!==undefined){editBlk=null;$('#block-form').innerHTML=blockForm();return;}
 if(t.dataset.editblock){const b=S.blocks.find(x=>x.id==t.dataset.editblock);$('#block-form').innerHTML=blockForm(b);$('#block-form').scrollIntoView({behavior:'smooth'});return;}
 if(t.dataset.cancelblock!==undefined){editBlk=null;$('#block-form').innerHTML='';return;}
 if(t.dataset.hideblock){
  const b=S.blocks.find(x=>x.id==t.dataset.hideblock);
  const{error}=await sb.from('blocks').update({is_published:b.is_published===false}).eq('id',b.id);
  if(error)alert(error.message);else{await load();render()}return;
 }
 if(t.dataset.delblock){
  const b=S.blocks.find(x=>x.id==t.dataset.delblock);
  if(!confirm('Delete this content box and its uploaded files?'))return;
  await removeStorage(b.image_path||pathOf(b.image_url));await removeStorage(b.file_path);
  const{error}=await sb.from('blocks').delete().eq('id',b.id);
  if(error)alert(error.message);else{await load();render()}return;
 }
 if(t.dataset.moveblock){await moveBlock(t.dataset.moveblock,+t.dataset.dir);return;}
 if(t.hasAttribute('data-template')){
  const n=+$('#block-template').value,b=BLOCK_TEMPLATES[n];
  if(!b)return alert('Choose a template first.');
  $('#block-form').innerHTML=blockForm({...b,page:'home',size:'m',style:'card',is_published:true});
  return;
 }
 if(t.dataset.delnotice){
  if(!confirm('Delete this notice?'))return;
  const{error}=await sb.from('notices').delete().eq('id',t.dataset.delnotice);
  if(error)alert(error.message);else{await load();render()}return;
 }
 if(t.dataset.dkb){return;}
});

/* ===== CHANGE HANDLERS ===== */
document.addEventListener('change',e=>{
 if(e.target.id==='ay'){adm.year=+e.target.value;adm.fid=null;render();}
 if(e.target.id==='q'){
  const q=e.target.value.toLowerCase();
  document.querySelectorAll('[data-s]').forEach(el=>el.hidden=!el.dataset.s.includes(q));
 }
});

/* ===== DRAG AND DROP ===== */
document.addEventListener('dragstart',e=>{
 const el=e.target.closest('[data-dragblock]');if(!el)return;
 dragBlockId=el.dataset.dragblock;
 e.dataTransfer.effectAllowed='move';
});
document.addEventListener('dragover',e=>{
 if(e.target.closest('[data-dragblock]'))e.preventDefault();
});
document.addEventListener('drop',async e=>{
 const el=e.target.closest('[data-dragblock]');if(!el||!dragBlockId)return;
 e.preventDefault();await reorderBlocks(dragBlockId,el.dataset.dragblock);dragBlockId=null;
});

/* ===== FORM SUBMISSIONS ===== */
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f.id)return;
 e.preventDefault();
 const fd=new FormData(f);
 try{
  if(f.id==='authf'){
   const reg=String(fd.get('reg')||'').trim().toUpperCase();
   const password=String(fd.get('password')||'');
   if(authMode==='signup'){
    if(password!==fd.get('confirm'))throw new Error('Passwords do not match.');
    await signup(reg,password,fd.get('name'));
    if(SESSION){location.hash='#/';await load();render();}
    else{loginMsg='Account created. Check your email to confirm your account.';render();}
   }else if(authMode==='reset'){
    if(!USER_FMT.test(reg))throw new Error('Enter a valid registration number.');
    const{error}=await sb.auth.resetPasswordForEmail(uidEmail(reg));
    if(error)throw error;alert('Password reset email sent.');return;
   }else{
    await login(reg,password);location.hash='#/';await load();render();
   }
   return;
  }
  if(f.id==='blockf'){
   const msg=$('#block-msg');if(msg)msg.textContent='Saving…';
   await saveBlock(f);await render();return;
  }
  if(f.id==='noticef'){
   const{error}=await sb.from('notices').insert({title:fd.get('title'),body:fd.get('body')});
   if(error)throw error;await load();render();return;
  }
  if(f.id==='cf'){
   const{error}=await sb.from('messages').insert({name:fd.get('name'),email:fd.get('email'),message:fd.get('message')});
   if(error)throw error;f.reset();$('#st').textContent='Message sent successfully.';return;
  }
  if(f.id==='brandf'){
   const logo=fd.get('logo');
   let url=tx('logo_image'),path=pathOf(url);
   if(logo?.size){
    const er=await imgErr(logo,5);if(er)throw new Error(er);
    const p=await uploadFile(logo,'branding');if(path)await removeStorage(path);url=pub(p);
   }
   if(fd.get('remove_logo')){if(path)await removeStorage(path);url='';}
   await Promise.all([
    saveSetting('site_name',fd.get('site_name')),
    saveSetting('site_suffix',fd.get('site_suffix')),
    saveSetting('site_tagline',fd.get('site_tagline')),
    saveSetting('logo_image',url)
   ]);
   await load();render();return;
  }
  if(f.id==='sitef'){
   const image=fd.get('course_image');
   let imageUrl=tx('course_image'),oldPath=pathOf(imageUrl);
   if(image?.size){
    const er=await imgErr(image,5);if(er)throw new Error(er);
    const p=await uploadFile(image,'course');if(oldPath)await removeStorage(oldPath);imageUrl=pub(p);
   }
   if(fd.get('remove_course_image')){if(oldPath)await removeStorage(oldPath);imageUrl='';}
   const keys=Object.keys(DEF).filter(k=>!HIDDEN.includes(k));
   for(const k of keys)await saveSetting(k,fd.get(k)??'');
   await saveSetting('course_image',imageUrl);
   await saveSetting('course_image_position',fd.get('course_image_position')||'center');
   await saveSetting('course_layout',fd.get('course_layout')||'left');
   await load();render();return;
  }
 }catch(err){
  console.error(err);
  alert(err.message||'Something went wrong.');
 }
});

/* ===== STARTUP ===== */
async function start(){
 if(cfgErr){app.innerHTML=`<section class="wrap"><h2>Configuration error</h2><p>${esc(cfgErr)}</p></section>`;return;}
 app.innerHTML='<section class="wrap"><p>Loading website…</p></section>';
 try{
  await initAuth();await load();
  if(ISADMIN){
   const{data,error}=await sb.from('messages').select('*').order('created_at',{ascending:false});
   if(!error)S.messages=data||[];
   await loadStats();
  }
  render();
 }catch(err){
  console.error(err);
  app.innerHTML=`<section class="wrap"><h2>Unable to load website</h2><p>${esc(err.message)}</p><button onclick="location.reload()">Retry</button></section>`;
 }
}
window.addEventListener('hashchange',()=>{route();});
start();
