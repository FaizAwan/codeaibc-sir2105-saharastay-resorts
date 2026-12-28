'use strict';
/* SaharaStay Resorts — booking builder (demo prices in SAR) */
const VILLAS = [
  {id:'dune', name:'Dune Pool Villa', desc:'Private plunge pool, shade canopy, cliff view. Sleeps 3.', price:1450, capacity:3, img:'assets/villa-dune.jpg'},
  {id:'canyon', name:'Canyon Suite', desc:'Sandstone suite with terrace over the wadi. Sleeps 2.', price:980, capacity:2, img:'assets/villa-canyon.jpg'},
  {id:'family', name:'Family Residence', desc:'Three bedrooms, big deck and pool for the whole family. Sleeps 6.', price:2600, capacity:6, img:'assets/villa-family.jpg'},
  {id:'tent', name:'Star Tent', desc:'Luxury canvas tent under the Milky Way. Sleeps 2.', price:760, capacity:2, img:'assets/tent-night.jpg'},
];
const EXTRAS = [
  {id:'dinner', name:'Private Desert Dinner', desc:'Lantern-lit dinner on the sand, served just for you.', price:850, unit:'per stay', perGuest:false, img:'assets/dinner.jpg'},
  {id:'camel', name:'Camel Trek at Dawn', desc:'Ride the dunes as the sun rises over AlUla.', price:450, unit:'per guest', perGuest:true, img:'assets/camel.jpg'},
  {id:'stars', name:'Stargazing Night', desc:'Telescope, campfire and an astronomer guide.', price:300, unit:'per stay', perGuest:false, img:'assets/stargazing.jpg'},
];
const RAIL = [
  {kind:'villa', ref:'dune', tag:'Villa · Private pool', name:'Dune Pool Villa', desc:'Your own pool beneath a canvas canopy, cliffs on every side.', price:'SAR 1,450', unit:'/ night', img:'assets/villa-dune.jpg'},
  {kind:'villa', ref:'canyon', tag:'Suite · Terrace', name:'Canyon Suite', desc:'Wake to sandstone towers and coffee on a private terrace.', price:'SAR 980', unit:'/ night', img:'assets/villa-canyon.jpg'},
  {kind:'villa', ref:'family', tag:'Residence · Sleeps 6', name:'Family Residence', desc:'Three bedrooms, a long deck and room for everyone.', price:'SAR 2,600', unit:'/ night', img:'assets/villa-family.jpg'},
  {kind:'villa', ref:'tent', tag:'Tent · Milky Way', name:'Star Tent', desc:'Canvas, lanterns and the clearest sky in Arabia.', price:'SAR 760', unit:'/ night', img:'assets/tent-night.jpg'},
  {kind:'extra', ref:'camel', tag:'Experience · Dawn', name:'Camel Trek at Dawn', desc:'A silent caravan over golden dunes at first light.', price:'SAR 450', unit:'/ guest', img:'assets/camel.jpg'},
  {kind:'extra', ref:'dinner', tag:'Experience · Evening', name:'Dinner on the Sand', desc:'A private table, lanterns and the desert to yourselves.', price:'SAR 850', unit:'/ stay', img:'assets/dinner.jpg'},
];
const EXTRA_GUEST_FEE = 250;   // SAR per extra guest per night (rate includes 2)
const LONG_STAY_NIGHTS = 4;    // 10% off villa subtotal from 4 nights
const LONG_STAY_OFF = 0.10;
const WA = '923012481127';

const state = { villaId:'dune', guests:2, extras:new Set() };
const $ = s => document.querySelector(s);
const sar = n => 'SAR ' + Math.round(n).toLocaleString('en-US');
const villa = () => VILLAS.find(v => v.id === state.villaId);

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

/* ---------- Nav ---------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60), {passive:true});
$('#burger').onclick = () => $('#nav-links').classList.toggle('open');
document.querySelectorAll('#nav-links a').forEach(a => a.onclick = () => $('#nav-links').classList.remove('open'));

/* ---------- Pinned hero scroll-zoom ---------- */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroPin = $('.hero-pin'), heroImg = $('#hero-img'), heroText = $('#hero-text'),
      heroShade = $('#hero-shade'), heroMeta = $('#hero-meta');
