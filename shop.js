(function(){
  var $=function(id){return document.getElementById(id)};
  var CARTKEY='qh-cart-v1';
  var SHIRT={
    tee:'<path d="M70 30 L40 45 L12 82 L46 98 L60 82 L60 172 L140 172 L140 82 L154 98 L188 82 L160 45 L130 30 Q100 52 70 30 Z"/>',
    hoodie:'<path d="M72 28 Q100 6 128 28 L166 44 L192 156 L160 160 L146 100 L146 178 L54 178 L54 100 L40 160 L8 156 L34 44 Z"/><path d="M78 30 Q100 58 122 30" fill="none" stroke="#0004" stroke-width="3"/><rect x="72" y="130" width="56" height="30" rx="4" fill="#0002"/>',
    cap:'<path d="M32 128 Q30 58 100 54 Q170 58 168 128 Z"/><path d="M28 128 Q100 120 172 128 Q196 134 190 146 Q100 138 20 146 Q8 138 28 128 Z" fill="#0003"/>',
    pants:'<path d="M60 20 L140 20 L150 186 L108 186 L100 84 L92 186 L50 186 Z"/><rect x="60" y="20" width="80" height="12" fill="#0003"/>',
    shorts:'<path d="M58 30 L142 30 L154 124 L108 124 L100 80 L92 124 L46 124 Z"/><rect x="58" y="30" width="84" height="12" fill="#0003"/>',
    beanie:'<path d="M46 124 Q40 44 100 40 Q160 44 154 124 Z"/><rect x="42" y="118" width="116" height="34" rx="4" fill="#0003"/>',
    crew:'<path d="M70 30 Q100 46 130 30 L166 46 L192 156 L160 160 L146 100 L146 178 L54 178 L54 100 L40 160 L8 156 L34 46 Z"/><path d="M70 30 Q100 54 130 30" fill="none" stroke="#0004" stroke-width="4"/><rect x="54" y="168" width="92" height="10" fill="#0003"/>',
    tote:'<path d="M70 78 Q70 24 100 24 Q130 24 130 78" fill="none" stroke="currentColor" stroke-width="7"/><rect x="42" y="74" width="116" height="112" rx="3"/>'
  };
  function svgFor(kind,color){
    var s=document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('viewBox','0 0 200 200');s.setAttribute('aria-hidden','true');s.setAttribute('fill',color);s.style.color=color;
    s.innerHTML=SHIRT[kind]||SHIRT.tee; // fixed strings only
    return s;
  }
  function money(cur,n){var v=Math.round((Number(n)||0)*100)/100;return cur+(v%1?v.toFixed(2):v)}
  function safeUrl(u){u=String(u||'').trim();return /^https:\/\/[^\s"'<>]+$/i.test(u)?u:''}
  function safeImg(u){u=String(u||'').trim();if(/^https:\/\/[^\s"'<>]+$/i.test(u))return u;if(/^[A-Za-z0-9_\-\/.]+$/.test(u)&&u.indexOf('..')<0&&u[0]!=='/')return u;return ''}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
  function hex(c,d){return /^#[0-9a-f]{3,8}$/i.test(String(c))?c:d}
  function clean(p){
    var colors=(Array.isArray(p.colors)?p.colors:[]).map(function(c){return [String(c[0]||''),hex(c[1],'#cccccc')]});
    if(!colors.length)colors=[['Default','#cccccc']];
    return {id:String(p.id||''),name:String(p.name||''),category:String(p.category||'Other'),price:Math.max(0,Number(p.price)||0),
      colors:colors,sizes:(Array.isArray(p.sizes)&&p.sizes.length?p.sizes:['One size']).map(String),kind:SHIRT[p.kind]?p.kind:'tee',
      blurb:String(p.blurb||''),details:(Array.isArray(p.details)?p.details:[]).map(String),payLink:safeUrl(p.payLink),
      image:safeImg(p.image),soldOut:(Array.isArray(p.soldOut)?p.soldOut:[]).map(String)};
  }
  function cleanSite(s){
    s=s||{};
    return {brand:String(s.brand||'Our Brand'),email:/^[^\s@<>"']+@[^\s@<>"']+$/.test(String(s.email||''))?String(s.email):'',
      barText:String(s.barText||''),accent:hex(s.accent,'#b4532a'),freeShippingOver:Math.max(0,Number(s.freeShippingOver)||0),
      checkoutUrl:safeUrl(s.checkoutUrl),about:(Array.isArray(s.about)?s.about:[]).map(String),footer:String(s.footer||''),heroTitle:String(s.heroTitle||''),heroText:String(s.heroText||'')};
  }
  var cached=null;
  function load(){
    if(!cached)cached=fetch('products.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
      var drop=d.drop&&d.drop.date&&!isNaN(Date.parse(d.drop.date))?{label:String(d.drop.label||'Next drop'),ts:Date.parse(d.drop.date)}:null;
      var guides={};Object.keys(d.sizeGuides||{}).forEach(function(k){var g=d.sizeGuides[k]||{};
        guides[k]={title:String(g.title||'Size guide'),cols:(g.cols||[]).map(String),rows:(g.rows||[]).map(function(r){return (r||[]).map(String)}),note:String(g.note||'')}});
      return {site:cleanSite(d.site),cur:String(d.currency||'$'),list:(d.products||[]).map(clean).filter(function(p){return p.id&&p.name}),drop:drop,guides:guides};
    });
    return cached;
  }
  function fail(node){node.textContent='The products could not be loaded. If you opened this file from your computer, view it through your website instead.'}

  // ---- cart
  function getCart(){
    try{var a=JSON.parse(localStorage.getItem(CARTKEY)||'[]');if(!Array.isArray(a))return [];
      return a.filter(function(l){return l&&typeof l.id==='string'&&typeof l.size==='string'&&typeof l.color==='string'&&l.qty>0}).map(function(l){return {id:l.id,color:l.color,size:l.size,qty:Math.min(20,Math.floor(l.qty))}})}catch(e){return []}
  }
  function saveCart(c){try{localStorage.setItem(CARTKEY,JSON.stringify(c))}catch(e){} updateCount()}
  function cartCount(){return getCart().reduce(function(n,l){return n+l.qty},0)}
  function updateCount(){var n=cartCount();Array.prototype.forEach.call(document.querySelectorAll('.cartlink'),function(a){a.textContent='Cart ('+n+')'})}
  function addToCart(id,color,size){
    var c=getCart(),f=c.filter(function(l){return l.id===id&&l.color===color&&l.size===size})[0];
    if(f)f.qty=Math.min(20,f.qty+1);else c.push({id:id,color:color,size:size,qty:1});
    saveCart(c);
  }

  // ---- site settings, countdown
  function svgNS(w,h,inner){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 '+w+' '+h);s.setAttribute('aria-hidden','true');s.innerHTML=inner;return s}
  function applySite(d){
    var s=d.site;
    Array.prototype.forEach.call(document.querySelectorAll('.logo'),function(a){a.textContent=s.brand});
    Array.prototype.forEach.call(document.querySelectorAll('.bigmark'),function(a){a.textContent=s.brand});
    document.body.setAttribute('data-email',s.email);
    document.documentElement.style.setProperty('--acc',s.accent);
    var t=document.body.getAttribute('data-title');document.title=t?t+' - '+s.brand:s.brand;
    var f=$('fText');if(f)f.textContent=s.footer||('\u00a9 '+new Date().getFullYear()+' '+s.brand);
    var ab=$('aboutBody');if(ab&&s.about.length){ab.textContent='';s.about.forEach(function(p){ab.appendChild(el('p','',p))})}
    var ht=$('heroTitle');if(ht&&s.heroTitle)ht.textContent=s.heroTitle;
    var hp=$('heroText');if(hp&&s.heroText)hp.textContent=s.heroText;
    var mf=$('manifesto');if(mf&&s.about[0])mf.textContent=s.about[0];
    var ms=$('manifestoSmall');if(ms&&s.about[1])ms.textContent=s.about[1];
    var bar=$('bar'),band=$('dropBand');
    function tick(){
      var live=d.drop&&d.drop.ts>Date.now();
      var ms2=live?d.drop.ts-Date.now():0,dd=Math.floor(ms2/864e5),hh=Math.floor(ms2%864e5/36e5),mm=Math.floor(ms2%36e5/6e4);
      if(band){
        band.hidden=!live;
        if(live){$('dropLbl').textContent=d.drop.label;$('dDays').firstChild.textContent=String(dd);$('dHrs').firstChild.textContent=('0'+hh).slice(-2);$('dMin').firstChild.textContent=('0'+mm).slice(-2)}
        bar.textContent=s.barText;bar.className='bar';
      }else if(live){bar.textContent=d.drop.label+' in '+dd+'d '+('0'+hh).slice(-2)+'h '+('0'+mm).slice(-2)+'m';bar.className='bar drop'}
      else{bar.textContent=s.barText;bar.className='bar'}
    }
    if(bar){tick();setInterval(tick,30000)}
    updateCount();
  }
  function thumb(p,cur){
    var a=el('a','pcard');a.href='product.html?id='+encodeURIComponent(p.id);
    var im=el('div','pimg');
    if(p.image){var i=document.createElement('img');i.alt=p.name;i.loading='lazy';i.onerror=function(){i.remove();im.appendChild(svgFor(p.kind,p.colors[0][1]))};i.src=p.image;im.appendChild(i)}
    else im.appendChild(svgFor(p.kind,p.colors[0][1]));
    if(p.sizes.every(function(s){return p.soldOut.indexOf(s)>=0}))im.appendChild(el('span','badge','Sold out'));
    a.appendChild(im);
    var pt=el('div','pt');pt.appendChild(el('p','pname',p.name));pt.appendChild(el('span','pp',money(cur,p.price)));a.appendChild(pt);
    a.appendChild(el('p','pmeta',p.category));
    var dots=el('div','dots');p.colors.forEach(function(c){var d=el('span','dot');d.style.background=c[1];d.title=c[0];dots.appendChild(d)});a.appendChild(dots);
    return a;
  }
  function railItem(p,cur){
    var a=el('a','rit');a.href='product.html?id='+encodeURIComponent(p.id);a.setAttribute('aria-label',p.name+', '+money(cur,p.price));
    var h=el('span','hang');h.appendChild(svgNS(200,70,'<path d="M100 5C113 5 119 16 111 23C106 27 100 29 100 38" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round"/><path d="M100 38L20 62Q15 65 20 67L180 67Q185 65 180 62Z" fill="none" stroke="#000" stroke-width="5" stroke-linejoin="round"/>'));a.appendChild(h);
    var g=el('span','garm');g.style.display='block';
    if(p.image){var i=document.createElement('img');i.alt='';i.src=p.image;i.style.cssText='width:100%;display:block';g.appendChild(i)}else g.appendChild(svgFor(p.kind,p.colors[0][1]));
    a.appendChild(g);
    var n=el('span','rname');n.appendChild(el('span','',p.name));n.appendChild(el('span','',money(cur,p.price)));a.appendChild(n);
    a.appendChild(el('span','rsub',p.category));
    return a;
  }
  function home(d){
    var r=$('rail');r.textContent='';d.list.slice(0,10).forEach(function(p){r.appendChild(railItem(p,d.cur))});
    var ix=$('index');ix.textContent='';var cats={},order=[];
    d.list.forEach(function(p){if(!cats[p.category]){cats[p.category]=[];order.push(p.category)}cats[p.category].push(p)});
    order.forEach(function(c){
      var g=el('div','igroup');
      var a=el('a','irow');a.href='shop.html?cat='+encodeURIComponent(c);a.appendChild(el('span','',c));a.appendChild(el('small','',cats[c].length+(cats[c].length===1?' item':' items')));g.appendChild(a);
      var ul=el('ul','ilist');
      cats[c].forEach(function(p){var li=document.createElement('li');var l=el('a','');l.href='product.html?id='+encodeURIComponent(p.id);
        var im=el('span','ith');if(p.image){var i=document.createElement('img');i.alt='';i.loading='lazy';i.onerror=function(){i.remove();im.appendChild(svgFor(p.kind,p.colors[0][1]))};i.src=p.image;im.appendChild(i)}else im.appendChild(svgFor(p.kind,p.colors[0][1]));
        l.appendChild(im);l.appendChild(el('span','inm',p.name));l.appendChild(el('span','ipr',money(d.cur,p.price)));li.appendChild(l);ul.appendChild(li)});
      g.appendChild(ul);ix.appendChild(g);
    });
  }
  function shop(d){
    var all=d.list;
    function draw(){
      var cat=$('cat').value,q=$('q').value.trim().toLowerCase(),sort=$('sort').value;
      var l=all.filter(function(p){return (!cat||p.category===cat)&&(!q||p.name.toLowerCase().indexOf(q)>=0)});
      l.sort(function(a,b){return sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:a.name.localeCompare(b.name)});
      var g=$('grid');g.textContent='';l.forEach(function(p){g.appendChild(thumb(p,d.cur))});
      $('count').textContent=l.length?l.length+' items':'Nothing matches. Try a different search.';
    }
    var cats=[];all.forEach(function(p){if(cats.indexOf(p.category)<0)cats.push(p.category)});
    cats.forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=c;$('cat').appendChild(o)});
    var pre=new URLSearchParams(location.search).get('cat');if(pre&&cats.indexOf(pre)>=0)$('cat').value=pre;draw();
    ['cat','q','sort'].forEach(function(id){$(id).addEventListener('input',draw)});
  }
  function product(d){
    var id=new URLSearchParams(location.search).get('id');
    var p=d.list.filter(function(x){return x.id===id})[0];
    if(!p){$('pdp').textContent='We could not find that product.';return}
    var t=p.name;document.title=t+' - '+d.site.brand;
    var art=$('pArt'),color=p.colors[0],size='';
    function paintArt(){art.textContent='';if(p.image){var i=document.createElement('img');i.alt=p.name;i.src=p.image;art.appendChild(i)}else art.appendChild(svgFor(p.kind,color[1]))}
    $('pName').textContent=p.name;$('pPrice').textContent=money(d.cur,p.price);$('pBlurb').textContent=p.blurb;
    p.details.forEach(function(x){$('pDet').appendChild(el('li','',x))});
    var cw=$('pColors'),sw=$('pSizes'),add=$('pAdd'),buy=$('pBuy'),msg=$('pMsg');
    function drawColors(){cw.textContent='';p.colors.forEach(function(c){var b=el('button','sw'+(c===color?' sel':''));b.type='button';b.style.background=c[1];b.setAttribute('aria-label',c[0]);b.title=c[0];b.addEventListener('click',function(){color=c;$('pColorName').textContent=c[0];paintArt();drawColors()});cw.appendChild(b)})}
    function drawSizes(){sw.textContent='';p.sizes.forEach(function(s){var b=el('button','chip'+(s===size?' sel':''),s);b.type='button';if(p.soldOut.indexOf(s)>=0){b.disabled=true;b.title='Sold out'}b.addEventListener('click',function(){size=s;drawSizes();upd()});sw.appendChild(b)})}
    function upd(){add.disabled=!size;add.textContent=size?'Add to cart':'Select a size';buy.hidden=!(p.payLink&&size);msg.textContent=''}
    add.addEventListener('click',function(){if(!size)return;addToCart(p.id,color[0],size);msg.textContent='';var a=el('a','',' View cart');a.href='cart.html';msg.appendChild(document.createTextNode('Added to your cart.'));msg.appendChild(a)});
    buy.addEventListener('click',function(){if(p.payLink)window.location.href=p.payLink});
    // size guide
    var g=d.guides[p.category];var gl=$('guideLink');
    if(g&&g.rows.length){
      gl.hidden=false;
      gl.addEventListener('click',function(){
        $('gTitle').textContent=g.title;var tb=$('gTable');tb.textContent='';
        var hr=document.createElement('tr');g.cols.forEach(function(c){hr.appendChild(el('th','',c))});tb.appendChild(hr);
        g.rows.forEach(function(r){var tr=document.createElement('tr');r.forEach(function(c){tr.appendChild(el('td','',c))});tb.appendChild(tr)});
        $('gNote').textContent=g.note;$('guide').hidden=false;$('gClose').focus();
      });
      $('gClose').addEventListener('click',function(){$('guide').hidden=true;gl.focus()});
      $('guide').addEventListener('click',function(e){if(e.target===$('guide'))$('guide').hidden=true});
      document.addEventListener('keydown',function(e){if(e.key==='Escape')$('guide').hidden=true});
    }
    $('pColorName').textContent=color[0];paintArt();drawColors();drawSizes();upd();
    var rel=$('related');d.list.filter(function(x){return x.id!==p.id}).slice(0,4).forEach(function(x){rel.appendChild(thumb(x,d.cur))});
  }
  function cart(d){
    var box=$('cartLines'),sum=$('cartSum'),empty=$('cartEmpty'),co=$('checkout'),note=$('coNote');
    function lines(){return getCart().map(function(l){var p=d.list.filter(function(x){return x.id===l.id})[0];return p?{l:l,p:p}:null}).filter(Boolean)}
    function draw(){
      var ls=lines();box.textContent='';
      empty.hidden=ls.length>0;sum.hidden=!ls.length;
      var sub=0;
      ls.forEach(function(x){
        var tot=x.p.price*x.l.qty;sub+=tot;
        var row=el('div','crow');
        var im=el('div','cimg');if(x.p.image){var i=document.createElement('img');i.alt='';i.src=x.p.image;im.appendChild(i)}else{var cc=x.p.colors.filter(function(c){return c[0]===x.l.color})[0]||x.p.colors[0];im.appendChild(svgFor(x.p.kind,cc[1]))}
        row.appendChild(im);
        var info=el('div','cinfo');var a=el('a','',x.p.name);a.href='product.html?id='+encodeURIComponent(x.p.id);info.appendChild(a);
        info.appendChild(el('div','note',x.l.color+' · '+x.l.size+' · '+money(d.cur,x.p.price)+' each'));
        var q=el('div','qty');
        function setQty(n){var c=getCart();c.forEach(function(k){if(k.id===x.l.id&&k.color===x.l.color&&k.size===x.l.size)k.qty=n});saveCart(c.filter(function(k){return k.qty>0}));draw()}
        var m=el('button','chip','−');m.type='button';m.setAttribute('aria-label','Fewer');m.addEventListener('click',function(){setQty(x.l.qty-1)});
        var pl=el('button','chip','+');pl.type='button';pl.setAttribute('aria-label','More');pl.addEventListener('click',function(){setQty(Math.min(20,x.l.qty+1))});
        q.appendChild(m);q.appendChild(el('span','qn',String(x.l.qty)));q.appendChild(pl);
        var rm=el('button','link','Remove');rm.type='button';rm.addEventListener('click',function(){setQty(0)});q.appendChild(rm);
        info.appendChild(q);row.appendChild(info);row.appendChild(el('div','price',money(d.cur,tot)));box.appendChild(row);
      });
      $('subtotal').textContent=money(d.cur,sub);
      var fs=d.site.freeShippingOver,sn=$('shipNote');
      sn.textContent=!fs?'Shipping is calculated at checkout.':(sub>=fs?'You get free shipping.':'Add '+money(d.cur,fs-sub)+' more for free shipping.');
      co.textContent=d.site.checkoutUrl?'Checkout':'Send order request';
      note.textContent=d.site.checkoutUrl?'':'Online payment is not connected yet, so this sends your order to the shop by email and they will reply with payment details.';
    }
    co.addEventListener('click',function(){
      var ls=lines();if(!ls.length)return;
      if(d.site.checkoutUrl){window.location.href=d.site.checkoutUrl;return}
      var sub=0,body=['Hi, I would like to order:',''];
      ls.forEach(function(x){sub+=x.p.price*x.l.qty;body.push(x.l.qty+' x '+x.p.name+' ('+x.l.color+', '+x.l.size+') - '+money(d.cur,x.p.price*x.l.qty))});
      body.push('','Subtotal: '+money(d.cur,sub),'','Name:','Shipping address:');
      if(!d.site.email){note.textContent='The shop has not set an email address yet.';return}
      window.location.href='mailto:'+d.site.email+'?subject='+encodeURIComponent('Order request')+'&body='+encodeURIComponent(body.join('\n'));
    });
    draw();
  }
  var pg=$('rail')?home:$('grid')?shop:$('pdp')?product:$('cartLines')?cart:null;
  load().then(function(d){applySite(d);if(pg)pg(d)}).catch(function(){var n=$('rail')||$('count')||$('pdp')||$('cartLines');if(n)fail(n);updateCount()});
  window.QH={clean:clean,cleanSite:cleanSite,svgFor:svgFor,safeUrl:safeUrl,getCart:getCart};
})();
