'use strict';

const { recipes, money, price, label, change, restore, summarize } = Fetta;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const asset = id => 'assets/images/' + id + '.webp';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2,.78,.18,1)';
const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
const wrap = i => (i + recipes.length) % recipes.length;
const hero = $('.hero'), title = $('#title'), plate = $('#plate'), spin = $('#spin');
const ornaments = $$('.float');
const drawer = $('dialog');
let current = 0, swipe = null;

function animate(node, frames, duration=650, delay=0, easing=ease) {
  if (motion.matches || !node.animate) return Promise.resolve();
  return node.animate(frames,{duration,delay,easing,fill:'backwards'}).finished.catch(() => {});
}

function fitWord() {
  const word = title.lastElementChild;
  if (!word.offsetWidth) return;
  const width = hero.clientWidth * (hero.clientWidth <= 760 ? .91 : .762);
  word.style.setProperty('--fit', width / word.offsetWidth);
}
function writeTitle(name, dir) {
  const word = document.createElement('span');
  word.className = 'word';
  word.setAttribute('aria-hidden','true');
  title.setAttribute('aria-label',name);
  for (const letter of name) {
    const span = document.createElement('span');
    span.textContent = letter;
    word.append(span);
  }
  title.replaceChildren(word);
  fitWord();
  [...word.children].forEach((letter,i) => {
    const order = dir > 0 ? i : name.length - 1 - i;
    animate(letter, [
      {transform:'translateY(35%) rotate(' + (dir*9) + 'deg)',opacity:0},
      {transform:'translateY(0) rotate(0deg)',opacity:1}
    ],720,order*36);
  });
}
function selectPizza(next, dir, initial=false) {
  if (current === next && !initial) return;
  current = next;
  const pizza = recipes[next];
  hero.style.setProperty('--sauce',pizza.color);
  hero.dataset.pizza = pizza.id;
  $('meta[name=theme-color]').content = pizza.color;
  writeTitle(pizza.name,dir);
  const old = spin.lastElementChild;
  const roll = initial ? old : document.createElement('div');
  if (!initial) {
    // Each moving layer owns its cleanup, even during a rapid series of taps.
    const {transform,opacity} = getComputedStyle(old);
    old.getAnimations().forEach(a => a.cancel());
    old.firstElementChild.alt = '';
    animate(old,[
      {transform,opacity},
      {transform:'translateX(' + (-dir*62) + '%) translateY(19%) rotate(' + (-dir*72) + 'deg) scale(.6)',opacity:0}
    ],490,0,'cubic-bezier(.47,.02,.54,1)').then(() => old.remove());
    const image = new Image();
    image.className = 'pie';
    image.draggable = false;
    image.src = asset(pizza.id);
    image.alt = pizza.name + ' pizza';
    roll.className = 'roll';
    roll.append(image);
    spin.append(roll);
  }
  animate(roll,[
    {opacity:0,transform:'translate(' + (initial ? 0 : dir*70) + '%,26%) rotate(' + (dir*76) + 'deg) scale(.56)'},
    {opacity:1,offset:.41},
    {transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1}
  ],initial ? 1260 : 1000,initial ? 40 : 130);

  $('.flavour strong').textContent = pizza.name;
  $('.heat').hidden = pizza.id !== 'diavola';
  $('.info p').textContent = pizza.description;
  $('.note span').textContent = pizza.note;
  $('#add .cost').textContent = money(pizza.price);
  $('#index').textContent = String(next + 1).padStart(2,'0');
  $$('#steps button').forEach((button,i) => button.setAttribute('aria-current',String(next === i)));
  const rise = [{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}];
  animate($('.info'),rise,560,160);
  animate($('.note span'),rise,600,480);
  animate($('#add .cost'),rise,450,100);
  animate($('.note path'),[{strokeDasharray:'230',strokeDashoffset:230},{strokeDasharray:'230',strokeDashoffset:0}],880,490);
  ornaments.forEach((el,i) => {
    const sign = i % 2 ? 1 : -1;
    animate(el,[
      {transform:'translate(' + sign*50 + '%,' + (i<2 ? '-65%' : '65%') + ') rotate(' + dir*65 + 'deg) scale(.4)',opacity:0},
      {transform:'none',opacity:1}
    ],1020,100+i*64);
  });
}
recipes.forEach((pizza,i) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label','Show ' + pizza.name);
  button.onclick = () => selectPizza(i,i > current ? 1 : -1);
  $('#steps').append(button);
});
selectPizza(0,1,true);
document.fonts.ready.then(fitWord);
window.addEventListener('resize',fitWord);
const move = dir => selectPizza(wrap(current+dir),dir);
$('.next').onclick = () => move(1);
$('.prev').onclick = () => move(-1);
document.addEventListener('keydown',event => {
  if (event.key === 'Escape') toggleMenu(false);
  if (drawer.open || event.altKey || event.ctrlKey || event.metaKey || hero.getBoundingClientRect().bottom < innerHeight*.55) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  }
});

