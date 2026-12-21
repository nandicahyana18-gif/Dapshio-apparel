(function(){
var C=window.CONFIG,$=function(s){return document.querySelector(s)},P=[],cat='all',term='',sel={},cart=[],ob=false,ST={},dst,co={nama:'',hp:'',email:'',alamat:'',dest:null,q:'',sug:[],opts:[],pick:-1,man:'',ld:false},KN={jne:'JNE',jnt:'J&T',sicepat:'SiCepat',anteraja:'AnterAja',pos:'POS Indonesia',tiki:'TIKI',ninja:'Ninja Xpress'};
try{cart=JSON.parse(localStorage.getItem('dsCart')||'[]')}catch(e){}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function rp(n){return 'Rp'+Number(n||0).toLocaleString('id-ID')}
function ks(p){return Object.keys(p.z||{})}
function tot(p){return ks(p).reduce(function(a,k){return a+(+p.z[k]||0)},0)}
function wl(t){return 'https://wa.me/'+C.wa+'?text='+encodeURIComponent(t)}
function prod(id){return P.filter(function(p){return p.id===id})[0]}
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on')},3200)}
function saveC(){try{localStorage.setItem('dsCart',JSON.stringify(cart))}catch(e){}}
function base(){return (C.api||'').replace(/\/$/,'')}
function logo(){var l=esc(C.logo);return '<span class="la"><img src="'+l+'" alt="Logo '+esc(C.name)+'"><i class="sh" style="--m:url('+l+')"></i></span>'}
function cats(){var c=[];P.forEach(function(p){if(p.c&&c.indexOf(p.c)<0)c.push(p.c)});return c}
function shell(){var sp='';
 try{if(!sessionStorage.dsSp){sessionStorage.dsSp='1';sp='<div id="splash"><div>'+logo()+'<b>'+esc(C.name.toUpperCase())+'</b></div></div>';setTimeout(function(){var e=$('#splash');if(e)e.remove()},2700)}}catch(e){}
 $('#root').innerHTML=sp+'<div class="frame"><div class="top"><span>'+esc(C.promo)+'</span><span class="rt"><a class="wa" href="'+wl('Halo '+C.name+', saya mau tanya.')+'" target="_blank" rel="noopener">Chat WhatsApp</a></span></div>'
 +'<div class="bar"><div class="brand">'+logo()+'<span>'+esc(C.name)+'</span></div><label class="search"><input id="q" type="search" placeholder="Cari baju (mis. kaos)" aria-label="Cari baju"></label><nav class="nav"><a href="#katalog">Katalog</a><a href="#cara">Cara pesan</a><a href="#" data-a="qris">Bayar QRIS</a><a href="lacak.html">Lacak pesanan</a></nav><button class="cartb" data-a="cart">Keranjang<b id="cn">0</b></button><a class="buy" href="'+wl('Halo '+C.name+', saya mau pesan baju.')+'" target="_blank" rel="noopener">PESAN VIA WA</a></div>'
 +'<section class="hero"'+(C.banner?' style="background-image:linear-gradient(90deg,rgba(6,40,20,.88),rgba(6,40,20,.3)),url('+esc(C.banner)+')"':'')+'><div class="ht"><small>KOLEKSI TERBARU</small><h1>'+esc(C.name)+'</h1><p>'+esc(C.tag)+'</p><a class="go" href="#katalog">LIHAT KOLEKSI</a></div><div class="hl" id="hl">'+logo()+'<s></s><s></s><s></s><s></s></div></section>'
 +'<div class="filters" id="f"></div><main class="grid" id="katalog"><p class="emp">Memuat katalog...</p></main>'
 +'<div class="info" id="cara"><span><b>1. Pilih baju</b> dan ukuran yang tersedia.</span><span><b>2. Masukkan keranjang</b>, lalu kirim pesanan via WhatsApp.</span><span><b>3. Bayar dengan QRIS</b> dan kirim bukti bayar.</span><button class="qb" data-a="qris">Lihat QRIS</button></div><footer>© '+new Date().getFullYear()+' '+esc(C.name.toUpperCase())+'</footer></div>';
 var h=$('#hl'),w=h.parentNode;w.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/r.width,y=(e.clientY-r.top-r.height/2)/r.height;h.style.transform='perspective(600px) rotateY('+x*16+'deg) rotateX('+(-y*16)+'deg)'});
 w.addEventListener('pointerleave',function(){h.style.transform=''});
 $('#q').addEventListener('input',function(e){term=e.target.value;grid()});
 cn();var n=0,tm;[].forEach.call(document.querySelectorAll('.brand,#hl'),function(x){x.addEventListener('click',function(){n++;clearTimeout(tm);tm=setTimeout(function(){n=0},2500);if(n>=5)location.href='admin.html'})})}
