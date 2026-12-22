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
        clearInterval(timer); root.classList.add('beta-over');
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
})();