let ticking = false;
function heroZoom(){
  if(reduced){ ticking = false; return; }
  const total = heroPin.offsetHeight - innerHeight;
  const p = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
  heroImg.style.transform = `scale(${1.02 + p * 0.55})`;
  heroImg.style.objectPosition = `center ${58 - p * 14}%`;
  const fade = Math.max(0, 1 - p * 1.9);
  heroText.style.opacity = fade;
  heroText.style.transform = `translateY(${-p * 90}px)`;
  heroMeta.style.opacity = fade;
  heroShade.style.background = `linear-gradient(180deg,rgba(20,16,11,${.55 + p*.3}),rgba(20,16,11,${.05 + p*.4}) 40%,rgba(20,16,11,.92) 90%)`;
  ticking = false;
}
addEventListener('scroll', () => { if(!ticking){ ticking = true; requestAnimationFrame(heroZoom); } }, {passive:true});
heroZoom();

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---------- Dates ---------- */
const fmt = d => d.toISOString().split('T')[0];
const today = new Date(); today.setHours(0,0,0,0);
const inEl = $('#checkin'), outEl = $('#checkout');
inEl.min = fmt(today);
inEl.value = fmt(new Date(today.getTime() + 7 * 864e5));
outEl.value = fmt(new Date(today.getTime() + 9 * 864e5));
function nights(){
  if(!inEl.value || !outEl.value) return 0;
  return Math.round((new Date(outEl.value) - new Date(inEl.value)) / 864e5);
}
function prettyDate(v){
  if(!v) return '—';
  return new Date(v + 'T12:00:00').toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short', year:'numeric'});
}
inEl.addEventListener('change', () => {
  if(inEl.value){
    const minOut = new Date(new Date(inEl.value).getTime() + 864e5);
    outEl.min = fmt(minOut);
    if(nights() < 1){ outEl.value = fmt(minOut); toast('Check-out moved to the next day — minimum 1 night'); }
  }
  update();
});
outEl.addEventListener('change', update);

/* ---------- Villa pills ---------- */
function renderVillas(){
  $('#villa-pills').innerHTML = VILLAS.map(v => `
    <button type="button" class="villa-pill ${v.id === state.villaId ? 'active' : ''}" data-villa="${v.id}" aria-pressed="${v.id === state.villaId}">
      <h4>${v.name}</h4><p>${v.desc}</p>
      <span class="price">${sar(v.price)} <small>/ night · demo</small></span>
    </button>`).join('');
  document.querySelectorAll('[data-villa]').forEach(b => b.onclick = () => selectVilla(b.dataset.villa, true));
}
function selectVilla(id, announce){
  state.villaId = id;
  const v = villa();
  if(state.guests > v.capacity){
    state.guests = v.capacity;
    toast(`${v.name} sleeps ${v.capacity} — guests set to ${v.capacity}`);
  } else if(announce){ toast(v.name + ' selected'); }
  renderVillas(); syncRail(); update();
}

/* ---------- Guests stepper ---------- */
$('#guest-minus').onclick = () => { if(state.guests > 1){ state.guests--; update(); } };
$('#guest-plus').onclick = () => {
  const v = villa();
  if(state.guests >= v.capacity){ toast(`${v.name} sleeps ${v.capacity} — pick a bigger villa for more guests`); return; }
  state.guests++; update();
};

/* ---------- Extras ---------- */
function renderExtras(){
  $('#extras').innerHTML = EXTRAS.map(x => `
    <button type="button" class="extra ${state.extras.has(x.id) ? 'on' : ''}" data-extra="${x.id}" aria-pressed="${state.extras.has(x.id)}">
      <img src="${x.img}" alt="${x.name}" loading="lazy">
      <span class="extra-info"><h4>${x.name}</h4><p>${x.desc}</p></span>
      <span class="extra-price">${sar(x.price)}<small>${x.unit}</small></span>
      <span class="toggle" aria-hidden="true"></span>
    </button>`).join('');
  document.querySelectorAll('[data-extra]').forEach(b => b.onclick = () => toggleExtra(b.dataset.extra, true));
}
function toggleExtra(id, announce){
  const x = EXTRAS.find(e => e.id === id);
  if(state.extras.has(id)){ state.extras.delete(id); if(announce) toast(x.name + ' removed'); }
  else{ state.extras.add(id); if(announce) toast(x.name + ' added to your stay'); }
  renderExtras(); syncRail(); update();
}