function cnt(c){return P.filter(function(p){return c==='all'||(c==='Diskon'?p.o>p.p:p.c===c)}).length}
function fl(){$('#f').innerHTML='<span class="lb">FILTER</span>'+['all'].concat(cats(),['Diskon']).map(function(c){return '<button data-a="f" data-c="'+esc(c)+'" class="'+(c===cat?'on':'')+'">'+(c==='all'?'SEMUA':esc(c).toUpperCase())+' <small>('+cnt(c)+')</small></button>'}).join('')}
function thumb(p){return p.img?'<img src="'+esc(p.img)+'" alt="'+esc(p.n)+'" loading="lazy">':'<svg style="fill:'+esc(p.col||'#d4a537')+'"><use href="#'+esc(p.s||'tee')+'"/></svg>'}
function card(p){var t=tot(p),s=sel[p.id];if(!s||!(p.z[s]>0))s=ks(p).filter(function(k){return p.z[k]>0})[0]||'';sel[p.id]=s;
 return '<article class="card"><div class="th"'+(p.bg&&!p.img?' style="background:'+esc(p.bg)+'"':'')+'>'+thumb(p)+(p.b?'<span class="bd'+(p.b==='Diskon'?' d':'')+'">'+esc(p.b)+'</span>':'')+(t>0&&t<=3?'<span class="low">Sisa '+t+'</span>':'')+(t===0?'<div class="out">HABIS</div>':'')+'</div><h3>'+esc(p.n)+'</h3><div class="cat">'+esc(p.c)+'</div><div class="pr">'+(p.o>p.p?'<s>'+rp(p.o)+'</s>':'')+rp(p.p)+'</div>'
 +'<div class="chips">'+ks(p).map(function(k){return '<button class="chip'+(k===s?' on':'')+'" data-a="sz" data-id="'+esc(p.id)+'" data-s="'+esc(k)+'"'+(p.z[k]>0?'':' disabled')+'>'+esc(k)+'</button>'}).join('')+'</div>'
 +'<div class="row"><button class="add" data-a="add" data-id="'+esc(p.id)+'"'+(s?'':' disabled')+'>+ Keranjang</button><a class="wb" target="_blank" rel="noopener" href="'+wl('Halo '+C.name+', saya mau pesan '+p.n+(s?' ukuran '+s:'')+' ('+rp(p.p)+'). Apakah masih tersedia?')+'">WA</a></div></article>'}
function grid(){var t=term.trim().toLowerCase(),l=P.filter(function(p){return(cat==='all'||(cat==='Diskon'?p.o>p.p:p.c===cat))&&(!t||p.n.toLowerCase().indexOf(t)>-1)});
 $('#katalog').innerHTML=l.length?l.map(card).join(''):'<p class="emp">'+(P.length?'Baju tidak ditemukan. Coba kata kunci atau kategori lain.':'Katalog masih kosong.')+'</p>'}
