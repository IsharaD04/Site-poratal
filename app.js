const CFG={url:'https://xtuzvmgmgmxnxmbwklio.supabase.co',key:'sb_publishable_iWKfa5n_t27lmx_iME0tW0g_XTbVeeMZ'};
let sb=null,cfgErr='';
try{
 if(!/^https:\/\/.+/.test(CFG.url)||/PASTE/.test(CFG.url+CFG.key))throw new Error('Supabase URL / key not set. Edit the CFG line in app.js.');
 if(typeof supabase==='undefined')throw new Error('Supabase library could not load (check your internet / ad-blocker).');
 sb=supabase.createClient(CFG.url,CFG.key)
}catch(err){cfgErr=err.message}

const MAX=20*1024*1024,
MAGIC={pdf:['25504446'],png:['89504e47'],jpg:['ffd8ff'],jpeg:['ffd8ff'],doc:['d0cf11e0'],ppt:['d0cf11e0'],xls:['d0cf11e0'],docx:['504b0304'],pptx:['504b0304'],xlsx:['504b0304'],zip:['504b0304']};

/* ===== EDITABLE SITE TEXT ===== */
const DEF={
 site_name:{en:'HND Mechanical Engineering'},site_suffix:{en:''},site_tagline:{en:'Colombo 15'},logo_image:{en:''},
 nav_home:{en:'Home',si:'මුල් පිටුව'},nav_about:{en:'About',si:'අප ගැන'},nav_notes:{en:'Study Notes',si:'අධ්‍යයන සටහන්'},
 nav_notices:{en:'Notices',si:'දැන්වීම්'},nav_contact:{en:'Contact',si:'අප අමතන්න'},nav_admin:{en:'Admin',si:'පරිපාලක'},
 hero_title:{en:'Engineering notes for every HNDE student',si:'සෑම HNDE ශිෂ්‍යයෙකුටම ඉංජිනේරු සටහන්'},
 hero_sub:{en:'Free Mechanical Engineering study notes, organised by academic year and subject.',si:'වසර සහ විෂය අනුව සංවිධානය කළ යාන්ත්‍රික ඉංජිනේරු අධ්‍යයන සටහන්.'},
 btn_browse:{en:'Browse notes',si:'සටහන් බලන්න'},
 course_title:{en:'Mechanical Engineering'},
 course_desc:{en:'The HND in Engineering (Mechanical) covers thermodynamics, fluid mechanics, machine design, manufacturing technology, engineering mathematics and workshop practice across four academic years.'},
 course_image:{en:''},course_image_position:{en:'center center'},
 pick_year:{en:'Choose your academic year',si:'ඔබේ අධ්‍යයන වසර තෝරන්න'},latest:{en:'Latest notices',si:'නවතම දැන්වීම්'},
 y1:{en:'1st Year',si:'1 වසර'},y2:{en:'2nd Year',si:'2 වසර'},y3:{en:'3rd Year',si:'3 වසර'},y4:{en:'4th Year',si:'4 වසර'},
 about_title:{en:'About',si:'අප ගැන'},
 about_text:{en:'HNDE.lk is a student-run portal that shares lecture notes, past papers and announcements for the Higher National Diploma in Engineering (Mechanical).'},
 about_image:{en:''},
 about_vision_title:{en:'Our Vision',si:'අපගේ දැක්ම'},about_vision:{en:'To become a leading center for technical education and excellence in Mechanical Engineering.'},
 about_mission_title:{en:'Our Mission',si:'අපගේ මෙහෙවර'},about_mission:{en:'To provide quality education and practical training for future engineering professionals.'},
 contact_title:{en:'Contact',si:'අප අමතන්න'},contact_email:{en:'isharadilshanb35@gmail.com'},
 footer_text:{en:'Higher National Diploma in Engineering · Mechanical Engineering'}
};
const LONG=['hero_sub','course_desc','about_text','about_vision','about_mission','footer_text'];
const HIDDEN=['about_image','logo_image','course_image','course_image_position','site_name','site_suffix','site_tagline'];
const U={en:{search:'Search…',dl:'Download',pv:'Preview',none:'Nothing here yet.',root:'All years'},si:{search:'සොයන්න…',dl:'බාගන්න',pv:'පෙරදසුන',none:'තවම කිසිවක් නැත.',root:'සියලු වසර'}};
const USER_FMT=/^COL\/ME\/\d{4}\/[A-Z]\/\d{3}$/,USER_EX='COL/ME/2025/F/001';
const uidEmail=n=>n.trim().toLowerCase().replace(/\//g,'.')+'@users.hnde.lk';
const SIZES={s:'Small (1/3 width)',m:'Medium (1/2 width)',l:'Large (full width)'};
const PAGES={home:'Home page',about:'About page',notes:'Study Notes page',both:'Home + About'};
const STYLES={card:'Card (top border)',panel:'Panel (side border, like Vision / Mission)'};

/* ===== STATE & HELPERS ===== */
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
const get=async(tb,col,asc)=>{const{data,error}=await sb.from(tb).select('*').order(col,{ascending:!!asc});if(error)console.error(tb,error);return data||[]};

async function load(){
 const[a,b,c,d,e]=await Promise.all([get('settings','key',1),get('folders','name',1),get('notes','created_at',0),get('notices','created_at',0),get('blocks','sort_order',1)]);
 S.settings=Object.fromEntries(a.map(r=>[r.key,r]));S.folders=b;S.notes=c;S.notices=d;S.blocks=e
}
async function checkAdmin(){ISADMIN=false;if(!SESSION||!sb)return;const{data,error}=await sb.from('admins').select('user_id').eq('user_id',SESSION.user.id).maybeSingle();if(error){console.error('admin check',error);return}ISADMIN=!!data}
async function loadStats(){const{data,error}=await sb.rpc('visit_stats');if(error)console.error('visit_stats',error);stats=data||null}
async function recordVisit(){if(!SESSION||sessionStorage.getItem('visited'))return;sessionStorage.setItem('visited','1');const{error}=await sb.from('visits').insert({user_id:SESSION.user.id});if(error)console.error('visit',error)}
const folder=id=>S.folders.find(f=>f.id==id);
const kids=id=>S.folders.filter(f=>(f.parent_id||null)===id);
const subtree=id=>[id,...kids(id).flatMap(k=>subtree(k.id))];
const crumbPath=id=>{const p=[];while(id){const f=folder(id);if(!f)break;p.unshift(f);id=f.parent_id}return p};
const fullName=id=>crumbPath(id).map(f=>f.name).join(' / ');
const yl=y=>tx('y'+y);

async function magicOk(f,x){const h=[...new Uint8Array(await f.slice(0,4).arrayBuffer())].map(n=>n.toString(16).padStart(2,'0')).join('');return(MAGIC[x]||[]).some(m=>h.startsWith(m))}
async function imgErr(file,maxMB){
 const x=ext(file.name);
 if(!['jpg','jpeg','png'].includes(x))return'Choose a JPG or PNG image.';
 if(file.size>maxMB*1024*1024)return`Image must be smaller than ${maxMB} MB.`;
 if(!await magicOk(file,x))return'Image content does not match its file extension.';
 return''
}

/* ===== SITE CHROME ===== */
function chrome(){
 const name=tx('site_name')+tx('site_suffix'),
  r=S.settings.site_tagline,
  tag=r?((lang==='si'&&r.si)?r.si:r.en):DEF.site_tagline.en,
  logo=S.settings.logo_image?.en;
 $('#nav').innerHTML=`<a class="logo" href="#/">${logo?`<img class="logo-img" src="${esc(logo)}" alt="Logo">`:''}<span class="logo-txt"><span class="l1">${esc(name)}</span>${tag?`<span class="l2">${esc(tag)}</span>`:''}</span></a>`+
 (SESSION?[['','nav_home'],['about','nav_about'],['notes','nav_notes'],['notices','nav_notices'],['contact','nav_contact'],['admin','nav_admin']].filter(x=>x[0]!=='admin'||ISADMIN):[])
 .map(([h,k])=>`<a class="l" href="#/${h}">${esc(tx(k))}</a>`).join('')+`<button class="alt" id="lg" aria-label="Language">සිං / EN</button>`+(SESSION?`<button class="alt" id="lo">Log out</button>`:'');
 $('#foot').innerHTML=`
<p><b>${esc(name)}</b> – ${esc(tx('footer_text'))}</p>
<p>© ${new Date().getFullYear()} ${esc(name)}${tag?' · '+esc(tag):''} · Sri Lanka</p>
${stats?`<p>👁 Visits: <b>${stats.total}</b> · Visitors: <b>${stats.unique}</b> · Members: <b>${stats.users}</b></p>`:''}
<p>Developed by <b>Ishara Dilshan</b></p>`;
 document.title=name;document.documentElement.lang=lang
}

/* ===== CONTENT BOXES ===== */
const blockCard=b=>{
 const t=(lang==='si'&&b.title_si)?b.title_si:b.title,d=(lang==='si'&&b.body_si)?b.body_si:b.body;
 return`<article class="blk${b.style==='panel'?' pnl':''} blk-${esc(b.size||'m')}">${b.image_url?`<img src="${esc(b.image_url)}" alt="${esc(t)}" loading="lazy">`:''}<div class="blk-in">${t||b.icon?`<h3>${b.icon?esc(b.icon)+' ':''}${esc(t)}</h3>`:''}${d?`<p>${esc(d)}</p>`:''}</div></article>`
};
const blocksOn=page=>{
 const a=S.blocks.filter(b=>(b.page===page||b.page==='both')&&b.is_published!==false).sort((x,y)=>(x.sort_order||0)-(y.sort_order||0));
 if(!a.length)return '';
 const groups=[...new Set(a.map(b=>(b.group_name||'').trim()))];
 return groups.map(group=>{
  const items=a.filter(b=>(b.group_name||'').trim()===group);
  return `<div class="block-group">${group?`<h2>${esc(group)}</h2>`:''}<div class="blocks">${items.map(blockCard).join('')}</div></div>`
 }).join('')
};

/* ===== PUBLIC SECTIONS ===== */
const gear=`<svg class="gear" viewBox="0 0 200 200" fill="none" stroke="#22d3ee" aria-hidden="true"><circle cx="100" cy="100" r="78" stroke-width="22" stroke-dasharray="15.3 15.3"/><circle cx="100" cy="100" r="66" stroke-width="3"/><circle cx="100" cy="100" r="30" stroke-width="3"/><circle cx="100" cy="100" r="8" stroke-width="3"/></svg>`;
const years=()=>`<div class="grid">${[1,2,3,4].map(y=>`<a class="yr" href="#/notes/${y}"><h3>${esc(yl(y))}</h3><span>${esc(tx('course_title'))}</span></a>`).join('')}</div>`;
const noticeList=a=>a.length?`<div class="list">${a.map(n=>`<div class="card"><h4 style="margin:0">${esc(n.title)}</h4><p class="mut" style="margin:4px 0">${fmt(n.created_at)}</p><p style="margin:0">${esc(n.body)}</p></div>`).join('')}</div>`:`<p class="mut">${u('none')}</p>`;

const home=()=>{const bx=blocksOn('home'),courseImg=S.settings.course_image?.en,pos=S.settings.course_image_position?.en||'center center';return`<section class="hero"><div class="wrap"><div><h1>${esc(tx('hero_title'))}</h1><p>${esc(tx('hero_sub'))}</p><a class="btn" href="#/notes">${esc(tx('btn_browse'))}</a></div>${gear}</div></section>
<section class="wrap"><div class="about-layout"><div><h2>${esc(tx('course_title'))}</h2><p>${esc(tx('course_desc'))}</p></div>${courseImg?`<div class="about-photo"><img src="${esc(courseImg)}" alt="${esc(tx('course_title'))}" style="object-position:${esc(pos)}" loading="lazy"></div>`:''}</div></section>
${bx?`<section class="alt-bg"><div class="wrap">${bx}</div></section>`:''}
<section class="${bx?'wrap':'alt-bg'}">${bx?'':'<div class="wrap">'}<h2>${esc(tx('pick_year'))}</h2>${years()}${bx?'':'</div>'}</section>
<section class="${bx?'alt-bg':'wrap'}">${bx?'<div class="wrap">':''}<h2>${esc(tx('latest'))}</h2>${noticeList(S.notices.slice(0,3))}<p><a href="#/notices">${esc(tx('nav_notices'))}</a></p>${bx?'</div>':''}</section>
<section class="${bx?'wrap':'alt-bg'}">${bx?'':'<div class="wrap">'}<h2>${esc(tx('contact_title'))}</h2><p>${esc(tx('contact_email'))} · Sri Lanka</p>${bx?'':'</div>'}</section>`};

const about=()=>{const bx=blocksOn('about');return`<section class="wrap">
  <h2>${esc(tx('about_title'))}</h2>
  <div class="about-layout">
    <div>
      <h3>Welcome to the Department of Mechanical Engineering</h3>
      <p>${esc(tx('about_text'))}</p>
      <p>We focus on theoretical knowledge and practical experience, helping students develop strong technical skills and professional confidence.</p>
      ${bx?`<div style="margin-top:20px">${bx}</div>`:''}
    </div>
    <div class="about-photo"><img src="${esc(tx('about_image')||'images/about-image.png')}" alt="Mechanical Engineering students practical training"></div>
  </div>
</section>`};

const noticesPage=()=>`<section class="wrap"><h2>${esc(tx('nav_notices'))}</h2>${noticeList(S.notices)}</section>`;
const contact=()=>`<section class="wrap"><h2>${esc(tx('contact_title'))}</h2><form id="cf" style="max-width:520px"><label>Name<input name="name" required maxlength="100"></label><label>Email<input name="email" type="email" required maxlength="150"></label><label>Message<textarea name="message" rows="5" required maxlength="2000"></textarea></label><button>Send message</button> <span id="st"></span></form></section>`;

function notesPage(y,fid){
 const noteBlocks=blocksOn('notes');
 if(!y)return`<section class="wrap"><h2>${esc(tx('nav_notes'))}</h2>${noteBlocks?`<div style="margin:18px 0">${noteBlocks}</div>`:''}${years()}</section>`;
 y=+y;fid=fid?+fid:null;
 const fo=S.folders.filter(f=>f.year===y&&(f.parent_id||null)===fid),no=S.notes.filter(n=>n.year===y&&(n.folder_id||null)===fid);
 const crumb=`<p class="crumb"><a href="#/notes">${esc(tx('nav_notes'))}</a> › <a href="#/notes/${y}">${esc(yl(y))}</a>${crumbPath(fid).map(f=>` › <a href="#/notes/${y}/${f.id}">${esc(f.name)}</a>`).join('')}</p>`;
 return`<section class="wrap"><h2>${esc(fid&&folder(fid)?folder(fid).name:yl(y))}</h2>${crumb}
 <input id="q" placeholder="${u('search')}" aria-label="Search">
 ${fo.length?`<div class="grid">${fo.map(f=>`<a class="yr fold" data-s="${esc(f.name.toLowerCase())}" href="#/notes/${y}/${f.id}"><h3>📁 ${esc(f.name)}</h3><span>${S.notes.filter(n=>subtree(f.id).includes(n.folder_id)).length} files</span></a>`).join('')}</div>`:''}
 <div class="list" style="margin-top:16px">${no.map(n=>`<div class="card note" data-s="${esc((n.title+' '+(n.description||'')).toLowerCase())}"><div><h4>${n.file_path?`<a href="#" data-act="pv" data-v="${n.id}">${esc(n.title)}</a>`:esc(n.title)}</h4><p class="mut" style="margin:2px 0">${esc(n.description)}</p><p class="mut" style="margin:0">${fmt(n.created_at)}</p></div>${n.file_path?`<div class="acts"><button data-act="pv" data-v="${n.id}">👁 ${u('pv')}</button><a class="btn alt dkb" target="_blank" rel="noopener" href="${esc(pub(n.file_path))}" download>${u('dl')}</a></div>`:''}</div>`).join('')}</div>
 ${!fo.length&&!no.length?`<p class="mut">${u('none')}</p>`:''}</section>`
}

/* ===== AUTHENTICATION ===== */
const authPage=()=>{const lg=authMode==='login';return`<section class="wrap"><div class="card authbox"><h2>${lg?'Log in':'Create account'}</h2><p class="mut">${lg?'Enter your registration number and password to view the notes.':`Enter your Reg No in this format: ${USER_EX}. Password: at least 6 characters.`}</p><div class="tabs"><button class="tab ${lg?'on':''}" data-act="amode" data-v="login">Log in</button><button class="tab ${lg?'':'on'}" data-act="amode" data-v="signup">Sign up</button></div>
<form id="${lg?'af':'sg'}"><label>Enter your Reg No<input name="username" required maxlength="60" placeholder="COL/ME/2025/F/001" autocomplete="username" style="text-transform:uppercase"></label><label>Password<input name="password" type="password" required minlength="6" autocomplete="${lg?'current-password':'new-password'}"></label>${lg?'':'<label>Confirm password<input name="password2" type="password" required minlength="6" autocomplete="new-password"></label>'}<button>${lg?'Log in':'Sign up'}</button> <span id="st"></span></form></div></section>`};
const login=()=>`<section class="wrap"><h2>Admin login</h2><form id="lf" style="max-width:380px"><label>Email<input name="email" type="email" required autocomplete="username"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label><button>Sign in</button> <span id="st" class="err">${esc(loginMsg)}</span></form></section>`;

let mfaFactor=null;
async function mfaScreen(lv){
 const wrap=h=>`<section class="wrap"><div class="card authbox"><h2>Admin security check</h2>${h}</div></section>`;
 const{data:fl}=await sb.auth.mfa.listFactors();
 for(const x of (fl?.all||[]))if(x.status!=='verified')await sb.auth.mfa.unenroll({factorId:x.id});
 const ver=(fl?.totp||[])[0];let intro='';
 if(ver){mfaFactor=ver.id;intro='<p>Enter the 6-digit code from your authenticator app.</p>'}
 else{const{data,error}=await sb.auth.mfa.enroll({factorType:'totp'});
  if(error)return wrap(`<p class="err">${esc(error.message)}</p>`);
  mfaFactor=data.id;
  intro=`<p>First-time setup: scan this QR code with Google Authenticator, Microsoft Authenticator or Authy, then type the 6-digit code.</p><img src="${esc(data.totp.qr_code)}" alt="QR code" style="width:200px;height:200px;display:block;margin:8px 0"><p class="mut">Can't scan? Enter this key in the app: <b style="word-break:break-all">${esc(data.totp.secret)}</b></p>`}
 return wrap(`${intro}<form id="mf"><label>6-digit code<input name="code" required inputmode="numeric" maxlength="7" autocomplete="one-time-code"></label><button>Verify</button> <span id="st"></span></form>`)
}
async function admin(){
 const{data:{session}}=await sb.auth.getSession();if(!session){location.hash='#/admin-login';return''}
 const{data:a,error:ae}=await sb.from('admins').select('user_id').eq('user_id',session.user.id).maybeSingle();
 if(!a)return`<section class="wrap"><h2>Admin</h2><p class="err">${ae?esc('Database error: '+ae.message):esc('Your account ('+(session.user.user_metadata?.username||session.user.email)+') is not an admin.')}</p><button class="dk" data-act="out">Log out</button></section>`
 const{data:lv}=await sb.auth.mfa.getAuthenticatorAssuranceLevel();
 if(lv&&lv.currentLevel!=='aal2')return await mfaScreen(lv);
 const names={files:'Folders & Notes',blocks:'Content boxes',brand:'Logo & Name',notices:'Notices',messages:'Messages',visitors:'Visitors',site:'Site texts'};
 const tabs=Object.entries(names).map(([k,v])=>`<button class="tab ${tab===k?'on':''}" data-act="tab" data-v="${k}">${v}</button>`).join('');
 let b='';
 if(tab==='files')b=adminFiles();
 if(tab==='blocks')b=adminBlocks();
 if(tab==='brand')b=adminBrand();
 if(tab==='visitors'){await loadStats();const{data:us,error:ue}=await sb.rpc('admin_users');const t=stats||{total:0,unique:0,today:0,users:0};
  b=`<div class="stats">${[['Total visits',t.total],['Visits today',t.today],['Unique visitors',t.unique],['Registered users',t.users]].map(([k,n])=>`<div class="card stat"><b>${n}</b><span class="mut">${k}</span></div>`).join('')}</div>${ue?`<p class="err">${esc(ue.message)}</p>`:''}<h3 class="sec">Registered users</h3><div class="list">${(us||[]).map(x=>`<div class="card note"><div><h4>${esc(x.username)}</h4><span class="mut">Joined ${fmt(x.created_at)} · ${x.visits} visits${x.last_visit?' · last '+fmt(x.last_visit):''}</span></div></div>`).join('')||`<p class="mut">${u('none')}</p>`}</div>`}
 if(tab==='notices')b=`<form id="nt" class="card"><label>Title<input name="title" required maxlength="160"></label><label>Notice<textarea name="body" rows="3" required maxlength="1500"></textarea></label><button>Publish notice</button></form><div class="list" style="margin-top:18px">${S.notices.map(n=>`<div class="card note"><div><h4>${esc(n.title)}</h4><p class="mut" style="margin:0">${esc(n.body)}</p></div><div class="acts"><button class="s" data-act="ednt" data-v="${n.id}">Edit</button><button class="s d" data-act="delnt" data-v="${n.id}">Delete</button></div></div>`).join('')}</div>`;
 if(tab==='messages'){const m=await get('messages','created_at',0);b=`<div class="list">${m.map(x=>`<div class="card note"><div><h4>${esc(x.name)} · ${esc(x.email)}</h4><p style="margin:0">${esc(x.message)}</p><span class="mut">${fmt(x.created_at)}</span></div><button class="s d" data-act="delm" data-v="${x.id}">Delete</button></div>`).join('')||`<p class="mut">${u('none')}</p>`}</div>`}
 if(tab==='site')b=`<form id="sf"><p class="mut">Change any text on the site (English and Sinhala). Leave a box empty to use the default.</p><div class="list">${Object.keys(DEF).filter(k=>!HIDDEN.includes(k)).map(k=>{const r=S.settings[k]||{},inp=l=>LONG.includes(k)?`<textarea name="${k}_${l}" rows="3">${esc(r[l]||'')}</textarea>`:`<input name="${k}_${l}" value="${esc(r[l]||'')}">`;
  return`<div class="card"><b>${k}</b><div class="row"><label>English${inp('en')}</label><label>සිංහල${inp('si')}</label></div></div>`}).join('')}
 <div class="card"><b>About page image</b><p class="mut">Upload a JPG or PNG image (maximum 5 MB). The new image will appear on the About page after saving.</p><label>Choose image<input type="file" name="aboutImage" accept=".jpg,.jpeg,.png,image/jpeg,image/png"></label>${S.settings.about_image?.en?`<p class="mut">Current image is saved. Upload another image to replace it.</p>`:''}</div>
 <div class="card"><b>Course section image</b><p class="mut">Upload an image for the Course Title / Description section (JPG or PNG, maximum 5 MB).</p>
 ${S.settings.course_image?.en?`<img class="thumb" style="width:180px;height:110px;object-fit:cover;object-position:${esc(S.settings.course_image_position?.en||'center center')}" src="${esc(S.settings.course_image.en)}" alt="Current course image"><p class="mut">Current course image is saved.</p>`:''}
 <label>Choose course image<input type="file" name="courseImage" accept=".jpg,.jpeg,.png,image/jpeg,image/png"></label>
 <label>Image position<select name="coursePosition">${['center center','center top','center bottom','left center','right center','left top','right top','left bottom','right bottom'].map(p=>`<option value="${p}" ${(S.settings.course_image_position?.en||'center center')===p?'selected':''}>${p}</option>`).join('')}</select></label>
 </div></div><p><button>Save all texts</button> <span id="st"></span></p></form>`;
 return`<section class="wrap"><div class="note"><h2>Admin dashboard</h2><button class="dk" data-act="out">Sign out</button></div><div class="tabs">${tabs}</div>${b}</section>`
}

/* ---- Logo & Name tab ---- */
function adminBrand(){
 const logo=S.settings.logo_image?.en,n=S.settings.site_name||{},t=S.settings.site_tagline,
  tagEn=t?t.en:DEF.site_tagline.en,tagSi=t?t.si:'';
 return`<form id="bf" class="card">
  <h3 class="sec" style="margin-top:0">Logo</h3>
  ${logo?`<img class="logo-prev" src="${esc(logo)}" alt="Current logo"><button type="button" class="s d" data-act="rmlogo">Remove logo</button>`:`<p class="mut">No logo yet. The header shows only the name.</p>`}
  <label style="display:block;margin-top:10px">${logo?'Replace logo':'Upload logo'} (JPG or PNG, max 2 MB)<input type="file" name="logo" accept=".jpg,.jpeg,.png,image/jpeg,image/png"></label>
  <h3 class="sec">Site name</h3>
  <div class="row"><label>English<input name="name_en" maxlength="80" value="${esc(n.en||DEF.site_name.en)}"></label><label>සිංහල<input name="name_si" maxlength="80" value="${esc(n.si||'')}"></label></div>
  <h3 class="sec">Line under the name</h3>
  <p class="mut">Shown in small text below the name. Clear both boxes and save to hide it.</p>
  <div class="row"><label>English<input name="tag_en" maxlength="80" value="${esc(tagEn)}"></label><label>සිංහල<input name="tag_si" maxlength="80" value="${esc(tagSi)}"></label></div>
  <button>Save</button> <span id="st"></span></form>`
}

/* ---- Content boxes ---- */
const BLOCK_TEMPLATES={
 vision:{page:'about',size:'m',style:'panel',icon:'🌟',group_name:'About Us',title:'Our Vision',title_si:'අපගේ දැක්ම',body:'To inspire future engineers through knowledge, creativity and innovation.',body_si:'දැනුම, නිර්මාණශීලීත්වය සහ නවෝත්පාදනය තුළින් අනාගත ඉංජිනේරුවන් දිරිමත් කිරීම.'},
 mission:{page:'about',size:'m',style:'panel',icon:'🎯',group_name:'About Us',title:'Our Mission',title_si:'අපගේ මෙහෙවර',body:'To provide quality technical education and practical engineering knowledge.',body_si:'ගුණාත්මක තාක්ෂණික අධ්‍යාපනය සහ ප්‍රායෝගික ඉංජිනේරු දැනුම ලබාදීම.'},
 facilities:{page:'home',size:'m',style:'card',icon:'⚙️',group_name:'Facilities',title:'Our Facilities',title_si:'අපගේ පහසුකම්',body:'Explore our workshops, laboratories and engineering facilities.',body_si:'අපගේ වැඩමුළු, රසායනාගාර සහ ඉංජිනේරු පහසුකම්.'},
 services:{page:'home',size:'m',style:'card',icon:'🛠️',group_name:'Services',title:'Our Services',title_si:'අපගේ සේවාවන්',body:'Discover the services and learning opportunities available to students.',body_si:'සිසුන්ට ලබාගත හැකි සේවාවන් සහ ඉගෙනුම් අවස්ථා.'}
};

function adminBlocks(){
 const e=S.blocks.find(x=>x.id===editBlk)||{};
 const sel=(nm,o,cur)=>`<select name="${nm}">${Object.entries(o).map(([k,v])=>`<option value="${k}" ${cur===k?'selected':''}>${v}</option>`).join('')}</select>`;
 const form=`<form id="bk" class="card">
  <h4 style="margin-top:0">${e.id?'Edit box':'Add a new box'}</h4>
  <label>Ready-made template<select id="bk-template"><option value="">Choose a template (optional)</option><option value="vision">Vision</option><option value="mission">Mission</option><option value="facilities">Facilities</option><option value="services">Services</option></select></label>
  <div class="row"><label>Show on${sel('page',PAGES,e.page||'home')}</label><label>Width${sel('size',SIZES,e.size||'m')}</label></div>
  <div class="row"><label>Style${sel('style',STYLES,e.style||'card')}</label><label>Emoji icon (optional)<input name="icon" maxlength="8" value="${esc(e.icon||'')}"></label></div>
  <label>Content group (optional)<input name="group_name" maxlength="100" placeholder="e.g. About Us, Facilities" value="${esc(e.group_name||'')}"></label>
  <div class="row"><label>Title (English)<input name="title" maxlength="120" value="${esc(e.title||'')}"></label><label>මාතෘකාව (සිංහල)<input name="title_si" maxlength="120" value="${esc(e.title_si||'')}"></label></div>
  <div class="row"><label>Text (English)<textarea name="body" rows="4" maxlength="1500">${esc(e.body||'')}</textarea></label><label>විස්තරය (සිංහල)<textarea name="body_si" rows="4" maxlength="1500">${esc(e.body_si||'')}</textarea></label></div>
  ${e.image_url?`<img class="thumb" style="width:140px;height:90px" src="${esc(e.image_url)}" alt=""><p><label><input type="checkbox" name="rmimg" value="1">Remove current image</label></p>`:''}
  <label>${e.image_url?'Replace image':'Image (optional)'} – JPG or PNG, max 5 MB<input type="file" name="image" accept=".jpg,.jpeg,.png,image/jpeg,image/png"></label>
  <label><input type="checkbox" name="is_published" ${e.is_published!==false?'checked':''}> Publish this box (untick to hide it)</label>
  <button>${e.id?'Save changes':'Add box'}</button> ${e.id?'<button type="button" class="dk" data-act="bcanc">Cancel</button>':''} <span id="st"></span>
 </form>
 <div class="card"><h3 class="sec">Live preview</h3><div id="bk-preview">${blockCard(e)}</div></div>`;
 const list=[...S.blocks].sort((a,b)=>a.page===b.page?(a.sort_order||0)-(b.sort_order||0):a.page.localeCompare(b.page));
 return form+`<h3 class="sec">All boxes</h3><p class="mut">Drag a box to reorder boxes on the same page, or use the arrow buttons.</p><div class="list">${list.map(x=>`<div class="card note" draggable="true" data-drag-block="${x.id}" style="cursor:grab"><div class="bk-left">${x.image_url?`<img class="thumb" src="${esc(x.image_url)}" alt="">`:''}<div><h4>${esc(x.title||'(no title)')}</h4><span class="mut">${esc(PAGES[x.page]||x.page)} · ${esc(SIZES[x.size]||x.size)} · ${x.style==='panel'?'Panel':'Card'} · Group: ${esc(x.group_name||'None')}</span><p class="mut" style="margin:4px 0">${x.is_published===false?'Hidden':'Published'}</p></div></div><div class="acts"><button class="s dk" data-act="bup" data-v="${x.id}" aria-label="Move up">↑</button><button class="s dk" data-act="bdn" data-v="${x.id}" aria-label="Move down">↓</button><button class="s" data-act="btoggle" data-v="${x.id}">${x.is_published===false?'Publish':'Hide'}</button><button class="s" data-act="bedit" data-v="${x.id}">Edit</button><button class="s d" data-act="bdel" data-v="${x.id}">Delete</button></div></div>`).join('')||'<p class="mut">No boxes yet. Add one above.</p>'}</div>`
}

function updateBlockPreview(){
 const f=$('#bk'),preview=$('#bk-preview');
 if(!f||!preview)return;
 const v=Object.fromEntries(new FormData(f));
 const current=S.blocks.find(x=>x.id===editBlk);
 preview.innerHTML=blockCard({title:v.title,title_si:v.title_si,body:v.body,body_si:v.body_si,icon:v.icon,size:v.size,style:v.style,image_url:current?.image_url||''});
}

app.addEventListener('change',e=>{
 if(e.target.id==='bk-template'){
  const f=$('#bk'),t=BLOCK_TEMPLATES[e.target.value];
  if(!f||!t)return;
  Object.entries(t).forEach(([key,value])=>{if(f.elements.namedItem(key))f.elements.namedItem(key).value=value;});
  updateBlockPreview();
 }
});
app.addEventListener('input',e=>{if(e.target.closest('#bk'))updateBlockPreview();});

let draggedBlockId=null;
app.addEventListener('dragstart',e=>{
 const item=e.target.closest('[data-drag-block]');
 if(!item)return;
 draggedBlockId=item.dataset.dragBlock;
 if(e.dataTransfer){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',draggedBlockId);}
});
app.addEventListener('dragover',e=>{if(e.target.closest('[data-drag-block]'))e.preventDefault();});
app.addEventListener('drop',async e=>{
 const target=e.target.closest('[data-drag-block]');
 if(!target||!draggedBlockId)return;
 e.preventDefault();
 const from=S.blocks.find(x=>String(x.id)===String(draggedBlockId));
 const to=S.blocks.find(x=>String(x.id)===String(target.dataset.dragBlock));
 draggedBlockId=null;
 if(!from||!to||from.id===to.id)return;
 if(from.page!==to.page){alert('Drag and drop works between boxes on the same page only.');return;}
 const list=S.blocks.filter(x=>x.page===from.page).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
 const oldIndex=list.findIndex(x=>x.id===from.id),newIndex=list.findIndex(x=>x.id===to.id);
 list.splice(oldIndex,1);list.splice(newIndex,0,from);
 const results=await Promise.all(list.map((x,i)=>sb.from('blocks').update({sort_order:i}).eq('id',x.id)));
 const bad=results.find(r=>r.error);
 if(bad){alert(bad.error.message);return;}
 await done();
});
app.addEventListener('dragend',()=>{draggedBlockId=null;});
async function admin(){
 const{data:{session}}=await sb.auth.getSession();if(!session){location.hash='#/admin-login';return''}
 const{data:a,error:ae}=await sb.from('admins').select('user_id').eq('user_id',session.user.id).maybeSingle();
 if(!a)return`<section class="wrap"><h2>Admin</h2><p class="err">${ae?esc('Database error: '+ae.message):esc('Your account ('+(session.user.user_metadata?.username||session.user.email)+') is not an admin.')}</p><button class="dk" data-act="out">Log out</button></section>`
 const{data:lv}=await sb.auth.mfa.getAuthenticatorAssuranceLevel();
 if(lv&&lv.currentLevel!=='aal2')return await mfaScreen(lv);
 const names={files:'Folders & Notes',blocks:'Content boxes',brand:'Logo & Name',notices:'Notices',messages:'Messages',visitors:'Visitors',site:'Site texts'};
 const tabs=Object.entries(names).map(([k,v])=>`<button class="tab ${tab===k?'on':''}" data-act="tab" data-v="${k}">${v}</button>`).join('');
 let b='';
 if(tab==='files')b=adminFiles();
 if(tab==='blocks')b=adminBlocks();
 if(tab==='brand')b=adminBrand();
 if(tab==='visitors'){await loadStats();const{data:us,error:ue}=await sb.rpc('admin_users');const t=stats||{total:0,unique:0,today:0,users:0};
  b=`<div class="stats">${[['Total visits',t.total],['Visits today',t.today],['Unique visitors',t.unique],['Registered users',t.users]].map(([k,n])=>`<div class="card stat"><b>${n}</b><span class="mut">${k}</span></div>`).join('')}</div>${ue?`<p class="err">${esc(ue.message)}</p>`:''}<h3 class="sec">Registered users</h3><div class="list">${(us||[]).map(x=>`<div class="card note"><div><h4>${esc(x.username)}</h4><span class="mut">Joined ${fmt(x.created_at)} · ${x.visits} visits${x.last_visit?' · last '+fmt(x.last_visit):''}</span></div></div>`).join('')||`<p class="mut">${u('none')}</p>`}</div>`}
 if(tab==='notices')b=`<form id="nt" class="card"><label>Title<input name="title" required maxlength="160"></label><label>Notice<textarea name="body" rows="3" required maxlength="1500"></textarea></label><button>Publish notice</button></form><div class="list" style="margin-top:18px">${S.notices.map(n=>`<div class="card note"><div><h4>${esc(n.title)}</h4><p class="mut" style="margin:0">${esc(n.body)}</p></div><div class="acts"><button class="s" data-act="ednt" data-v="${n.id}">Edit</button><button class="s d" data-act="delnt" data-v="${n.id}">Delete</button></div></div>`).join('')}</div>`;
 if(tab==='messages'){const m=await get('messages','created_at',0);b=`<div class="list">${m.map(x=>`<div class="card note"><div><h4>${esc(x.name)} · ${esc(x.email)}</h4><p style="margin:0">${esc(x.message)}</p><span class="mut">${fmt(x.created_at)}</span></div><button class="s d" data-act="delm" data-v="${x.id}">Delete</button></div>`).join('')||`<p class="mut">${u('none')}</p>`}</div>`}
 if(tab==='site')b=`<form id="sf"><p class="mut">Change any text on the site (English and Sinhala). Leave a box empty to use the default.</p><div class="list">${Object.keys(DEF).filter(k=>!HIDDEN.includes(k)).map(k=>{const r=S.settings[k]||{},inp=l=>LONG.includes(k)?`<textarea name="${k}_${l}" rows="3">${esc(r[l]||'')}</textarea>`:`<input name="${k}_${l}" value="${esc(r[l]||'')}">`;
  return`<div class="card"><b>${k}</b><div class="row"><label>English${inp('en')}</label><label>සිංහල${inp('si')}</label></div></div>`}).join('')}
 <div class="card"><b>About page image</b><p class="mut">Upload a JPG or PNG image (maximum 5 MB). The new image will appear on the About page after saving.</p><label>Choose image<input type="file" name="aboutImage" accept=".jpg,.jpeg,.png,image/jpeg,image/png"></label>${S.settings.about_image?.en?`<p class="mut">Current image is saved. Upload another image to replace it.</p>`:''}</div>
 <div class="card"><b>Course section image</b><p class="mut">Upload an image for the Course Title / Description section (JPG or PNG, maximum 5 MB).</p>
 ${S.settings.course_image?.en?`<img class="thumb" style="width:180px;height:110px;object-fit:cover;object-position:${esc(S.settings.course_image_position?.en||'center center')}" src="${esc(S.settings.course_image.en)}" alt="Current course image"><p class="mut">Current course image is saved.</p>`:''}
 <label>Choose course image<input type="file" name="courseImage" accept=".jpg,.jpeg,.png,image/jpeg,image/png"></label>
 <label>Image position<select name="coursePosition">${['center center','center top','center bottom','left center','right center','left top','right top','left bottom','right bottom'].map(p=>`<option value="${p}" ${(S.settings.course_image_position?.en||'center center')===p?'selected':''}>${p}</option>`).join('')}</select></label>
 </div></div><p><button>Save all texts</button> <span id="st"></span></p></form>`;
 return`<section class="wrap"><div class="note"><h2>Admin dashboard</h2><button class="dk" data-act="out">Sign out</button></div><div class="tabs">${tabs}</div>${b}</section>`
}

/* ---- Logo & Name tab ---- */
function adminBrand(){
 const logo=S.settings.logo_image?.en,n=S.settings.site_name||{},t=S.settings.site_tagline,
  tagEn=t?t.en:DEF.site_tagline.en,tagSi=t?t.si:'';
 return`<form id="bf" class="card">
  <h3 class="sec" style="margin-top:0">Logo</h3>
  ${logo?`<img class="logo-prev" src="${esc(logo)}" alt="Current logo"><button type="button" class="s d" data-act="rmlogo">Remove logo</button>`:`<p class="mut">No logo yet. The header shows only the name.</p>`}
  <label style="display:block;margin-top:10px">${logo?'Replace logo':'Upload logo'} (JPG or PNG, max 2 MB)<input type="file" name="logo" accept=".jpg,.jpeg,.png,image/jpeg,image/png"></label>
  <h3 class="sec">Site name</h3>
  <div class="row"><label>English<input name="name_en" maxlength="80" value="${esc(n.en||DEF.site_name.en)}"></label><label>සිංහල<input name="name_si" maxlength="80" value="${esc(n.si||'')}"></label></div>
  <h3 class="sec">Line under the name</h3>
  <p class="mut">Shown in small text below the name. Clear both boxes and save to hide it.</p>
  <div class="row"><label>English<input name="tag_en" maxlength="80" value="${esc(tagEn)}"></label><label>සිංහල<input name="tag_si" maxlength="80" value="${esc(tagSi)}"></label></div>
  <button>Save</button> <span id="st"></span></form>`
}

/* ---- Content boxes ---- */
const BLOCK_TEMPLATES={
 vision:{page:'about',size:'m',style:'panel',icon:'🌟',group_name:'About Us',title:'Our Vision',title_si:'අපගේ දැක්ම',body:'To inspire future engineers through knowledge, creativity and innovation.',body_si:'දැනුම, නිර්මාණශීලීත්වය සහ නවෝත්පාදනය තුළින් අනාගත ඉංජිනේරුවන් දිරිමත් කිරීම.'},
 mission:{page:'about',size:'m',style:'panel',icon:'🎯',group_name:'About Us',title:'Our Mission',title_si:'අපගේ මෙහෙවර',body:'To provide quality technical education and practical engineering knowledge.',body_si:'ගුණාත්මක තාක්ෂණික අධ්‍යාපනය සහ ප්‍රායෝගික ඉංජිනේරු දැනුම ලබාදීම.'},
 facilities:{page:'home',size:'m',style:'card',icon:'⚙️',group_name:'Facilities',title:'Our Facilities',title_si:'අපගේ පහසුකම්',body:'Explore our workshops, laboratories and engineering facilities.',body_si:'අපගේ වැඩමුළු, රසායනාගාර සහ ඉංජිනේරු පහසුකම්.'},
 services:{page:'home',size:'m',style:'card',icon:'🛠️',group_name:'Services',title:'Our Services',title_si:'අපගේ සේවාවන්',body:'Discover the services and learning opportunities available to students.',body_si:'සිසුන්ට ලබාගත හැකි සේවාවන් සහ ඉගෙනුම් අවස්ථා.'}
};

function adminBlocks(){
 const e=S.blocks.find(x=>x.id===editBlk)||{};
 const sel=(nm,o,cur)=>`<select name="${nm}">${Object.entries(o).map(([k,v])=>`<option value="${k}" ${cur===k?'selected':''}>${v}</option>`).join('')}</select>`;
 const form=`<form id="bk" class="card">
  <h4 style="margin-top:0">${e.id?'Edit box':'Add a new box'}</h4>
  <label>Ready-made template<select id="bk-template"><option value="">Choose a template (optional)</option><option value="vision">Vision</option><option value="mission">Mission</option><option value="facilities">Facilities</option><option value="services">Services</option></select></label>
  <div class="row"><label>Show on${sel('page',PAGES,e.page||'home')}</label><label>Width${sel('size',SIZES,e.size||'m')}</label></div>
  <div class="row"><label>Style${sel('style',STYLES,e.style||'card')}</label><label>Emoji icon (optional)<input name="icon" maxlength="8" value="${esc(e.icon||'')}"></label></div>
  <label>Content group (optional)<input name="group_name" maxlength="100" placeholder="e.g. About Us, Facilities" value="${esc(e.group_name||'')}"></label>
  <div class="row"><label>Title (English)<input name="title" maxlength="120" value="${esc(e.title||'')}"></label><label>මාතෘකාව (සිංහල)<input name="title_si" maxlength="120" value="${esc(e.title_si||'')}"></label></div>
  <div class="row"><label>Text (English)<textarea name="body" rows="4" maxlength="1500">${esc(e.body||'')}</textarea></label><label>විස්තරය (සිංහල)<textarea name="body_si" rows="4" maxlength="1500">${esc(e.body_si||'')}</textarea></label></div>
  ${e.image_url?`<img class="thumb" style="width:140px;height:90px" src="${esc(e.image_url)}" alt=""><p><label><input type="checkbox" name="rmimg" value="1">Remove current image</label></p>`:''}
  <label>${e.image_url?'Replace image':'Image (optional)'} – JPG or PNG, max 5 MB<input type="file" name="image" accept=".jpg,.jpeg,.png,image/jpeg,image/png"></label>
  <label><input type="checkbox" name="is_published" ${e.is_published!==false?'checked':''}> Publish this box (untick to hide it)</label>
  <button>${e.id?'Save changes':'Add box'}</button> ${e.id?'<button type="button" class="dk" data-act="bcanc">Cancel</button>':''} <span id="st"></span>
 </form>
 <div class="card"><h3 class="sec">Live preview</h3><div id="bk-preview">${blockCard(e)}</div></div>`;
 const list=[...S.blocks].sort((a,b)=>a.page===b.page?(a.sort_order||0)-(b.sort_order||0):a.page.localeCompare(b.page));
 return form+`<h3 class="sec">All boxes</h3><p class="mut">Drag a box to reorder boxes on the same page, or use the arrow buttons.</p><div class="list">${list.map(x=>`<div class="card note" draggable="true" data-drag-block="${x.id}" style="cursor:grab"><div class="bk-left">${x.image_url?`<img class="thumb" src="${esc(x.image_url)}" alt="">`:''}<div><h4>${esc(x.title||'(no title)')}</h4><span class="mut">${esc(PAGES[x.page]||x.page)} · ${esc(SIZES[x.size]||x.size)} · ${x.style==='panel'?'Panel':'Card'} · Group: ${esc(x.group_name||'None')}</span><p class="mut" style="margin:4px 0">${x.is_published===false?'Hidden':'Published'}</p></div></div><div class="acts"><button class="s dk" data-act="bup" data-v="${x.id}" aria-label="Move up">↑</button><button class="s dk" data-act="bdn" data-v="${x.id}" aria-label="Move down">↓</button><button class="s" data-act="btoggle" data-v="${x.id}">${x.is_published===false?'Publish':'Hide'}</button><button class="s" data-act="bedit" data-v="${x.id}">Edit</button><button class="s d" data-act="bdel" data-v="${x.id}">Delete</button></div></div>`).join('')||'<p class="mut">No boxes yet. Add one above.</p>'}</div>`
}

function updateBlockPreview(){
 const f=$('#bk'),preview=$('#bk-preview');
 if(!f||!preview)return;
 const v=Object.fromEntries(new FormData(f));
 const current=S.blocks.find(x=>x.id===editBlk);
 preview.innerHTML=blockCard({title:v.title,title_si:v.title_si,body:v.body,body_si:v.body_si,icon:v.icon,size:v.size,style:v.style,image_url:current?.image_url||''});
}

app.addEventListener('change',e=>{
 if(e.target.id==='bk-template'){
  const f=$('#bk'),t=BLOCK_TEMPLATES[e.target.value];
  if(!f||!t)return;
  Object.entries(t).forEach(([key,value])=>{if(f.elements.namedItem(key))f.elements.namedItem(key).value=value;});
  updateBlockPreview();
 }
});
app.addEventListener('input',e=>{if(e.target.closest('#bk'))updateBlockPreview();});

let draggedBlockId=null;
app.addEventListener('dragstart',e=>{
 const item=e.target.closest('[data-drag-block]');
 if(!item)return;
 draggedBlockId=item.dataset.dragBlock;
 if(e.dataTransfer){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',draggedBlockId);}
});
app.addEventListener('dragover',e=>{if(e.target.closest('[data-drag-block]'))e.preventDefault();});
app.addEventListener('drop',async e=>{
 const target=e.target.closest('[data-drag-block]');
 if(!target||!draggedBlockId)return;
 e.preventDefault();
 const from=S.blocks.find(x=>String(x.id)===String(draggedBlockId));
 const to=S.blocks.find(x=>String(x.id)===String(target.dataset.dragBlock));
 draggedBlockId=null;
 if(!from||!to||from.id===to.id)return;
 if(from.page!==to.page){alert('Drag and drop works between boxes on the same page only.');return;}
 const list=S.blocks.filter(x=>x.page===from.page).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
 const oldIndex=list.findIndex(x=>x.id===from.id),newIndex=list.findIndex(x=>x.id===to.id);
 list.splice(oldIndex,1);list.splice(newIndex,0,from);
 const results=await Promise.all(list.map((x,i)=>sb.from('blocks').update({sort_order:i}).eq('id',x.id)));
 const bad=results.find(r=>r.error);
 if(bad){alert(bad.error.message);return;}
 await done();
});
app.addEventListener('dragend',()=>{draggedBlockId=null;});
/* ===== FORMS ===== */
app.addEventListener('submit',async e=>{
 e.preventDefault();
 const f=e.target,st=$('#st'),v=Object.fromEntries(new FormData(f)),say=(m,c='')=>{if(st){st.textContent=m;st.className=c}};

 if(f.id==='cf'){const{error}=await sb.from('messages').insert({name:v.name,email:v.email,message:v.message});error?say('Could not send. Try again.','err'):(f.reset(),say('Message sent. Thank you!','ok'))}
 if(f.id==='lf'){const{error}=await sb.auth.signInWithPassword({email:v.email,password:v.password});error?say(error.message,'err'):(loginMsg='',location.hash='#/admin')}
 if(f.id==='af'){const id=(v.username||'').trim().toUpperCase();if(!USER_FMT.test(id))return say('Enter your Reg No in this format: '+USER_EX,'err');const email=uidEmail(id);
  const{error}=await sb.auth.signInWithPassword({email,password:v.password});if(error)say('Wrong registration number or password.','err')}
 if(f.id==='sg'){const un=(v.username||'').trim().toUpperCase();
  if(!USER_FMT.test(un))return say('Registration number must be in this format: '+USER_EX,'err');
  if(v.password!==v.password2)return say('Passwords do not match.','err');
  say('Creating account…');
  const{data,error}=await sb.auth.signUp({email:uidEmail(un),password:v.password,options:{data:{username:un}}});
  if(error)return say(/registered|exists/i.test(error.message)?'That registration number is already taken.':error.message,'err');
  if(!data.session)say('Account created, but "Confirm email" is still ON in Supabase. Turn it off, then log in.','err')
 }
 if(f.id==='mf'){const code=(v.code||'').replace(/\s/g,'');
  const{data:ch,error:e1}=await sb.auth.mfa.challenge({factorId:mfaFactor});if(e1)return say(e1.message,'err');
  const{error:e2}=await sb.auth.mfa.verify({factorId:mfaFactor,challengeId:ch.id,code});if(e2)return say('Wrong code. Try again.','err');
  route()
 }
 if(f.id==='nt'){if(!fail((await sb.from('notices').insert({title:v.title,body:v.body})).error))done()}
 if(f.id==='ff'){if(!fail((await sb.from('folders').insert({name:v.name.trim(),year:adm.year,parent_id:adm.fid})).error))done()}

 /* ---- logo + name ---- */
 if(f.id==='bf'){
  const rows=[{key:'site_name',en:(v.name_en||'').trim(),si:(v.name_si||'').trim()},{key:'site_tagline',en:(v.tag_en||'').trim(),si:(v.tag_si||'').trim()}];
  const file=f.logo.files[0];let newPath='';
  if(file){const er=await imgErr(file,2);if(er)return say(er,'err');
   say('Uploading logo…');newPath=`site/logo-${crypto.randomUUID()}.${ext(file.name)}`;
   const up=await sb.storage.from('notes').upload(newPath,file,{contentType:file.type});if(up.error)return say(up.error.message,'err');
   rows.push({key:'logo_image',en:pub(newPath),si:''})
  }
  const old=file?pathOf(S.settings.logo_image?.en):'';
  const{error}=await sb.from('settings').upsert(rows);
  if(error){if(newPath)await sb.storage.from('notes').remove([newPath]);return say(error.message,'err')}
  if(old)await sb.storage.from('notes').remove([old]);
  await load();chrome();route()
 }

 /* ---- content box ---- */
 if(f.id==='bk'){
  const ed=S.blocks.find(x=>x.id===editBlk);
  if(!(v.title||'').trim()&&!(v.body||'').trim()&&!f.image.files[0]&&!(ed&&ed.image_url&&!v.rmimg))return say('Add a title, text or an image.','err');

  const row={
   page:v.page,size:v.size,style:v.style||'card',icon:(v.icon||'').trim(),
   group_name:(v.group_name||'').trim(),
   is_published:!!f.elements.namedItem('is_published').checked,
   title:(v.title||'').trim(),title_si:(v.title_si||'').trim(),
   body:(v.body||'').trim(),body_si:(v.body_si||'').trim()
  };

  if(!ed)row.sort_order=Math.max(-1,...S.blocks.filter(x=>x.page===v.page).map(x=>x.sort_order))+1;
  const file=f.image.files[0];let newPath='';
  if(file){const er=await imgErr(file,5);if(er)return say(er,'err');
   say('Uploading image…');newPath=`blocks/${crypto.randomUUID()}.${ext(file.name)}`;
   const up=await sb.storage.from('notes').upload(newPath,file,{contentType:file.type});if(up.error)return say(up.error.message,'err');
   row.image_url=pub(newPath);row.image_path=newPath
  }
  else if(ed&&v.rmimg){row.image_url=null;row.image_path=null}

  const r=ed?await sb.from('blocks').update(row).eq('id',ed.id):await sb.from('blocks').insert(row);
  if(r.error){if(newPath)await sb.storage.from('notes').remove([newPath]);return say(r.error.message,'err')}
  if(ed&&(file||v.rmimg)){const p=ed.image_path||pathOf(ed.image_url);if(p)await sb.storage.from('notes').remove([p])}
  editBlk=null;done()
 }

 /* ---- site texts + images ---- */
 if(f.id==='sf'){
  const rows=Object.keys(DEF).filter(k=>!HIDDEN.includes(k)).map(k=>({key:k,en:(v[k+'_en']||'').trim(),si:(v[k+'_si']||'').trim()}));
  const imageFile=f.aboutImage.files[0];
  const courseImageFile=f.courseImage.files[0];
  const coursePosition=v.coursePosition||'center center';
  let aboutPath='',coursePath='';

  if(imageFile){
   const er=await imgErr(imageFile,5);if(er)return say(er,'err');
   say('Uploading About image…');aboutPath=`site/about-image-${crypto.randomUUID()}.${ext(imageFile.name)}`;
   const up=await sb.storage.from('notes').upload(aboutPath,imageFile,{contentType:imageFile.type});
   if(up.error)return say(up.error.message,'err');
   rows.push({key:'about_image',en:pub(aboutPath),si:''});
  }

  if(courseImageFile){
   const er=await imgErr(courseImageFile,5);if(er){if(aboutPath)await sb.storage.from('notes').remove([aboutPath]);return say(er,'err')}
   say('Uploading course image…');coursePath=`site/course-image-${crypto.randomUUID()}.${ext(courseImageFile.name)}`;
   const up=await sb.storage.from('notes').upload(coursePath,courseImageFile,{contentType:courseImageFile.type});
   if(up.error){if(aboutPath)await sb.storage.from('notes').remove([aboutPath]);return say(up.error.message,'err')}
   rows.push({key:'course_image',en:pub(coursePath),si:''});
  }

  rows.push({key:'course_image_position',en:coursePosition,si:''});

  const oldAbout=imageFile?pathOf(S.settings.about_image?.en):'';
  const oldCourse=courseImageFile?pathOf(S.settings.course_image?.en):'';

  const{error}=await sb.from('settings').upsert(rows);
  if(error){
   const paths=[aboutPath,coursePath].filter(Boolean);
   if(paths.length)await sb.storage.from('notes').remove(paths);
   return say(error.message,'err');
  }
  const oldPaths=[oldAbout,oldCourse].filter(Boolean);
  if(oldPaths.length)await sb.storage.from('notes').remove(oldPaths);
  await load();chrome();route();
  say('Saved ✔','ok');
 }

 if(f.id==='nf'){
  const files=[...f.file.files],ed=S.notes.find(n=>n.id===editId),fid=v.folder_id?+v.folder_id:null;
  if(!ed&&!files.length)return say('Select a file.','err');
  const list=files.length?files:[null];
  for(const file of list){
   const row={year:adm.year,folder_id:fid,subject:fid?folder(fid).name:'General',description:v.description.trim()};
   row.title=(files.length>1||!v.title.trim())&&file?file.name.replace(/\.[^.]+$/,''):(v.title.trim()||ed?.title||'');
   if(file){const x=ext(file.name);
    if(!MAGIC[x])return say(`${file.name}: type not allowed.`,'err');if(file.size>MAX)return say(`${file.name}: exceeds 20 MB.`,'err');
    if(!await magicOk(file,x))return say(`${file.name}: content does not match extension.`,'err');
    say('Uploading '+file.name+'…');const path=`${adm.year}/${crypto.randomUUID()}.${x}`,up=await sb.storage.from('notes').upload(path,file,{contentType:file.type||undefined});
    if(up.error)return say(up.error.message,'err');
    row.file_path=path;row.file_name=file.name
   }
   const r=ed?await sb.from('notes').update(row).eq('id',ed.id):await sb.from('notes').insert(row);
   if(r.error){if(row.file_path)await sb.storage.from('notes').remove([row.file_path]);return say(r.error.message,'err')}
   if(file&&ed&&ed.file_path)await sb.storage.from('notes').remove([ed.file_path])
  }
  editId=null;done()
 }
});

/* ===== FILE PREVIEW ===== */
function previewBody(n){const x=ext(n.file_path),src=pub(n.file_path);
 if(x==='pdf')return`<iframe src="${esc(src)}" title="${esc(n.title)}"></iframe>`;
 if(['png','jpg','jpeg'].includes(x))return`<div class="pimg"><img src="${esc(src)}" alt="${esc(n.title)}"></div>`;
 if(['doc','docx','ppt','pptx','xls','xlsx'].includes(x))return`<iframe src="https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(src)}" title="${esc(n.title)}"></iframe>`;
 return`<p class="pmsg">No preview for this file type. Please download it.</p>`
}
function openPreview(id){const n=S.notes.find(x=>x.id==id);if(!n||!n.file_path)return;closePreview();
 const m=document.createElement('div');m.id='pv';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
 m.innerHTML=`<div class="pbox"><div class="phead"><b>${esc(n.title)}</b><span class="acts"><a class="btn s" target="_blank" rel="noopener" href="${esc(pub(n.file_path))}">↗ Open</a><a class="btn alt s" href="${esc(pub(n.file_path))}" download>${u('dl')}</a><button class="s d" data-act="pvx" aria-label="Close">✕</button></span></div><div class="pbody">${previewBody(n)}</div></div>`;
 document.body.appendChild(m);document.body.style.overflow='hidden';m.querySelector('[data-act=pvx]').focus()
}
function closePreview(){const m=$('#pv');if(m)m.remove();document.body.style.overflow=''}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');
 if(el&&el.dataset.act==='pv'){e.preventDefault();openPreview(el.dataset.v)}
 else if((el&&el.dataset.act==='pvx')||e.target.id==='pv')closePreview()
});
addEventListener('keydown',e=>{if(e.key==='Escape')closePreview()});

/* ===== ROUTER ===== */
app.addEventListener('input',e=>{if(e.target.id!=='q')return;const k=e.target.value.toLowerCase();app.querySelectorAll('[data-s]').forEach(x=>x.hidden=!x.dataset.s.includes(k))});
document.addEventListener('click',e=>{if(e.target.id==='lg'){lang=lang==='en'?'si':'en';localStorage.setItem('lang',lang);chrome();route()}else if(e.target.id==='lo'){location.hash='#/';sb.auth.signOut()}});
async function route(){closePreview();if(!sb)return;const[p='',a,b]=location.hash.slice(2).split('/');
 const pages={'':home,about,notes:()=>notesPage(a,b),notices:noticesPage,contact,'admin-login':home,admin};
 if(!SESSION){app.innerHTML=authPage();scrollTo(0,0);return}
 app.innerHTML='<div class="wrap mut">…</div>';app.innerHTML=await(pages[p]||home)();scrollTo(0,0)
}
addEventListener('hashchange',route);
(async()=>{
 chrome();
 if(!sb){app.innerHTML=`<section class="wrap"><h2>Setup needed</h2><p class="err">${esc(cfgErr)}</p><p class="mut">Open app.js, find the line starting with <b>const CFG=</b> and paste your Supabase Project URL and Publishable key.</p></section>`;return}
 await load();SESSION=(await sb.auth.getSession()).data.session;
 sb.auth.onAuthStateChange((ev,ns)=>{if((ns?.user?.id||null)===(SESSION?.user?.id||null))return;SESSION=ns;sessionStorage.removeItem('visited');
  setTimeout(async()=>{await checkAdmin();await recordVisit();await loadStats();chrome();route()},0)});
 await checkAdmin();await recordVisit();await loadStats();chrome();route()
})();

/* ===== ADMIN AUTO LOG-OUT ===== */
let lastAct=Date.now();
['click','keydown','mousemove','touchstart'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now()},{passive:true}));
setInterval(()=>{if(sb&&ISADMIN&&Date.now()-lastAct>20*60*1000){ISADMIN=false;sb.auth.signOut()}},30000);