/* ---------- Pricing ---------- */
function calc(){
  const v = villa(), n = nights();
  const valid = n >= 1;
  const villaSubtotal = valid ? v.price * n : 0;
  const extraGuests = Math.max(0, state.guests - 2);
  const guestFee = valid ? extraGuests * EXTRA_GUEST_FEE * n : 0;
  const discount = (valid && n >= LONG_STAY_NIGHTS) ? villaSubtotal * LONG_STAY_OFF : 0;
  const extraLines = EXTRAS.filter(x => state.extras.has(x.id)).map(x => ({
    name: x.name + (x.perGuest ? ` × ${state.guests} guests` : ''),
    amount: x.perGuest ? x.price * state.guests : x.price,
  }));
  const extrasTotal = extraLines.reduce((s,l) => s + l.amount, 0);
  const total = valid ? villaSubtotal + guestFee - discount + extrasTotal : 0;
  return {v, n, valid, villaSubtotal, extraGuests, guestFee, discount, extraLines, extrasTotal, total};
}

/* ---------- Live summary ---------- */
function update(){
  const c = calc();
  $('#guest-count').textContent = state.guests;
  $('#guest-minus').disabled = state.guests <= 1;
  $('#guest-plus').disabled = state.guests >= c.v.capacity;
  $('#capacity-note').textContent = `${c.v.name} sleeps ${c.v.capacity}.`;
  $('#summary-img').src = c.v.img;
  $('#summary-img').alt = c.v.name;
  $('#summary-villa').textContent = c.v.name;
  $('#summary-dates').textContent = c.valid
    ? `${prettyDate(inEl.value)} → ${prettyDate(outEl.value)} · ${c.n} night${c.n > 1 ? 's' : ''} · ${state.guests} guest${state.guests > 1 ? 's' : ''}`
    : 'Choose a check-out date after check-in.';
  const lines = [];
  if(c.valid){
    lines.push(`<li><span>${c.v.name} × ${c.n} night${c.n > 1 ? 's' : ''}</span><span>${sar(c.villaSubtotal)}</span></li>`);
    if(c.guestFee) lines.push(`<li><span>Extra guests × ${c.extraGuests} × ${c.n} nights</span><span>${sar(c.guestFee)}</span></li>`);
    if(c.discount) lines.push(`<li class="discount"><span>Long-stay saving (10% villa)</span><span>− ${sar(c.discount)}</span></li>`);
    c.extraLines.forEach(l => lines.push(`<li><span>${l.name}</span><span>${sar(l.amount)}</span></li>`));
  }
  $('#summary-lines').innerHTML = lines.join('');
  $('#summary-total').textContent = sar(c.total);
  $('#nav-total').textContent = sar(c.total);
  $('#progress-bar').style.width = (c.valid ? Math.min(100, c.n / LONG_STAY_NIGHTS * 100) : 0) + '%';

  const helper = $('#helper');
  if(!c.valid) helper.textContent = 'Check-out must be after check-in — pick your dates to see the total.';
  else if(c.n === 1) helper.textContent = 'One night under the stars. Stay 4+ nights and save 10% on the villa.';
  else if(c.n < LONG_STAY_NIGHTS) helper.textContent = `${LONG_STAY_NIGHTS - c.n} more night${LONG_STAY_NIGHTS - c.n > 1 ? 's' : ''} unlocks a 10% villa saving.`;
  else if(state.extras.size === 0) helper.textContent = 'Long-stay saving applied. Add a desert extra to complete the stay.';
  else helper.textContent = 'Beautiful stay. Send it on WhatsApp and the resort will confirm.';

  $('#reserve-btn').disabled = !c.valid;
  $('#reserve-summary').textContent = c.valid
    ? `${c.v.name} · ${c.n} night${c.n > 1 ? 's' : ''} · ${state.guests} guest${state.guests > 1 ? 's' : ''} · ${sar(c.total)} demo total. Add your name and send.`
    : 'Build your stay above, then send it to us on WhatsApp.';
}

