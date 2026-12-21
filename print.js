(function(){
var C=window.CONFIG||{},B=(C.api||'').replace(/\/$/,''),$=function(s){return document.querySelector(s)},q=new URLSearchParams(location.search),id=q.get('o')||'',type=q.get('t')||'struk',tok='';
try{tok=sessionStorage.getItem('dsTok')||localStorage.getItem('dsTokL')||''}catch(e){}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function rp(n){return 'Rp'+Number(n||0).toLocaleString('id-ID')}
function dt(t){return new Date(t).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}
var PG={struk:'@page{size:80mm 200mm;margin:2mm}',label:'@page{size:100mm 150mm;margin:4mm}',bukti:'@page{size:A5;margin:10mm}'};
$('#pg').textContent=PG[type]||PG.struk;
$('#tp').innerHTML=[['struk','Struk'],['label','Label'],['bukti','Bukti bayar']].map(function(x){return '<a class="'+(x[0]===type?'on':'')+'" href="?o='+encodeURIComponent(id)+'&t='+x[0]+'">'+x[1]+'</a>'}).join(' ');
async function get(p,blob){var r=await fetch(B+p,{headers:{Authorization:'Bearer '+tok}});if(!r.ok)throw new Error(r.status===401?'Sesi habis. Login lagi di halaman admin, lalu buka cetak dari sana.':'Gagal memuat ('+r.status+')');return blob?r.blob():r.json()}
var PAID=['dibayar','dikemas','dikirim','selesai'];
function struk(o,s){return '<div class="struk"><img class="logo" src="'+esc(C.logo)+'" alt=""><div class="c big">'+esc(s.name)+'</div><div class="c">'+esc(s.addr)+(s.wa?'<br>WA '+esc(s.wa):'')+'</div><hr>'
 +'<div>No: <b>'+esc(o.id)+'</b><br>Tgl: '+dt(o.t)+'<br>Pembeli: '+esc(o.cust.nama)+'</div><hr>'
 +o.items.map(function(i){return '<div class="r"><span>'+esc(i.n)+' ('+esc(i.s)+')<br>'+i.q+' x '+rp(i.p)+'</span><span>'+rp(i.p*i.q)+'</span></div>'}).join('')+'<hr>'
 +'<div class="r"><span>Subtotal</span><span>'+rp(o.sub)+'</span></div><div class="r"><span>Ongkir'+(o.courier?' ('+esc(o.courier)+')':'')+'</span><span>'+(o.ship?rp(o.ship.cost):'-')+'</span></div><div class="r big"><span>TOTAL</span><span>'+rp(o.total)+'</span></div><hr>'
 +'<div class="c"><b>'+(o.status==='batal'?'DIBATALKAN':PAID.indexOf(o.status)>-1?'LUNAS':'BELUM DIBAYAR')+'</b><br>Pembayaran: QRIS / transfer<br><br>Terima kasih sudah berbelanja!</div></div>'}
function label(o,s){var w=o.items.reduce(function(a,i){return a+(i.w||300)*i.q},0);return '<div class="label"><div class="r" style="align-items:center;margin-bottom:6px"><img src="'+esc(C.logo)+'" alt="" style="width:34px"><span class="big">'+esc(o.courier||'KURIR')+'</span></div>'
 +'<div class="bx"><small>PENGIRIM</small><b>'+esc(s.name)+'</b><br>'+esc(s.addr)+(s.wa?'<br>WA '+esc(s.wa):'')+'</div>'
 +'<div class="bx" style="font-size:14px"><small>PENERIMA</small><b>'+esc(o.cust.nama)+'</b><br>'+esc(o.cust.hp)+'<br>'+esc(o.cust.alamat)+(o.cust.dest?'<br><b>'+esc(o.cust.dest)+'</b>':'')+'</div>'
 +'<div class="bx"><small>ISI PAKET · BERAT '+w+' g · ORDER '+esc(o.id)+'</small>'+o.items.map(function(i){return esc(i.n)+' ('+esc(i.s)+') x'+i.q}).join('<br>')+'</div>'
 +'<div class="resi">'+(o.resi?esc(o.resi):'RESI: ______________')+'</div>'+(o.note?'<div>Catatan: '+esc(o.note)+'</div>':'')+'</div>'}
function bukti(o,s,px){var ok=PAID.indexOf(o.status)>-1,lg=o.log.filter(function(l){return l.s==='dibayar'})[0];return '<div class="bukti"><div class="r" style="align-items:center"><div><div class="big">BUKTI PEMBAYARAN</div>'+esc(s.name)+'<br>'+esc(s.addr)+'</div><img src="'+esc(C.logo)+'" alt="" style="width:48px"></div><hr>'
 +'<table><tr><td width="38%">No. pesanan</td><td><b>'+esc(o.id)+'</b></td></tr><tr><td>Tanggal pesan</td><td>'+dt(o.t)+'</td></tr><tr><td>Pembeli</td><td>'+esc(o.cust.nama)+' ('+esc(o.cust.hp)+')</td></tr><tr><td>Total dibayar</td><td class="big">'+rp(o.total)+'</td></tr><tr><td>Metode</td><td>QRIS / transfer</td></tr><tr><td>Status</td><td>'+(o.status==='batal'?'Dibatalkan':ok?'Terverifikasi'+(lg?' pada '+dt(lg.t):''):'Belum diverifikasi')+'</td></tr></table>'
 +(px?'<div style="margin-top:8px"><b>Bukti dari pembeli</b><img class="px" src="'+px+'" alt="Bukti bayar"></div>':'<p>Belum ada bukti yang diunggah pembeli.</p>')
 +(o.status==='batal'?'<span class="stamp x">DIBATALKAN</span>':ok?'<span class="stamp">TERVERIFIKASI</span>':'')+'</div>'}
(async function(){try{
 if(!B||!tok)throw new Error('Silakan login di halaman admin dulu, lalu buka cetak dari daftar pesanan.');
 var o=await get('/api/admin/order?id='+encodeURIComponent(id)),st=await (await fetch(B+'/api/store')).json(),se=st.settings||{},s={name:C.name,wa:se.wa||C.wa,addr:se.addr||''},px='';
 if(type==='bukti'&&o.proof)px=URL.createObjectURL(await get('/api/admin/file?k='+encodeURIComponent(o.proof),true));
 $('#sheet').innerHTML=type==='label'?label(o,s):type==='bukti'?bukti(o,s,px):struk(o,s);document.title=type+' '+o.id
}catch(e){$('#sheet').textContent=e.message}})();
})();
