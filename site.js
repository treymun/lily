(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const trigger = $('.nav-toggle');
  const nav = $('#navigation');
  trigger.hidden = false;

  function menu(open) {
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    if (open) nav.querySelector('a').focus({preventScroll: true});
  }
  trigger.addEventListener('click', () => menu(!nav.classList.contains('is-open')));
  document.addEventListener('click', e => {
    if (!trigger.contains(e.target)) menu(false);
  });
  document.addEventListener('focusin', e => {
    if (!nav.contains(e.target) && !trigger.contains(e.target)) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      menu(false);
      trigger.focus({preventScroll:true});
    }
  });
  matchMedia('(max-width:720px)').addEventListener('change', () => menu(false));
  const dust = $('.dust');
  let seed = 79;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  for (let i=0; i<58; i++) {
    const dot = document.createElement('i');
    const x = random()*100, y = 10 + random()*81;
    if (x>53 && x<94 && y<57) continue;
    if (x>10 && x<45 && y>18 && y<86) continue;
    const sparkle = i%5===1;
    if (sparkle) dot.className='twinkle';
    dot.style.cssText='--x:'+x+'%;--y:'+y+'%;--d:'+(sparkle ? random()*8+6 : random()*3+1)+'px;--a:'+(random()*.37+.46)+';--wait:-'+random()*6+'s;--t:'+(random()*3+2)+'s';
    dust.append(dot);
  }

  const frames = $('.frames');
  const shots = all('.shot');
  const pager = $('.pager');
  const prevNext = all('[data-turn]');
  const dialog = $('.viewer');
  let pages = [], shown = 0, last = 0, raf = 0;
  function position(i) {
    return shots[i].offsetLeft - shots[0].offsetLeft;
  }
  function dots() {
    const snap = Math.min(frames.scrollLeft, frames.scrollWidth-frames.clientWidth);
    shown = pages.reduce((closest, index, i) => Math.abs(position(index)-snap) < Math.abs(position(pages[closest])-snap) ? i : closest, 0);
    Array.from(pager.children).forEach((button,i) => button.setAttribute('aria-current', String(i===shown)));
  }
  function go(to) {
    const index = (to + pages.length) % pages.length;
    frames.scrollTo({left:position(pages[index]),behavior:reduced.matches?'instant':'smooth'});
  }
  function update() {
    const count = Math.max(1, Math.round(frames.clientWidth / shots[0].getBoundingClientRect().width));
    const end = Math.max(shots.length-count,0);
    if (count !== last) {
      last = count;
      pages = [];
      for(let i=0;i<end;i+=count) pages.push(i);
      pages.push(end);
      pager.replaceChildren();
      pages.forEach((start,i) => {
        const button = document.createElement('button');
        button.type='button';
        button.setAttribute('aria-label',count===1 ? 'Screenshot '+(start+1) : 'Show screenshots '+(start+1)+' to '+(start+count));
        button.addEventListener('click',()=>go(i));
        pager.append(button);
      });
      prevNext.forEach(b => b.hidden = !end);
    }
    dots();
  }
  update();
  window.addEventListener('resize', update);
  frames.addEventListener('scroll',()=>{
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(dots);
  }, {passive:true});
  prevNext.forEach(btn=>btn.addEventListener('click',()=>go(shown + Number(btn.dataset.turn))));
  frames.addEventListener('keydown',e=>{
    if (e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
    e.preventDefault();
    const direction = e.key==='ArrowLeft' ? -1 : 1;
    const i = shots.indexOf(e.target);
    if(i<0) go(shown+direction);
    else shots[(i+direction+shots.length)%shots.length].focus();
  });

  if (!dialog.showModal) return;
  let selected = 0, origin = null;
  function display(index) {
    selected = (index+shots.length)%shots.length;
    const shot = shots[selected];
    const img = $('.full');
    img.src = shot.href;
    img.alt = shot.querySelector('img').alt;
    $('#image-title').textContent = shot.getAttribute('aria-label').split(' · ').pop();
    $('#number').textContent = (selected+1)+' / '+shots.length;
  }
  shots.forEach((shot,i)=>shot.addEventListener('click',e=>{
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    display(i);
    dialog.showModal();
  }));
  $('.dismiss').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  all('[data-slide]').forEach(b=>b.addEventListener('click',()=>display(selected+Number(b.dataset.slide))));
  dialog.addEventListener('keydown', e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      display(selected+(e.key==='ArrowRight'?1:-1));
    }
  });
  dialog.addEventListener('touchstart', e=>{origin=e.touches.length===1?e.touches[0]:null}, {passive:true});
  dialog.addEventListener('touchend', e=>{
    if (!origin || !e.changedTouches.length) return;
    const x=e.changedTouches[0].clientX-origin.clientX;
    const y=e.changedTouches[0].clientY-origin.clientY;
    if (Math.abs(x)>55 && Math.abs(x)>Math.abs(y)*1.5) display(selected+(x<0?1:-1));
    origin=null;
  }, {passive:true});
})();

(() => {
  function initAtlas() {
    const section = document.getElementById("world");
    if (!section) return;
    const toolbar = section.querySelector(".atlas__pins");
    const places = [...section.querySelectorAll(".atlas__places > li")];
    if (!toolbar || toolbar.childElementCount || !places.length) return;

    let current = -1;
    function select(index) {
      const target = (index + places.length) % places.length;
      if (current === target) return;
      current = target;
      places.forEach((place, i) => {
        const selected = i === target;
        place.hidden = !selected;
        pins[i].tabIndex = selected ? 0 : -1;
        pins[i].setAttribute("aria-pressed", String(selected));
      });
    }

    const pins = places.map((place, i) => {
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "atlas__pin";
      pin.style.left = place.dataset.x + "%";
      pin.style.top = place.dataset.y + "%";
      pin.setAttribute("aria-controls", "atlas-places");
      pin.setAttribute("aria-label", (i + 1) + " · " + place.querySelector("h3").textContent);
      const number = document.createElement("span");
      number.textContent = i + 1;
      pin.append(number);
      pin.addEventListener("click", () => select(i));
      pin.addEventListener("focus", () => select(i));
      pin.addEventListener("pointerenter", event => {
        if (event.pointerType === "mouse" && !toolbar.querySelector(":focus-visible")) select(i);
      });
      return pin;
    });

    toolbar.addEventListener("keydown", event => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const index = pins.indexOf(event.target);
      if (index === -1) return;
      let target;
      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown": target = index + 1; break;
        case "ArrowLeft":
        case "ArrowUp": target = index - 1; break;
        case "Home": target = 0; break;
        case "End": target = places.length - 1; break;
        default: return;
      }
      event.preventDefault();
      select(target);
      pins[current].focus({ preventScroll: true });
    });

    toolbar.append(...pins);
    select(0);
    toolbar.hidden = false;
    section.querySelectorAll(".atlas__step").forEach(button => {
      button.addEventListener("click", () => select(current + Number(button.dataset.step)));
      button.hidden = false;
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAtlas, { once: true });
  } else {
    initAtlas();
  }
})();