// Drag feedback and pointer depth share a single frame loop, idle when settled.
const stage = $('.stage'), tilt = $('#tilt');
const target = {x:0,y:0,drag:0,scroll:0};
const position = {...target};
const photo = $('.story img'), rightMenu = $('.right .options'), shortcut = $('.floating-bag');
let frame = 0;
function requestPaint() {
  if (!frame && !motion.matches) frame = requestAnimationFrame(paint);
}
function paint() {
  frame = 0;
  let moving = false;
  for (const key in target) {
    const delta = target[key] - position[key];
    if (Math.abs(delta) > .001) {
      position[key] += delta * (swipe && key === 'drag' ? .32 : .095);
      moving = true;
    } else position[key] = target[key];
  }
  const {x,y,drag,scroll} = position;
  tilt.style.transform = 'translate3d('+(x*7+drag*.36)+'px,'+(y*5)+'px,0) rotateX('+(-y*5)+'deg) rotateY('+(x*5)+'deg) rotate('+(drag*.12+scroll*48)+'deg)';
  ornaments.forEach((el,i) => {
    const depth = [23,-28,39,-33][i];
    el.style.translate = 'calc(-50% + '+(x*depth)+'px) calc(-50% + '+(y*depth+scroll*depth*3)+'px)';
  });
  if (moving) requestPaint();
}
function onScroll() {
  const heroHeight = hero.offsetHeight;
  const away = window.scrollY > heroHeight;
  spin.style.setProperty('--play',away ? 'paused' : 'running');
  const area = rightMenu.getBoundingClientRect();
  const coversMenu = area.bottom > innerHeight - 88 && area.top < innerHeight;
  shortcut.hidden = coversMenu || window.scrollY < heroHeight*.86 || !Object.keys(bag).length;
  if (motion.matches) return;
  target.scroll = clamp(window.scrollY/heroHeight,0,1);
  const pos = photo.parentNode.getBoundingClientRect();
  const progress = clamp((innerHeight - pos.top)/(innerHeight+pos.height),0,1);
  photo.style.transform = 'translateY(' + (progress*14-7) + '%)';
  requestPaint();
}
stage.addEventListener('pointerdown',e => {
  if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
  stage.setPointerCapture(e.pointerId);
  swipe = {id:e.pointerId,x:e.clientX,y:e.clientY};
});
stage.addEventListener('pointermove',e => {
  if (e.pointerType === 'mouse') {
    target.x = e.clientX/innerWidth*2 - 1;
    target.y = e.clientY/innerHeight*2 - 1;
  }
  if (swipe && e.pointerId === swipe.id) target.drag = clamp(e.clientX-swipe.x,-200,200);
  requestPaint();
});
function endSwipe(e) {
  if (!swipe || e.pointerId !== swipe.id) return;
  const dx = e.clientX - swipe.x;
  if (e.type === 'pointerup' && Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(e.clientY-swipe.y)) move(dx < 0 ? 1 : -1);
  swipe = null;
  target.drag = 0;
  requestPaint();
}
stage.addEventListener('pointerup',endSwipe);
stage.addEventListener('pointercancel',endSwipe);
stage.addEventListener('pointerleave',() => { target.x = target.y = 0; requestPaint(); });
motion.addEventListener('change',() => {
  if (motion.matches) {
    cancelAnimationFrame(frame);
    frame = 0;
    photo.style.transform = tilt.style.transform = '';
    ornaments.forEach(el => el.style.translate = '');
  } else onScroll();
});
function toggleMenu(open) {
  $('#nav').classList.toggle('active',open);
  $('#menu-toggle').setAttribute('aria-expanded',String(open));
}
$('#menu-toggle').onclick = () => toggleMenu(!$('#nav').classList.contains('active'));
document.addEventListener('click',e => {
  if (!e.target.closest('#menu-toggle')) toggleMenu(false);
});

