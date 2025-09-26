

/* ---------- Utility ---------- */
function activateStep(id){
  document.querySelectorAll('section.step').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}
function capitalize(s){ return s ? s.charAt(0).toUpperCase()+s.slice(1) : s; }

/* Attempt to warn if 3D model fails to load */
const mv = document.getElementById('tuktuk3D');
if(mv){
  mv.addEventListener('error', () => {
    console.warn('Could not load TukTuk.glb. Ensure the file is in the same folder as this HTML and the name matches.');
  });
}

// helper to bind an input to a material
async function bindTextureInput(inputId, materialName) {
  const input = document.getElementById(inputId);
  if (!input) return;

  input.addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);

    await viewer.updateComplete;
    const mat = viewer.model?.materials.find(m => m.name === materialName);
    if (mat) {
      const tex = await viewer.createTexture(url);
      mat.pbrMetallicRoughness.baseColorTexture.setTexture(tex);
      mat.pbrMetallicRoughness.setBaseColorFactor([1,1,1,1]);
    } else {
      console.warn(`Material ${materialName} not found`);
    }
  });
}

// bind each input
bindTextureInput('uploadAds1', 'ads1');
bindTextureInput('uploadAds2', 'ads2');
bindTextureInput('uploadAds3', 'ads3');

// clear all ad textures
const clearBtn = document.getElementById('clearArt');
if (clearBtn) {
  clearBtn.addEventListener('click', async () => {
    await viewer.updateComplete;
    ['ads1', 'ads2', 'ads3'].forEach(name => {
      const mat = viewer.model?.materials.find(m => m.name === name);
      if (mat) {
        mat.pbrMetallicRoughness.baseColorTexture.setTexture(null);
        mat.pbrMetallicRoughness.setBaseColorFactor([1,1,1,1]);
      }
    });
  });
}

/* ---------- Step 1: Interests ---------- */
const INTERESTS = ['Movies','Food','Clothes','Music','Tech','Sports','Beauty','Gaming','Travel','Books','Pets','Fitness'];
const choicesWrap = document.getElementById('choices');
const toStep2Btn = document.getElementById('toStep2');
const resetInterestsBtn = document.getElementById('resetInterests');
let selectedInterests = [];

INTERESTS.forEach(n=>{
  const el=document.createElement('div');
  el.className='card'; el.textContent=n; el.dataset.name=n;
  el.addEventListener('click',()=>{
    if(el.classList.contains('active')){
      el.classList.remove('active');
      selectedInterests = selectedInterests.filter(x=>x!==n);
    }else if(selectedInterests.length<3){
      el.classList.add('active');
      selectedInterests.push(n);
    }
    toStep2Btn.classList.toggle('hide', selectedInterests.length!==3);
  });
  choicesWrap.appendChild(el);
});

resetInterestsBtn.addEventListener('click', ()=>{
  selectedInterests=[];
  document.querySelectorAll('#choices .card').forEach(c=>c.classList.remove('active'));
  toStep2Btn.classList.add('hide');
});
toStep2Btn.addEventListener('click', ()=> activateStep('step2'));

/* ---------- Step 2: District (50) ---------- */
const DISTRICTS = [
 'Phra Nakhon','Dusit','Nong Chok','Bang Rak','Bang Khen','Bang Kapi','Pathum Wan','Pom Prap Sattru Phai',
 'Phaya Thai','Thon Buri','Bangkok Yai','Huai Khwang','Khlong San','Taling Chan','Bangkok Noi','Bang Khun Thian',
 'Phasi Charoen','Nong Khaem','Rat Burana','Bang Phlat','Din Daeng','Bueng Kum','Sathon','Bang Sue','Chatuchak',
 'Bang Kho Laem','Prawet','Khlong Toei','Suan Luang','Chom Thong','Don Mueang','Ratchathewi','Lat Phrao','Watthana',
 'Bang Khae','Lak Si','Sai Mai','Khan Na Yao','Saphan Sung','Wang Thonglang','Khlong Sam Wa','Bang Na',
 'Thawi Watthana','Thung Khru','Bang Bon','Lat Krabang','Yan Nawa','Samphanthawong','Phra Khanong','Min Buri'
];
const districtsWrap = document.getElementById('districts');
const toStep3Btn = document.getElementById('toStep3');
document.getElementById('backTo1').addEventListener('click', ()=> activateStep('step1'));
let selectedDistrict=null;