/* ---------- Rail ---------- */
$('#rail').innerHTML = RAIL.map(r => `
  <article class="rail-card">
    <div class="img-wrap"><img src="${r.img}" alt="${r.name}" loading="lazy" draggable="false"></div>
    <div class="rc-body">
      <span class="tag">${r.tag}</span>
      <h3>${r.name}</h3><p>${r.desc}</p>
      <div class="rc-foot"><span>${r.price} <small>${r.unit} · demo</small></span>
      <button type="button" class="select-btn" data-rail-kind="${r.kind}" data-rail-ref="${r.ref}">Select</button></div>
    </div>
  </article>`).join('');
function syncRail(){
  document.querySelectorAll('[data-rail-ref]').forEach(b => {
    const on = b.dataset.railKind === 'villa' ? state.villaId === b.dataset.railRef : state.extras.has(b.dataset.railRef);
    b.classList.toggle('added', on);
    b.textContent = on ? 'Selected ✓' : 'Select';
  });
}
document.querySelectorAll('[data-rail-ref]').forEach(b => b.onclick = () => {
  if(b.dataset.railKind === 'villa') selectVilla(b.dataset.railRef, true);
  else toggleExtra(b.dataset.railRef, true);
});
const rail = $('#rail');
$('#rail-next').onclick = () => rail.scrollBy({left: 440, behavior: reduced ? 'auto' : 'smooth'});
$('#rail-prev').onclick = () => rail.scrollBy({left:-440, behavior: reduced ? 'auto' : 'smooth'});
let dragging = false, startX = 0, startScroll = 0, moved = false;
rail.addEventListener('pointerdown', e => { dragging = true; moved = false; startX = e.clientX; startScroll = rail.scrollLeft; rail.classList.add('dragging'); });
addEventListener('pointermove', e => {
  if(!dragging) return;
  const dx = e.clientX - startX;
  if(Math.abs(dx) > 6) moved = true;
  rail.scrollLeft = startScroll - dx;
});
addEventListener('pointerup', () => { dragging = false; rail.classList.remove('dragging'); });
rail.addEventListener('click', e => { if(moved){ e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

/* ---------- Reserve ---------- */
function bookingLines(name, notes){
  const c = calc();
  const lines = [
    'SaharaStay Resorts — Booking request',
    'Name: ' + name,
    'Villa: ' + c.v.name,
    'Check-in: ' + prettyDate(inEl.value),
    'Check-out: ' + prettyDate(outEl.value) + ` (${c.n} night${c.n > 1 ? 's' : ''})`,
    'Guests: ' + state.guests,
  ];
  if(c.extraLines.length) lines.push('Extras: ' + c.extraLines.map(l => `${l.name} (${sar(l.amount)})`).join(', '));
  if(c.discount) lines.push('Long-stay saving: − ' + sar(c.discount));
  lines.push('Demo total: ' + sar(c.total));
  if(notes) lines.push('Notes: ' + notes);
  lines.push('Please confirm availability. (Demo prices — final price confirmed by the resort.)');
  return lines;
}
$('#reserve-btn').onclick = () => {
  document.querySelector('#reserve').scrollIntoView({behavior: reduced ? 'auto' : 'smooth'});
  setTimeout(() => $('#r-name').focus({preventScroll:true}), reduced ? 50 : 800);
  toast('Add your name to send the booking');
};
$('#reserve-form').addEventListener('submit', e => {
  e.preventDefault();
  if(!calc().valid){ toast('Pick valid dates first — check-out after check-in'); document.querySelector('#builder').scrollIntoView({behavior:'smooth'}); return; }
  const lines = bookingLines($('#r-name').value.trim(), $('#r-notes').value.trim());
  open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your booking — the resort will confirm');
});

/* ---------- Init ---------- */
renderVillas(); renderExtras(); syncRail(); update();