// Half and half
const selected = [0,1];
const mixKey = () => selected.map(i => recipes[i].id).join('/');
const slices = $$('.board .slice');
function updateHalf(side,index,initial=false) {
  const slice = slices[side], img = slice.firstElementChild, pizza = recipes[index];
  if (!initial && selected[side] !== index) {
    const old = img.cloneNode();
    old.style.cssText = 'position:absolute;top:0;left:0';
    slice.append(old);
    animate(old,[{opacity:1},{opacity:0}],310).then(() => old.remove());
    animate(img,[{transform:'rotate(' + (side ? 24 : -24) + 'deg) scale(.74)'},{transform:'none'}],660);
  }
  selected[side] = index;
  img.src = asset(pizza.id);
  slice.setAttribute('aria-label','Change ' + (side ? 'right' : 'left') + ' half, currently ' + pizza.name);
  [...$$('.options')[side].children].forEach((b,i) => b.setAttribute('aria-pressed',String(i === index)));
  $('.selection').textContent = label(mixKey());
  $('#add-mix .cost').textContent = money(price(mixKey()));
}
$$('.options').forEach((group,side) => {
  recipes.forEach((pizza,i) => {
    const button = document.createElement('button');
    const image = new Image();
    image.src = asset(pizza.id);
    image.alt = '';
    button.append(image,pizza.name);
    button.onclick = () => updateHalf(side,i);
    group.append(button);
  });
  slices[side].onclick = () => updateHalf(side,wrap(selected[side]+1));
  updateHalf(side,selected[side],true);
});
$('.shuffle').onclick = () => {
  const left = wrap(selected[0]+1+Math.floor(Math.random()*(recipes.length-1)));
  const options = recipes.map((_,i) => i).filter(i => i !== left && i !== selected[1]);
  updateHalf(0,left);
  updateHalf(1,options[Math.floor(Math.random()*options.length)]);
  animate($('.shuffle svg'),[{transform:'rotate(-180deg)'},{transform:'none'}],530);
};

const band = ['Wood fired','Hand stretched','48-hour dough','Made to share']
  .map(text => '<span>' + text + '<svg><use href="#star"/></svg></span>').join('');
$('.marquee').innerHTML = band.repeat(4);
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const block = entry.target;
    observer.unobserve(block);
    if (block.matches('.board')) {
      slices.forEach((el,i) => animate(el,[
        {transform:'translateX('+(i ? 48 : -48)+'%) rotate('+(i ? 23 : -23)+'deg)',opacity:0},
        {transform:'none',opacity:1}
      ],1120));
      animate($('.shuffle'),[{transform:'scale(0)'},{transform:'scale(1)'}],450,550);
    } else {
      [...block.children].forEach((el,i) => animate(el,[{opacity:0,translate:'0 34px'},{opacity:1,translate:'0 0'}],800,i*80));
    }
  }
},{threshold:.15});
$$('.board,.reveal').forEach(block => observer.observe(block));