function cn(){var n=cart.reduce(function(a,i){return a+i.q},0),e=$('#cn');if(e)e.textContent=n}
function lay(h){var l=$('#layer');if(!l){l=document.createElement('div');l.id='layer';document.body.appendChild(l);l.addEventListener('click',function(e){if(e.target===l)l.classList.remove('on')})}l.innerHTML=h;l.classList.add('on')}
function shipI(){var o=co.opts[co.pick];if(o)return{c:o.cost,t:o.name+' '+o.service+' - '+rp(o.cost)+(o.etd?' (est. '+o.etd+')':'')};if(co.man)return{c:0,t:co.man+' (ongkir dikonfirmasi admin)'};return{c:0,t:''}}
function msg(){var n=0,ln=cart.map(function(i,x){var p=prod(i.id);if(!p)return'';n+=p.p*i.q;return (x+1)+'. '+p.n+' ('+i.s+') x'+i.q+' = '+rp(p.p*i.q)}).filter(Boolean),s=shipI();
 return {sub:n,s:s.c,n:n+s.c,t:'Halo '+C.name+', saya mau pesan:\n'+ln.join('\n')+'\n\nSubtotal: '+rp(n)+(s.t?'\nPengiriman: '+s.t:'')+'\nTotal: '+rp(n+s.c)+(co.man&&!s.c?' (belum termasuk ongkir)':'')+'\n\nNama: '+co.nama+'\nNo. HP: '+co.hp+'\nAlamat: '+co.alamat+(co.dest?'\nKota/Kecamatan: '+co.dest.label:'')+'\nPembayaran: QRIS / transfer'}}
function kur(){return (C.couriers&&C.couriers.length?C.couriers:['jne','jnt','sicepat','anteraja','pos']).map(function(k){return KN[k]||k}).concat(['Kurir instan (GoSend/Grab)','Ambil di tempat'])}
function opsV(){if(co.ld)return '<p class="note">Mengecek ongkir...</p>';return co.opts.map(function(o,i){return '<button class="op'+(i===co.pick?' on':'')+'" data-a="pk" data-i="'+i+'"><span>'+esc(o.name)+' '+esc(o.service)+(o.etd?'<br><small>Estimasi '+esc(o.etd)+'</small>':'')+'</span><b>'+rp(o.cost)+'</b></button>'}).join('')}
function cartV(){cart=cart.filter(function(i){return prod(i.id)});saveC();cn();var m=msg();
 var f=cart.length?'<div class="fm2"><input id="co-n" placeholder="Nama penerima" value="'+esc(co.nama)+'"><input id="co-h" inputmode="tel" placeholder="No. HP / WhatsApp" value="'+esc(co.hp)+'">'+(ST.mayar?'<input id="co-e" type="email" autocomplete="email" placeholder="Email (untuk bukti pembayaran)" value="'+esc(co.email)+'">':'')+'<textarea id="co-a" rows="2" placeholder="Alamat lengkap (jalan, RT/RW, patokan)">'+esc(co.alamat)+'</textarea>'+(ST.ship?'<input id="co-d" autocomplete="off" placeholder="Cari kota / kecamatan tujuan" value="'+esc(co.dest?co.dest.label:co.q)+'"><div class="dl" id="dl"></div><button class="btn" data-a="cost" style="padding:10px">Cek ongkir</button><div id="ops">'+opsV()+'</div>':'<select id="co-m" aria-label="Kurir"><option value="">Pilih kurir</option>'+kur().map(function(k){return '<option'+(k===co.man?' selected':'')+'>'+esc(k)+'</option>'}).join('')+'</select>')+'</div>':'';
 lay('<div class="box"><button class="x" data-a="close" aria-label="Tutup">×</button><h2>Keranjang</h2>'+(cart.length?cart.map(function(i,x){var p=prod(i.id);return '<div class="ci"><div class="t">'+thumb(p)+'</div><div class="m"><b>'+esc(p.n)+'</b><br>Ukuran '+esc(i.s)+' · '+rp(p.p)+'</div><div class="q"><button data-a="qm" data-x="'+x+'" aria-label="Kurangi">−</button>'+i.q+'<button data-a="qp" data-x="'+x+'" aria-label="Tambah">+</button></div></div>'}).join('')+'<div class="sm2" style="margin-top:12px"><span>Subtotal</span><span>'+rp(m.sub)+'</span></div><div class="sm2"><span>Ongkir</span><span>'+(m.s?rp(m.s):'belum dihitung')+'</span></div><div class="tt"><span>Total</span><span>'+rp(m.n)+'</span></div>'+f+'<div class="col" style="margin-top:12px"><button class="btn" data-a="send" style="padding:12px">Kirim pesanan via WhatsApp</button><button class="ghost" data-a="qris">Bayar dengan QRIS</button></div><p class="note">Stok dikonfirmasi admin lewat WhatsApp sebelum pembayaran.</p>':'<p class="note">Keranjang masih kosong.</p>')+'</div>')}
