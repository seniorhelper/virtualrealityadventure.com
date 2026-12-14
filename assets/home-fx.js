/* virtualrealityadventure.com homepage: hero parallax, pause-when-hidden, pass countdown, waitlist form */
(function(){
  'use strict';
  var d=document, root=d.documentElement;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- hero fx: parallax + pausing ---- */
  var sky=d.querySelector('.sky'), fx=d.querySelector('.fx');
  if(sky&&fx){
    var onScreen=true, tx=0, ty=0, cx=0, cy=0, sy=0, raf=0;
    var setPaused=function(){sky.classList.toggle('fx-paused',!onScreen||d.hidden)};
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(e){onScreen=e[0].isIntersecting;setPaused()},{rootMargin:'0px'}).observe(fx);
    }
    d.addEventListener('visibilitychange',setPaused);
    if(!reduce){
      var tick=function(){
        raf=0;
        cx+=(tx-cx)*.08; cy+=(ty-cy)*.08;
        fx.style.setProperty('--px',cx.toFixed(3));
        fx.style.setProperty('--py',cy.toFixed(3));
        fx.style.setProperty('--sy',sy.toFixed(0));
        if(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002) queue();
      };
      var queue=function(){ if(!raf&&onScreen&&!d.hidden) raf=requestAnimationFrame(tick); };
      window.addEventListener('pointermove',function(e){
        if(e.pointerType!=='mouse'||!onScreen) return;
        tx=(e.clientX/window.innerWidth)*2-1; ty=(e.clientY/window.innerHeight)*2-1; queue();
      },{passive:true});
      window.addEventListener('scroll',function(){
        if(!onScreen) return;
        sy=Math.min(window.scrollY,1200); queue();
      },{passive:true});
      /* phone tilt, only where no permission prompt is needed */
      if('DeviceOrientationEvent' in window && typeof DeviceOrientationEvent.requestPermission!=='function'){
        window.addEventListener('deviceorientation',function(e){
          if(e.gamma==null||!onScreen) return;
          tx=Math.max(-1,Math.min(1,e.gamma/30)); ty=Math.max(-1,Math.min(1,(e.beta-45)/30)); queue();
        },{passive:true});
      }
    }
  }

  /* ---- free beta countdown ---- */
  var cd=d.getElementById('countdown');
  if(cd){
    var end=Date.parse(cd.getAttribute('data-end'));
    var parts={d:cd.querySelector('[data-u="d"]'),h:cd.querySelector('[data-u="h"]'),m:cd.querySelector('[data-u="m"]'),s:cd.querySelector('[data-u="s"]')};
    var pad=function(n){return (n<10?'0':'')+n};
    var timer;
    var draw=function(){
      var left=Math.max(0,end-Date.now());
      if(!left){
        clearInterval(timer);
        var lbl=d.getElementById('count-label'); if(lbl) lbl.textContent='The free beta has ended';
      }
      var s=Math.floor(left/1000);
      parts.d.textContent=Math.floor(s/86400);
      parts.h.textContent=pad(Math.floor(s%86400/3600));
      parts.m.textContent=pad(Math.floor(s%3600/60));
      parts.s.textContent=pad(s%60);
    };
    if(!isNaN(end)&&parts.d){ draw(); timer=setInterval(draw,1000); cd.hidden=false; }
  }

  /* ---- pass waitlist form (FormSubmit AJAX, mailto fallback) ---- */
  var f=d.getElementById('pass-form');
  if(f){
    var st=d.getElementById('pass-status'), btn=f.querySelector('button[type="submit"]');
    var fail=function(){
      st.className='form-status err';
      st.innerHTML='Sorry, that did not go through. Please email <a href="mailto:info@eyetoad.com?subject=VRA%20pass%20waitlist">info@eyetoad.com</a> and we will add you.';
    };
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(!f.checkValidity()){ f.reportValidity(); return; }
      if(f.elements._honey.value){ f.reset(); st.className='form-status ok'; st.textContent='Thanks! You are on the list.'; return; }
      btn.disabled=true; st.className='form-status'; st.textContent='Sending...';
      var data={
        email:f.elements.email.value.trim(),
        first_name:f.elements.first_name.value.trim(),
        consent:'Yes: email me when the pass launches',
        _subject:'VRA pass waitlist', _template:'table', _captcha:'false', _honey:''
      };
      fetch('https://formsubmit.co/ajax/info@eyetoad.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
        .then(function(r){ if(!r.ok) throw 0; return r.json(); })
        .then(function(j){
          if(!j||String(j.success)!=='true') throw 0;
          f.reset(); st.className='form-status ok';
          st.textContent='Thanks! You are on the list. We will send one email when the pass opens.';
          try{ gtag('event','generate_lead',{form:'pass_waitlist'}); }catch(_){}
        })
        .catch(fail)
        .then(function(){ btn.disabled=false; });
    });
  }
})();