DISTRICTS.forEach(d=>{
  const el=document.createElement('div'); el.className='card'; el.textContent=d;
  el.addEventListener('click',()=>{
    document.querySelectorAll('#districts .card').forEach(c=>c.classList.remove('active'));
    el.classList.add('active'); selectedDistrict=d; toStep3Btn.classList.remove('hide');
  });
  districtsWrap.appendChild(el);
});
toStep3Btn.addEventListener('click', ()=> activateStep('step3'));

/* ---------- Step 3: Ad Topics + Sub-items ---------- */
const AD_TOPICS = {
  "Food & Beverage": [
    "Thai Food","Japanese Food","Fast Food Chains","Street Food Vendors",
    "Coffee Shops","Bubble Tea / Milk Tea","Juice & Smoothies","Alcohol & Bars"
  ],
  "Fashion & Lifestyle": [
    "Clothes (Casual, Luxury, Streetwear)","Shoes & Sneakers","Cosmetics & Beauty Products",
    "Jewelry & Accessories","Fitness & Sportswear"
  ],
  "Services": [
    "Barber Shop / Salon","Spa & Massage","Delivery Services","Ride-Hailing Apps",
    "Mobile Applications","Financial Services"
  ],
  "Entertainment": [
    "Movies & Streaming","Gaming (PC, Console, Mobile)","Concerts & Events","Nightclubs & Pubs"
  ],
  "Technology & Gadgets": [
    "Smartphones","Laptops & Tablets","Smart Home Devices","E-commerce Platforms"
  ],
  "Travel & Leisure": [
    "Airlines","Hotels","Tours & Activities","Theme Parks"
  ]
};

const adTypesWrap=document.getElementById('adTypes');
const subTypeWrap=document.getElementById('subTypeWrap');
const toStep4Btn=document.getElementById('toStep4');
document.getElementById('backTo2').addEventListener('click', ()=> activateStep('step2'));
let selectedAdCategory=null, selectedAdSubItem=null;

Object.entries(AD_TOPICS).forEach(([cat,items])=>{
  const el=document.createElement('div');
  el.className='card';
  el.innerHTML=`<strong>${cat}</strong><br><small>${items.slice(0,3).join(", ")}…</small>`;
  el.addEventListener('click',()=>{
    document.querySelectorAll('#adTypes .card').forEach(c=>c.classList.remove('active'));
    el.classList.add('active');
    selectedAdCategory=cat; selectedAdSubItem=null;
    toStep4Btn.classList.add('hide');
    renderSubTypes(cat);
  });
  adTypesWrap.appendChild(el);
});

function renderSubTypes(category){
  subTypeWrap.innerHTML='';
  AD_TOPICS[category].forEach(item=>{
    const s=document.createElement('div');
    s.className='card';
    s.textContent=item;
    s.addEventListener('click',()=>{
      document.querySelectorAll('#subTypeWrap .card').forEach(x=>x.classList.remove('active'));
      s.classList.add('active');
      selectedAdSubItem=item;
      toStep4Btn.classList.remove('hide');
    });
    subTypeWrap.appendChild(s);
  });
}

toStep4Btn.addEventListener('click', ()=> { activateStep('app'); personalizeUI(); });

/* ---------- Main App Personalization + Logic ---------- */
const prefBar = document.getElementById('prefBar');
const AREAS = [
  {name:'Chatuchak', baseMatch:72, price:'2,300 THB/mo'},
  {name:'Sathon', baseMatch:64, price:'2,600 THB/mo'},
  {name:'Phaya Thai', baseMatch:58, price:'2,200 THB/mo'},
  {name:'Bang Kapi', baseMatch:81, price:'2,100 THB/mo'},
  {name:'Lat Krabang', baseMatch:54, price:'1,900 THB/mo'},
  {name:'Bangkok Noi', baseMatch:67, price:'2,000 THB/mo'}
];
let currentArea=null, currentElevation='side';

function personalizeUI(){
  // Show chosen prefs
  prefBar.innerHTML='';
  selectedInterests.forEach(i=>{
    const p=document.createElement('span'); p.className='pill'; p.textContent='Interest: '+i; prefBar.appendChild(p);
  });
  if(selectedDistrict){ const p=document.createElement('span'); p.className='pill'; p.textContent='District: '+selectedDistrict; prefBar.appendChild(p); }
  if(selectedAdCategory){
    const p=document.createElement('span'); p.className='pill'; p.textContent='Ad: '+selectedAdCategory+(selectedAdSubItem?(' — '+selectedAdSubItem):''); prefBar.appendChild(p);
  }

  // Simple matching logic boost
  const boost = mapToArea(selectedDistrict, selectedAdCategory, selectedAdSubItem);
  AREAS.forEach(a=> a.match = a.baseMatch + (a.name===boost ? 18 : 0));
  renderAreaButtons();
}