async function dsearch(){var q=co.q.trim(),b=$('#dl');if(!b)return;if(q.length<3){b.innerHTML='';return}
 try{var r=await fetch(base()+'/api/dest?q='+encodeURIComponent(q)),d=await r.json();co.sug=d.results||[];b.innerHTML=co.sug.map(function(x,i){return '<button data-a="dp" data-i="'+i+'">'+esc(x.label)+'</button>'}).join('')}catch(e){}}
async function cost(){if(!co.dest){toast('Pilih kota/kecamatan tujuan dulu.');return}co.ld=true;var o=$('#ops');if(o)o.innerHTML=opsV();
 try{var r=await fetch(base()+'/api/shipping',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({destination:co.dest.id,items:cart})}),d=await r.json();if(!r.ok)throw new Error('x');co.opts=d.options||[];co.pick=-1;if(!co.opts.length)toast('Tidak ada layanan untuk tujuan ini.')}
 catch(e){co.opts=[];toast('Gagal cek ongkir. Coba lagi atau hubungi admin.')}
 co.ld=false;cartV()}
async function send(){var m=msg();if(!co.nama.trim()||!co.hp.trim()||!co.alamat.trim()){toast('Lengkapi nama, no. HP, dan alamat.');return}
 if(ST.mayar&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(co.email.trim())){toast('Isi email yang valid untuk bukti pembayaran.');return}
 if(ST.ship){if(!co.dest){toast('Pilih kota/kecamatan tujuan.');return}if(co.pick<0){toast('Cek ongkir, lalu pilih kurir.');return}}else if(!co.man){toast('Pilih kurir dulu.');return}
 if(!C.api){window.open(wl(m.t),'_blank','noopener');return}
 if(ob)return;ob=true;var bt=$('[data-a=send]');if(bt){bt.disabled=true;bt.textContent='Memproses pesanan...'}
 try{var o=co.opts[co.pick],r=await fetch(base()+'/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cust:{nama:co.nama,hp:co.hp,email:co.email,alamat:co.alamat,destLabel:co.dest?co.dest.label:''},items:cart.map(function(i){return{id:i.id,s:i.s,q:i.q}}),destId:ST.ship&&co.dest?co.dest.id:'',ship:ST.ship&&o?{name:o.name,service:o.service}:null,courier:co.man})}),d=await r.json();
  ob=false;if(!r.ok){toast(d.error||'Gagal membuat pesanan');if(r.status===409)await refresh();cartV();return}
  var k=co.hp.replace(/\D/g,'').slice(-4),t='Halo '+C.name+', saya membuat pesanan No. '+d.id+'.\n'+m.t.split('\n').slice(1).join('\n');
  try{localStorage.setItem('dsLast',JSON.stringify({id:d.id,k:k}))}catch(e){}
  ST.pay=d.total;cart=[];saveC();cn();co.opts=[];co.pick=-1;doneV(d,t,k);refresh()}
 catch(e){ob=false;toast('Koneksi bermasalah. Coba lagi.');cartV()}}
function doneV(d,t,k){lay('<div class="box"><button class="x" data-a="close" aria-label="Tutup">×</button><h2>Pesanan tercatat</h2><p class="note" style="margin:0 0 12px">No. pesanan <b style="font-size:16px;color:var(--ink)">'+esc(d.id)+'</b><br>Total <b>'+rp(d.total)+'</b>. Stok sudah dicadangkan untuk Anda. Bayar dalam '+d.hours+' jam, jika tidak pesanan dibatalkan otomatis.</p><div class="col">'+(d.payUrl?'<a class="btn" style="padding:13px;background:var(--gold);color:#2a1d00;font-weight:700" href="'+esc(d.payUrl)+'">Bayar sekarang (QRIS, VA, e-wallet)</a>':'')+'<a class="btn" style="padding:12px" target="_blank" rel="noopener" href="'+wl(t)+'">Kirim detail via WhatsApp</a><button class="ghost" data-a="qris">Bayar dengan QRIS</button><a class="ghost" style="padding:11px;text-align:center" href="lacak.html?o='+esc(d.id)+'&k='+k+'">Unggah bukti bayar / lacak pesanan</a></div><p class="note">Simpan nomor pesanan. Anda bisa melacaknya kapan saja lewat menu Lacak pesanan.</p></div>')}
async function refresh(){if(!C.api)return;try{var r=await fetch(base()+'/api/store',{cache:'no-cache'}),d=await r.json();if(d.products&&d.products.length){P=d.products;fl();grid()}}catch(e){}}
function qrisV(){var m=msg();if(!m.n&&ST.pay)m.n=ST.pay;lay('<div class="box"><button class="x" data-a="close" aria-label="Tutup">×</button><h2>Bayar dengan QRIS</h2><img class="qr" src="'+esc(C.qris)+'" alt="QRIS '+esc(C.qrisName)+'"><p class="note">Atas nama <b>'+esc(C.qrisName)+'</b>. Buka aplikasi bank atau e-wallet, scan, lalu isi nominal'+(m.n?' <b>'+rp(m.n)+'</b>':'')+'. Setelah bayar, kirim bukti ke WhatsApp admin.</p><div class="col" style="margin-top:12px"><a class="btn" style="padding:12px" target="_blank" rel="noopener" href="'+wl('Halo '+C.name+', saya sudah bayar via QRIS'+(m.n?' sebesar '+rp(m.n):'')+'. Ini bukti bayarnya.')+'">Kirim bukti bayar via WhatsApp</a></div></div>')}
document.addEventListener('click',function(e){var el=e.target.closest('[data-a]');if(!el)return;var a=el.dataset.a,id=el.dataset.id;
 if(a==='f'){cat=el.dataset.c;fl();grid()}
 else if(a==='sz'){sel[id]=el.dataset.s;grid()}
 else if(a==='add'){var p=prod(id),s=sel[id],i=cart.filter(function(c){return c.id===id&&c.s===s})[0],mx=+p.z[s]||0;if(i){if(i.q>=mx){toast('Stok ukuran '+s+' tinggal '+mx);return}i.q++}else cart.push({id:id,s:s,q:1});saveC();cn();toast(p.n+' ('+s+') masuk keranjang')}
 else if(a==='cart'){cartV()}
 else if(a==='qris'){e.preventDefault();qrisV()}
 else if(a==='qp'||a==='qm'){var x=+el.dataset.x,it=cart[x],pp=prod(it.id);if(a==='qp'){if(it.q>=(+pp.z[it.s]||0)){toast('Stok ukuran '+it.s+' tinggal '+pp.z[it.s]);return}it.q++}else{it.q--;if(it.q<1)cart.splice(x,1)}cartV()}
 else if(a==='close'){$('#layer').classList.remove('on')}
 else if(a==='dp'){co.dest=co.sug[+el.dataset.i];co.q=co.dest.label;co.opts=[];co.pick=-1;cartV()}
 else if(a==='cost'){cost()}
 else if(a==='pk'){co.pick=+el.dataset.i;cartV()}
 else if(a==='send'){send()}});
document.addEventListener('input',function(e){var t=e.target,i=t.id;if(i==='co-n')co.nama=t.value;else if(i==='co-h')co.hp=t.value;else if(i==='co-e')co.email=t.value;else if(i==='co-a')co.alamat=t.value;else if(i==='co-m')co.man=t.value;
 else if(i==='co-d'){co.q=t.value;co.dest=null;co.opts=[];co.pick=-1;var o=$('#ops');if(o)o.innerHTML='';clearTimeout(dst);dst=setTimeout(dsearch,350)}});
async function init(){
 try{if(C.api){var r=await fetch(base()+'/api/store',{cache:'no-cache'}),d=await r.json(),s=d.settings||{};['promo','tag','wa','couriers'].forEach(function(k){if(s[k]&&(!Array.isArray(s[k])||s[k].length))C[k]=s[k]});ST.ship=!!d.ship;ST.mayar=!!d.mayar;if(d.products&&d.products.length)P=d.products}}catch(e){}
 if(!P.length){try{var r2=await fetch('products.json',{cache:'no-cache'}),d2=await r2.json();P=Array.isArray(d2)?d2:(d2.products||[])}catch(e){}}
 shell();fl();grid()}
init();
})();
