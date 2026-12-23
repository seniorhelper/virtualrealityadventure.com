if(window.top!==window.self){document.documentElement.textContent='';throw new Error('This page cannot be shown inside another site.');}
/* virtualrealityadventure.com: parent dashboard, parent approval and device unlock. No secrets here. */
(function(){
  'use strict';
  var API='https://vra-pass.pages.dev/api/', d=document, $=function(i){return d.getElementById(i)}, page=$('main').getAttribute('data-page');
  if(Date.now()>=Date.UTC(2027,0,1,7))d.documentElement.classList.add('beta-over');
  var get=function(k){try{return localStorage.getItem(k)||'';}catch(_){return '';}}, put=function(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k);}catch(_){}};
  function post(path,body){return fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j._s=r.status;j._ok=r.ok;return j;});});}
  var fam=function(what,b){b=b||{};b['do']=what;return post('family',b);};
  var tell=function(m){$('state').hidden=!m;$('state').textContent=m;};
  var day=function(ms){return new Date(ms).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'America/Denver'});};
  var dash6=function(a){return a.slice(0,3)+'-'+a.slice(3);}, clean=function(v){return String(v).toUpperCase().replace(/[^A-Z0-9]/g,'');};
  var ua=navigator.userAgent, label=/OculusBrowser|Quest|Pico|Wolvic|VisionOS/i.test(ua)?'VR headset':/Android|iPhone|iPad|Mobile/i.test(ua)?'Phone or tablet':'Computer';
  var WHY={'unknown code':'We do not know that pass code. Please check each letter.','unknown ask':'That code has expired or is not right. Ask them to start again and send you the new code.','gone':'That code has expired or was already used. Ask them to start again.','full':'This pass is already on 5 devices. Remove one on the My pass page, then try again.','ended':'This pass is not active. You can get a new one on the plans page.','limit':'Too many tries today. Please email info@eyetoad.com.','taken':'This pass is already saved to a different Google account.','signed out':'Please sign in again.','google':'Google sign-in did not finish. Please try again.'};
  var why=function(j){return WHY[j&&j.error]||'Sorry, that did not work. Please try again, or email info@eyetoad.com.';};
  var need=function(j){if(!j._ok)throw j;return j;};
  var codeIn=function(){var c=clean($('pc').value);if(c.length===12)return c;tell('A pass code has 12 letters and numbers.');$('pc').focus();return '';};

  /* ---- Continue with Google (shown only once it is set up) ---- */
  function google(box,done){
    fetch(API+'config').then(function(r){return r.json();}).then(function(c){
      if(!c.google)return;
      return fam('nonce').then(need).then(function(n){
        var s=d.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;
        s.onload=function(){
          window.google.accounts.id.initialize({client_id:c.google,nonce:n.nonce,callback:function(r){fam('google',{credential:r.credential}).then(need).then(function(j){put('vrsess',j.session);done(j.session);}).catch(function(j){tell(why(j));});}});
          box.forEach(function(b){window.google.accounts.id.renderButton($(b),{theme:'outline',size:'large',text:'continue_with'});});
          if($('signin'))$('signin').hidden=false; d.body.setAttribute('data-google','1'); if(page==='dash'&&cur)paint(cur);
        };
        d.head.appendChild(s);
      });
    }).catch(function(){});
  }

  /* ---- parent dashboard ---- */
  var who={}, cur=null;
  function paint(j){
    cur=j; $('in').hidden=!!j.pass; $('dash').hidden=!j.pass;
    if(!j.pass){tell(j.email?'You are signed in as '+j.email+'. No pass is saved to this account yet. Type your pass code to add it.':'');return;}
    var p=j.pass, monthly=p.plan==='month'||p.plan==='month27';
    tell(!p.active?'This pass is not active.':p.plan==='year'?'Your Founder Year is active through December 31, 2027. It does not renew.':!monthly?'Your 12-Month Pass is active through '+day(p.until)+'. It does not renew.':p.renews?(p.plan==='month27'?'Your Monthly Pass is active. It renews at $9.99 on ':'Your Founder Monthly pass is active. It renews at $4.99 on ')+day(p.until)+'.':'Your pass is cancelled. You will not be charged again, and you can keep playing until '+day(p.until)+'.');
    $('cancelbox').hidden=!(p.active&&monthly&&p.renews);
    $('who').textContent='Pass code '+p.code+(j.email?' · signed in as '+j.email:'');
    $('save').hidden=j.saved||!d.body.hasAttribute('data-google');
    $('dev-h').textContent='Your devices ('+j.devices.length+' of '+j.max+')';
    var ul=$('devs'); ul.textContent='';
    if(!j.devices.length){var e=d.createElement('li');e.textContent='No devices yet.';ul.appendChild(e);}
    j.devices.forEach(function(x){
      var li=d.createElement('li'), b=d.createElement('button'); li.textContent=x.label+', added '+day(x.created)+' ';
      b.type='button';b.className='btn btn-ghost';b.style.cssText='min-height:44px;padding:6px 14px;margin-left:8px';b.textContent='Remove';b.setAttribute('aria-label','Remove '+x.label+' added '+day(x.created));
      b.onclick=function(){b.disabled=true;fam('remove',with_({id:x.id})).then(need).then(paint).catch(function(j){b.disabled=false;tell(why(j));});};
      li.appendChild(b);ul.appendChild(li);
    });
    fam('device',{device:get('vrdev')}).then(function(s){$('here').hidden=!!s.active;});
  }
  function with_(b){for(var k in who)b[k]=who[k];return b;}
  function open(w){who=w;return fam('view',with_({})).then(function(j){if(j._s===401){put('vrsess','');who={};tell('');return;}need(j);if(j.pass&&w.code)put('vrcode',j.pass.code);paint(j);}).catch(function(j){tell(why(j));if(j&&j.error==='unknown code')put('vrcode','');});}
  if(page==='dash'){
    var sid=new URLSearchParams(location.search).get('session_id');
    var start=function(){var s=get('vrsess'),c=get('vrcode');if(s||c){tell('Opening your pass...');open(s&&c?{session:s,code:c}:s?{session:s}:{code:c});}};
    if(sid){
      history.replaceState(null,'','/my-pass/'); tell('Getting your pass...');
      var tries=0, claim=function(){post('claim',{session_id:sid}).then(function(j){
        if(j._ok){try{sessionStorage.removeItem('vrask');}catch(_){}
          $('mp-h').textContent='Your pass is ready';$('won').hidden=false;$('code').textContent=j.code;$('asked').hidden=!j.asked;put('vrcode',j.code);start();return;}
        if(++tries<4){setTimeout(claim,2500);return;}
        tell('We could not load your pass yet. If you paid, your code is also on your Stripe receipt, or email info@eyetoad.com and we will sort it out.');
      }).catch(function(){if(++tries<4)setTimeout(claim,2500);else tell('We could not reach the pass server. Please email info@eyetoad.com.');});};
      claim();
    } else start();
    $('copy').onclick=function(){var b=this;navigator.clipboard.writeText($('code').textContent).then(function(){b.textContent='Copied';},function(){b.textContent='Please write it down';});};
    $('look').addEventListener('submit',function(e){e.preventDefault();var c=codeIn();if(!c)return;tell('Checking...');
      var s=get('vrsess'); (s?fam('attach',{session:s,code:c}).then(function(j){if(!j._ok&&j.error!=='signed out'&&j.error!=='taken')throw j;}):Promise.resolve()).then(function(){return open({code:c});}).catch(function(j){tell(why(j));});});
    $('here').onclick=function(){fam('link',with_({label:label})).then(need).then(function(j){put('vrdev',j.device);return open(who);}).then(function(){tell('This device is unlocked for every game in the pass.');}).catch(function(j){tell(why(j));});};
    $('askf').addEventListener('submit',function(e){e.preventDefault();var a=clean($('ac').value);if(a.length!==6){tell('That code has 6 letters and numbers.');$('ac').focus();return;}
      fam('approve',with_({ask:a})).then(need).then(function(){$('ac').value='';return open(who);}).then(function(){tell('Done. That device is unlocked.');$('state').scrollIntoView({block:'center'});}).catch(function(j){tell(j&&j._s===404?WHY.gone:why(j));$('state').scrollIntoView({block:'center'});});});
    $('cancel').onclick=function(){var b=this;b.disabled=true;post('cancel',with_({})).then(need).then(function(){return open(who);}).catch(function(){tell('Sorry, the cancel did not go through. Please try again, or email info@eyetoad.com and we will cancel it for you.');}).then(function(){b.disabled=false;});};
    $('out').onclick=function(){fam('signout',{session:get('vrsess')});put('vrsess','');put('vrcode','');location.reload();};
    google(['gbtn','gbtn2'],function(s){var c=cur&&cur.pass&&cur.pass.code;(c?fam('attach',{session:s,code:c}).then(need):Promise.resolve()).then(function(){return open(c?{session:s,code:c}:{session:s});}).catch(function(j){tell(why(j));});});
  }

  /* ---- parent approves a device ---- */
  if(page==='link'){
    var ask='', yes=function(w){w.ask=ask;tell('Unlocking...');fam('approve',w).then(need).then(function(){$('choose').hidden=true;try{sessionStorage.removeItem('vrask');}catch(_){}tell('Done. Their device is unlocked, and their game will open by itself. You can close this page.');}).catch(function(j){tell(j&&j.error==='unknown code'&&w.session?'':why(j));if(w.session&&j&&j.error==='unknown code')tell('No pass is saved to that Google account. Type your pass code instead, or see the plans.');});};
    var find=function(v){ask=clean(v);if(ask.length!==6){$('find').hidden=false;tell('Type the 6-letter code shown on their screen.');return;}
      fam('look',{ask:ask}).then(need).then(function(j){$('find').hidden=true;$('choose').hidden=false;$('ask').textContent=dash6(ask);tell('A '+j.label.toLowerCase()+' is asking to use the full games.');try{sessionStorage.setItem('vrask',ask);}catch(_){}if(get('vrcode'))$('pc').value=get('vrcode');})
      .catch(function(j){$('find').hidden=false;tell(why(j));});};
    $('find').addEventListener('submit',function(e){e.preventDefault();find($('ac').value);});
    $('look').addEventListener('submit',function(e){e.preventDefault();var c=codeIn();if(c)yes({code:c});});
    google(['gbtn'],function(s){yes({session:s});});
    var h=location.hash.slice(1); if(h)history.replaceState(null,'','/link/'); find(h);
  }

  /* ---- the player's own page: no names, no analytics ---- */
  if(page==='unlock'){
    var BACK={seatbreak:'https://www.seatbreak.com/',couchcape:'https://www.couchcape.com/',attackoftheai:'https://www.attackoftheaivr.com/',anotherdimension:'https://anotherdimensionvr.com/',vrgalaxy:'https://thevrgalaxy.com/',vrflying:'https://vrflyingsimulator.com/',lookinsidevr:'https://www.lookinsidevr.com/play/?w=body',lapplanet:'https://playlapplanet.com/',mylifevr:'https://www.mylifevr.com/play/',buildrobotvr:'https://www.buildrobotvr.com/lab/',vrstemlearn:'https://www.vrstemlearn.com/labs/bet-against-physics/',vradventure:'https://virtualrealityadventure.com/play/',edugames:'https://www.educationalgamewebsites.com/unlocked/'}, game=new URLSearchParams(location.search).get('game')||'', t0=Date.now(), timer;
    if(!Object.prototype.hasOwnProperty.call(BACK,game))game=''; if(game){$('back').href=BACK[game];$('back').textContent='Back to the free demo';}
    var show=function(x){$('pick').hidden=x!=='pick';$('wait').hidden=x!=='wait';};
    var waitFor=function(a){show('wait');$('ask').textContent=dash6(a);tell('');clearTimeout(timer);timer=setTimeout(check,Date.now()-t0<9e5?4000:20000);};
    var check=function(){
      var dev=get('vrdev');
      if(!dev){show('pick');tell('');return;}
      fam('device',{device:dev,game:game}).then(function(j){
        if(!j._ok)throw j;
        if(j.active){put('vrask','');show('');$('un-h').textContent='Unlocked!';tell(j.back?'Opening your game...':'This device is unlocked for every game in the pass.');if(j.back&&j.back.indexOf(BACK[game])===0)location.replace(j.back);return;}
        if(j.why==='waiting'&&get('vrask')){waitFor(get('vrask'));return;}
        show('pick');tell(j.why==='ended'?'The pass on this device has ended.':'');
      }).catch(function(){tell('We can\'t reach the pass server. Trying again...');clearTimeout(timer);timer=setTimeout(check,8000);});
    };
    $('askp').onclick=function(){var b=this;b.disabled=true;fam('ask',{label:label}).then(need).then(function(j){put('vrdev',j.secret);put('vrask',j.ask);t0=Date.now();waitFor(j.ask);$('wait').scrollIntoView({block:'center'});}).catch(function(j){tell(why(j));}).then(function(){b.disabled=false;});};
    $('anew').onclick=function(){clearTimeout(timer);put('vrdev','');put('vrask','');show('pick');};
    $('share').onclick=function(){var b=this,u='https://virtualrealityadventure.com/link/#'+get('vrask'),m='Can you unlock the full VR games for me?';
      if(navigator.share){navigator.share({text:m,url:u}).catch(function(){});return;}
      navigator.clipboard.writeText(m+' '+u).then(function(){b.textContent='Link copied';},function(){b.textContent='Please show the code';});};
    $('look').addEventListener('submit',function(e){e.preventDefault();var c=codeIn();if(!c)return;tell('Checking...');fam('link',{code:c,label:label}).then(need).then(function(j){put('vrdev',j.device);check();}).catch(function(j){tell(why(j));});});
    check();
  }
})();