function mapToArea(district, cat, sub){
  if(cat && cat.includes('Travel')) return 'Lat Krabang';
  if(cat && cat.includes('Technology')) return 'Phaya Thai';
  if(cat && cat.includes('Fashion')) return 'Chatuchak';
  if(cat && cat.includes('Services')) return 'Sathon';
  if(cat && cat.includes('Food')) return 'Bang Kapi';
  if(district && district.includes('Bangkok Noi')) return 'Bangkok Noi';
  return 'Chatuchak';
}

const areasEl=document.getElementById('areas');
function renderAreaButtons(){
  areasEl.innerHTML='';
  AREAS.forEach(a=>{
    const b=document.createElement('button');
    b.className='area-btn';
    b.innerHTML=`<strong>${a.name}</strong><br><small>${a.match}% match · ${a.price}</small>`;
    b.addEventListener('click',()=>selectArea(a.name));
    areasEl.appendChild(b);
  });

  // SVG hover/tooltips
  const svg = document.getElementById('bkk');
  if(svg){
    svg.querySelectorAll('path').forEach(p=>{
      p.addEventListener('mousemove',()=>{
        const r=AREAS.find(x=>x.name===p.dataset.name);
        if(r) document.getElementById('mapTip').textContent = `${r.name} · Match: ${r.match}% · ${r.price}`;
      });
      p.addEventListener('mouseleave',()=> document.getElementById('mapTip').textContent='Hover an area · Match: —');
      p.addEventListener('click',()=> selectArea(p.dataset.name));
    });
  }
}

function selectArea(name){
  currentArea = AREAS.find(a=>a.name===name) || null;
  updateSelection();
}
function updateSelection(){
  const t=document.getElementById('selectionText');
  const areaTxt=currentArea?`${currentArea.name} (${currentArea.match}% match)`:'—';
  const priceTxt=currentArea?currentArea.price:'—';
  t.textContent = `Area: ${areaTxt} · Elevation: ${capitalize(currentElevation)} · Price: ${priceTxt}`;
}

/* Elevation selector */
document.querySelectorAll('.elevation-card').forEach(c=>{
  c.addEventListener('click',()=>{
    document.querySelectorAll('.elevation-card').forEach(x=>x.classList.remove('active'));
    c.classList.add('active'); currentElevation=c.dataset.slot; showOnlySlot(currentElevation); updateSelection();
  });
});
function showOnlySlot(slot){
  ['side','front','back'].forEach(s=>{
    const el=document.getElementById('slot-'+s);
    if(!el) return;
    if(s===slot){ el.style.opacity='1'; el.style.filter='saturate(1.2)'; }
    else{ el.style.opacity='.4'; el.style.filter='grayscale(.7)'; }
  });
}
showOnlySlot('side');

/* Upload ad artwork → apply to all slots */
const imgs={ side:document.getElementById('ad-side'), front:document.getElementById('ad-front'), back:document.getElementById('ad-back') };
const fileInput=document.getElementById('fileInput'), clearArt=document.getElementById('clearArt');
fileInput.addEventListener('change', e=>{
  const f=e.target.files?.[0]; if(!f) return;
  const url=URL.createObjectURL(f);
  Object.values(imgs).forEach(img=>{ if(img){ img.src=url; img.style.display='block'; } });
});
clearArt.addEventListener('click', ()=>{
  fileInput.value=''; Object.values(imgs).forEach(img=>{ if(img){ img.removeAttribute('src'); img.style.display='none'; } });
});

/* Rent + Download */
document.getElementById('rentBtn')?.addEventListener('click',()=> alert('Thanks! We’ll contact you to finalize your TukTuk AdRide booking.'));
document.getElementById('downloadBtn')?.addEventListener('click',()=>{
  const node=document.querySelector('.tuktuk');
  html2canvas(node,{backgroundColor:null}).then(canvas=>{
    const a=document.createElement('a'); a.download='tuktuk-mockup.png'; a.href=canvas.toDataURL(); a.click();
  });
});

/* Initialize */
document.querySelectorAll('#bkk path').forEach(p=>{ if(!p.dataset.name) p.dataset.name='Chatuchak'; });
renderAreaButtons();
