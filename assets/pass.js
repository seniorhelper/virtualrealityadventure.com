if(window.top!==window.self&&/^\/all-access-pass\//.test(location.pathname)){document.documentElement.textContent='';throw new Error('This page cannot be shown inside another site.');}
/* virtualrealityadventure.com: pass plans, checkout hand-off, early-access list. No secrets here. */
(function(){
  'use strict';
  var API='https://vra-pass.pages.dev/api/', d=document, $=function(i){return d.getElementById(i)}, t0=Date.now(), cfg=null;
  function post(path,body){
    return fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){return r.json().catch(function(){return {}}).then(function(j){j._s=r.status;j._ok=r.ok;return j;});});
  }
  function say(el,msg,bad){el.className='form-status'+(bad?' err':'');el.textContent=msg;}
  function day(ms){return new Date(ms).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'America/Denver'});}
  function track(n,p){try{gtag('event',n,p||{});}catch(_){}}
  var WHY={'human check':'The "are you human" check did not finish. Please wait for it, then try again.','too fast':'Please wait a few seconds and try again.','price changed':'The price changed at midnight on December 31. Please reload this page to see the current plans.','limit':'Too many tries today. Please email info@eyetoad.com.','closed':'Checkout is closed right now. Please try again soon.'};
  function why(j){return WHY[j.error]||'Sorry, that did not go through. Please try again, or email info@eyetoad.com.';}

  /* bot check boxes */
  var wid={};
  function human(id){
    if(wid[id]!==undefined||!cfg||!cfg.sitekey)return;
    if(!window.turnstile){setTimeout(function(){human(id)},300);return;}
    wid[id]=window.turnstile.render('#'+id,{sitekey:cfg.sitekey,theme:'auto'});
  }
  function token(id){try{return wid[id]!==undefined?window.turnstile.getResponse(wid[id])||'':'';}catch(_){return '';}}
  function again(id){try{if(wid[id]!==undefined)window.turnstile.reset(wid[id]);}catch(_){}}

  /* ---- plans ---- */
  var buy=$('buy'), kid=''; try{kid=sessionStorage.getItem('vrask')||'';}catch(_){}
  if(buy){
    if(kid){$('for-kid').hidden=false;$('for-code').textContent=kid.slice(0,3)+'-'+kid.slice(3);}
    var TERMS={
      year:['Founder Year: $39.00 today','You pay $39.00 once. It covers you through December 31, 2027 and does not renew.'],
      month:['Founder Monthly: $4.99 today','You pay $4.99 today, which covers you through January 31, 2027. Then $4.99 is charged automatically every month from February 1, 2027 until you cancel. Cancel online any time on the My Pass page.'],
      year27:['12-Month Pass: $79.00 today','You pay $79.00 once. It covers you for 12 months from the day you pay and does not renew.'],
      month27:['Monthly Pass: $9.99 today','You pay $9.99 today. Then $9.99 is charged automatically every month until you cancel. Cancel online any time on the My Pass page.']
    }, COST={year:39,month:4.99,year27:79,month27:9.99}, plan='', st=buy.querySelector('.form-status'), go=buy.querySelector('button[type="submit"]');
    var buttons=[].slice.call(d.querySelectorAll('[data-plan]'));
    var closed=function(){
      buy.hidden=true; buttons.forEach(function(b){b.disabled=true;b.textContent='Opening soon';});
      $('closed').hidden=false; $('closed').innerHTML='Card checkout is not open at this moment. <a href="#early">Leave your email</a> and we will tell you as soon as it is.';
    };
    fetch(API+'config').then(function(r){return r.json();}).then(function(c){cfg=c;if(!c.open)closed();human('ts-join');if(!buy.hidden)human('ts-buy');}).catch(closed);
    buttons.forEach(function(b){b.addEventListener('click',function(){
      plan=b.getAttribute('data-plan'); $('buy-h').textContent=TERMS[plan][0]; $('buy-terms').textContent=TERMS[plan][1];
      buttons.forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
      buy.hidden=false; human('ts-buy'); say(st,''); $('buy-h').focus({preventScroll:true}); buy.scrollIntoView({block:'center'});
      track('select_item',{item_name:'pass_'+plan});
    });});
    $('agree').addEventListener('change',function(){if(!go.disabled)say(st,'');});
    buy.addEventListener('submit',function(e){
      e.preventDefault();
      if(!$('agree').checked){say(st,'Please check the box to agree first.',true);$('agree').focus();return;}
      go.disabled=true; say(st,'Opening the secure payment page...');
      post('checkout',{plan:plan,ask:kid,agree:true,ts:token('ts-buy'),_t:Date.now()-t0,_honey:buy.elements._honey.value}).then(function(j){
        if(j._ok&&/^https:\/\/checkout\.stripe\.com\//.test(j.url||'')){track('begin_checkout',{currency:'USD',value:COST[plan]});location.href=j.url;return;}
        say(st,why(j),true); go.disabled=false; again('ts-buy');
      }).catch(function(){say(st,why({}),true);go.disabled=false;again('ts-buy');});
    });
    window.addEventListener('pageshow',function(e){if(e.persisted){go.disabled=false;say(st,'');again('ts-buy');}});
  }

  /* ---- early access list ---- */
  var jn=$('join');
  if(jn){
    var js=jn.querySelector('.form-status'), jb=jn.querySelector('button[type="submit"]');
    jn.addEventListener('submit',function(e){
      e.preventDefault();
      var em=jn.elements.email.value.trim();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){say(js,'Please enter a valid email address.',true);jn.elements.email.focus();return;}
      if(!jn.elements.consent.checked){say(js,'Please check the box so we may email you.',true);jn.elements.consent.focus();return;}
      jb.disabled=true; say(js,'Sending...');
      post('join',{email:em,first_name:jn.elements.first_name.value,consent:true,ts:token('ts-join'),_t:Date.now()-t0,_honey:jn.elements._honey.value}).then(function(j){
        if(!j._ok)throw j; jn.reset(); say(js,"You're on the list. We'll email you about new betas and deals."); track('generate_lead',{form:'early_access'});
      }).catch(function(j){say(js,why(j||{}),true);}).then(function(){jb.disabled=false;again('ts-join');});
    });
  }
})();