// Only recipe IDs and quantities survive a refresh. Checkout stays on this device.
const storageKey = 'fetta.bag.v1';
let bag = {};
try { bag = restore(localStorage.getItem(storageKey)); } catch { /* storage disabled */ }
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify(bag)); } catch { /* session only */ }
  const {count} = summarize(bag);
  $$('.count').forEach(counter => counter.textContent = count);
  onScroll();
}
function renderBag(confirmed=false) {
  const items = $('#items');
  const {count,total} = summarize(bag);
  $('#drawer-title').textContent = confirmed ? 'Grazie!' : 'Your bag';
  $('#total').textContent = money(total);
  $('.totals').hidden = !count;
  items.replaceChildren();
  if (!count) {
    items.innerHTML = '<div class="empty"><svg aria-hidden="true"><use href="#mascot"/></svg><p></p><button class="cta">Back to pizzas</button></div>';
    $('.empty p').innerHTML = confirmed
      ? '<strong>Demo complete!</strong>Your bag has been cleared. No payment was taken or order sent.'
      : '<strong>Your bag is empty.</strong>Choose a whole pizza or build one from two halves.';
    $('.empty button').onclick = async () => { await closeBag(); location.hash = 'pizzas'; hero.scrollIntoView(); };
    return;
  }
  Object.entries(bag).forEach(([key,qty]) => {
    const [left,right=left] = key.split('/');
    const row = document.createElement('div');
    row.className = 'line';
    row.innerHTML = '<div class="halves" aria-hidden="true"><div class="slice first"><img alt=""></div><div class="slice second"><img alt=""></div></div>' +
      '<div class="line-info"><div class="line-label"><b></b><span></span></div>' +
      '<div class="quantity"><button data-delta="-1">−</button><span></span><button data-delta="1">+</button><button class="remove" data-delta="-99">Remove</button></div></div>';
    row.querySelector('.first img').src = asset(left);
    row.querySelector('.second img').src = asset(right);
    row.querySelector('b').textContent = label(key);
    row.querySelector('.line-label span').textContent = money(price(key)*qty);
    row.querySelector('.quantity span').textContent = qty;
    row.querySelectorAll('button').forEach((b,i) => {
      b.setAttribute('aria-label',['Decrease ','Increase ','Remove '][i] + label(key));
      b.disabled = i === 1 && qty === 99;
      b.onclick = () => {
        bag = change(bag,key,Number(b.dataset.delta));
        const focus = b.getAttribute('aria-label');
        save();
        renderBag();
        const replacement = $$('#items button').find(btn => btn.getAttribute('aria-label') === focus && !btn.disabled);
        (replacement || $('#items button')).focus({preventScroll:true});
      };
    });
    items.append(row);
  });
}
// Reuse the actual preview to carry the chosen pie into its place in the drawer.
function flyToBag(key,row) {
  if (motion.matches) return;
  const source = (key.includes('/') ? $('.board') : plate).getBoundingClientRect();
  const thumb = row.querySelector('.halves');
  const end = thumb.getBoundingClientRect();
  const dx = source.left + source.width/2 - end.left - end.width/2;
  const dy = clamp(source.top + source.height/2,60,innerHeight-60) - end.top - end.height/2;
  const flight = thumb.cloneNode(true);
  flight.className = 'travelling';
  Object.assign(flight.style,{top:end.top+'px',left:end.left+'px',width:end.width+'px'});
  drawer.append(flight);
  animate(thumb,[{opacity:0},{opacity:1}],140,525);
  animate(flight,[
    {transform:'translate('+dx+'px,'+dy+'px) rotate(-65deg) scale(2.1)',opacity:0},
    {opacity:1,offset:.16},
    {transform:'translate('+dx*.55+'px,'+(dy*.42-50)+'px) rotate(-32deg) scale(1.65)',offset:.44},
    {transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1}
  ],650,0,'cubic-bezier(.36,.05,.2,1)').then(() => flight.remove());
}
function openBag(key) {
  if (key) {
    bag = change(bag,key,1);
    save();
  }
  renderBag();
  drawer.showModal();
  const rows = $$('.line');
  if (key) {
    const row = rows[Object.keys(bag).indexOf(key)];
    row.scrollIntoView({block:'nearest',behavior:'instant'});
    flyToBag(key,row);
  }
  animate($('.drawer'),[{transform:'translateX(100%)'},{transform:'none'}],540);
  rows.forEach((el,i) => animate(el,[{opacity:0,translate:'28px'},{opacity:1,translate:'0px'}],420,100+Math.min(i,5)*38));
}
let closing = false;
async function closeBag() {
  if (closing) return;
  closing = true;
  await animate($('.drawer'),[{transform:'none'},{transform:'translateX(100%)'}],290,0,'cubic-bezier(.45,0,.8,.42)');
  drawer.close();
  closing = false;
}
drawer.addEventListener('cancel',event => {event.preventDefault(); closeBag();});
drawer.addEventListener('click',e => { if (e.target === drawer) closeBag(); });
$('.close').onclick = closeBag;
$$('.open-bag').forEach(button => button.onclick = () => openBag());
$('#add').onclick = () => openBag(recipes[current].id);
$('#add-mix').onclick = () => openBag(mixKey());
$('#checkout').onclick = () => {
  bag = {};
  save();
  renderBag(true);
  animate($('.empty svg'),[{transform:'scale(.2) rotate(-42deg)'},{transform:'scale(1) rotate(0deg)'}],700);
  $('.empty button').focus();
};
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);
save();

