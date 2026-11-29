(function(){
'use strict';
var SESS='bropass_pw',API='/.netlify/functions/';
var QS=[
{t:'ブロスタパスは欲しいですか？',o:['はい','いいえ'],s:'欲しい？'},
{t:'あなたはこれからブロスタを続ける予定ですか？',o:['はい','いいえ'],s:'続ける予定？'},
{t:'私のアカウントを見つけたプラットフォームを選択してください。',o:['YouTube','インスタ','友達から','その他'],s:'プラットフォーム'},
{t:'ブロスタの大体のトロフィー数を教えてください。',o:['1万未満','2万〜5万トロ','6万〜9万トロ','10万トロ以上'],s:'トロフィー数'},
{t:'年齢層を教えてください。',o:['小学生','中高生','大学生','社会人','答えたくない'],s:'年齢層'}];
var DEVICES=['iPhone','Androidスマートフォン','iPad','Androidタブレット','Windowsパソコン','Mac','その他'];
var $=function(id){return document.getElementById(id)};
var DATA=[];
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function load(){return DATA}
function post(fn,body){return fetch(API+fn,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
function pw(){try{return sessionStorage.getItem(SESS)||''}catch(e){return''}}
function fetchRows(){return post('admin',{password:pw(),action:'list'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){DATA=j.rows.map(function(r){return{id:r.id,a:[r.a1,r.a2,r.a3,r.a4,r.a5],device:r.device,at:Date.parse(r.created_at)}})})}
function device(){
var u=navigator.userAgent||'',p=navigator.platform||'',tp=navigator.maxTouchPoints||0;
if(/iPhone|iPod/.test(u))return'iPhone';
if(/iPad/.test(u)||(p==='MacIntel'&&tp>1))return'iPad';
if(/Android/.test(u))return/Mobile/.test(u)?'Androidスマートフォン':'Androidタブレット';
if(/Win/.test(p)||/Windows/.test(u))return'Windowsパソコン';
if(/Mac/.test(p)||/Macintosh/.test(u))return'Mac';
return'その他'}
function show(id){['survey','thanks','login','admin'].forEach(function(x){$(x).hidden=x!==id})}

/* ===== アンケート ===== */
var idx=0,ans=[null,null,null,null,null],sent=false;
function render(){
var el=$('step'),n=QS.length;
if(idx>=n){
$('progressArea').hidden=true;
el.innerHTML='<h2>回答内容の確認</h2><ul class="sum">'+QS.map(function(q,i){return'<li><small>'+(i+1)+'. '+esc(q.t)+'</small>'+esc(ans[i])+'</li>'}).join('')+'</ul><p class="note">端末の種類：'+esc(device())+'（自動で記録されます）</p><div class="nav"><button class="btn" id="back">戻る</button><button class="btn primary" id="send">送信する</button></div>';
$('back').onclick=function(){idx=n-1;render()};
$('send').onclick=submit;return}
$('progressArea').hidden=false;
$('count').textContent=(idx+1)+' / '+n;
$('barFill').style.width=((idx+1)/n*100)+'%';
var q=QS[idx];
el.innerHTML='<h2 class="q">第'+(idx+1)+'問　'+esc(q.t)+'</h2><div class="opts" role="radiogroup">'+q.o.map(function(o){return'<button type="button" class="opt'+(ans[idx]===o?' sel':'')+'" role="radio" aria-checked="'+(ans[idx]===o)+'" data-v="'+esc(o)+'"><span class="dot"></span>'+esc(o)+'</button>'}).join('')+'</div><p class="err" id="qerr" role="alert"></p><div class="nav">'+(idx>0?'<button class="btn" id="back">戻る</button>':'')+'<button class="btn primary" id="next">'+(idx===n-1?'確認して送信へ':'次へ')+'</button></div>';
Array.prototype.forEach.call(el.querySelectorAll('.opt'),function(b){b.onclick=function(){ans[idx]=b.getAttribute('data-v');$('qerr').textContent='';Array.prototype.forEach.call(el.querySelectorAll('.opt'),function(x){var s=x===b;x.classList.toggle('sel',s);x.setAttribute('aria-checked',s)})}});
if($('back'))$('back').onclick=function(){idx--;render()};
$('next').onclick=function(){if(!ans[idx]){$('qerr').textContent='選択肢をひとつ選んでください。';return}idx++;render()}}
function submit(){
if(sent)return;sent=true;
var b=$('send');b.disabled=true;b.textContent='送信中…';
post('submit',{a:ans,device:device()}).then(function(r){if(!r.ok)throw new Error(r.status);show('thanks')}).catch(function(){sent=false;b.disabled=false;b.textContent='送信する';alert('送信に失敗しました。通信状況を確認して、もう一度お試しください。')})}

/* ===== 管理画面 ===== */
function fmt(t){return new Date(t).toLocaleString('ja-JP')}
function pct(n,t){return t?(n/t*100).toFixed(1)+'%':'0%'}
function count(d,get,labels){return labels.map(function(l){return{l:l,n:d.filter(function(r){return get(r)===l}).length}})}
function chart(title,rows,total){
return'<div class="card"><h3>'+esc(title)+'</h3>'+rows.map(function(r){var w=total?r.n/total*100:0;return'<div class="row"><span>'+esc(r.l)+'</span><div class="track"><div class="fill" style="width:'+w+'%"></div></div><span class="v">'+r.n+'人 '+pct(r.n,total)+'</span></div>'}).join('')+'</div>'}
function sel(id,label,opts){return'<div><label for="'+id+'">'+esc(label)+'</label><select id="'+id+'"><option value="">すべて</option>'+opts.map(function(o){return'<option>'+esc(o)+'</option>'}).join('')+'</select></div>'}
function buildFilters(){
$('fbar').innerHTML='<h3>絞り込み（例：「iPhone」かつ「パスが欲しい：はい」の人だけを見る）</h3><div class="fgrid">'+sel('f_d','使用端末',DEVICES)+QS.map(function(q,i){return sel('f_'+i,'第'+(i+1)+'問 '+q.s,q.o)}).join('')+'</div><button class="btn sm" id="freset">絞り込みを解除</button><p class="note" id="fcount"></p>';
$('fbar').onchange=dash;
$('freset').onclick=function(){Array.prototype.forEach.call($('fbar').querySelectorAll('select'),function(x){x.value=''});dash()}}
function active(){return!!$('f_d').value||QS.some(function(q,i){return!!$('f_'+i).value})}
function filt(d){var fd=$('f_d').value;return d.filter(function(r){return(!fd||r.device===fd)&&QS.every(function(q,i){var v=$('f_'+i).value;return!v||r.a[i]===v})})}
function dash(){
var all=load().length,d=filt(load()),t=d.length;
$('fcount').textContent=active()?'絞り込み中：'+t+'件 / 全'+all+'件（下の統計・グラフ・一覧すべてに反映されます）':'全'+all+'件を表示中';
var yes=d.filter(function(r){return r.a[0]==='はい'}).length,no=d.filter(function(r){return r.a[0]==='いいえ'}).length,cont=d.filter(function(r){return r.a[1]==='はい'}).length;
$('stats').innerHTML=[[active()?'該当する回答数':'総回答数',t],['パスが欲しい',yes],['パスは不要',no],['ブロスタを続ける',cont]].map(function(s){return'<div class="stat"><b>'+s[1]+'</b><span>'+s[0]+'</span></div>'}).join('');
var h='';QS.forEach(function(q,i){h+=chart('第'+(i+1)+'問 '+q.s,count(d,function(r){return r.a[i]},q.o),t)});
h+=chart('使用端末',count(d,function(r){return r.device},DEVICES),t);
$('charts').innerHTML=h;
list()}
function list(){
var d=filt(load()),k=$('search').value.trim().toLowerCase(),s=$('sort').value;
if(k)d=d.filter(function(r){return(r.a.join(' ')+' '+r.device+' '+r.id+' '+fmt(r.at)).toLowerCase().indexOf(k)>-1});
var ti=QS[3].o;
d.sort(function(x,y){return s==='old'?x.at-y.at:s==='device'?x.device.localeCompare(y.device,'ja')||y.at-x.at:s==='troph'?ti.indexOf(y.a[3])-ti.indexOf(x.a[3])||y.at-x.at:y.at-x.at});
if(!d.length){$('table').innerHTML='<tr><td class="empty">該当する回答はありません。</td></tr>';return}
$('table').innerHTML='<tr><th>番号</th><th>欲しい</th><th>続ける</th><th>きっかけ</th><th>トロフィー</th><th>年齢層</th><th>端末</th><th>日時</th><th></th></tr>'+d.map(function(r){return'<tr><td>#'+r.id+'</td>'+r.a.map(function(x){return'<td>'+esc(x)+'</td>'}).join('')+'<td>'+esc(r.device)+'</td><td>'+fmt(r.at)+'</td><td><button class="btn sm" data-id="'+r.id+'">詳細</button></td></tr>'}).join('')}
function detail(id){
var r=load().filter(function(x){return x.id===id})[0];if(!r)return;
$('modalBody').innerHTML='<h2>回答 #'+r.id+'</h2><ul class="sum">'+QS.map(function(q,i){return'<li><small>第'+(i+1)+'問 '+esc(q.t)+'</small>'+esc(r.a[i])+'</li>'}).join('')+'<li><small>使用端末</small>'+esc(r.device)+'</li><li><small>回答日時</small>'+fmt(r.at)+'</li></ul>';
$('modal').hidden=false}
function csv(){
var d=load().sort(function(a,b){return b.at-a.at});
var rows=[['回答番号'].concat(QS.map(function(q,i){return'第'+(i+1)+'問 '+q.s}),['使用端末','回答日時'])];
d.forEach(function(r){rows.push([r.id].concat(r.a,[r.device,fmt(r.at)]))});
var text='\uFEFF'+rows.map(function(r){return r.map(function(c){return'"'+String(c).replace(/"/g,'""')+'"'}).join(',')}).join('\r\n');
var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
a.download='survey_'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();a.remove()}
function openAdmin(){document.body.classList.add('is-admin');show('admin');buildFilters();dash()}
function tryLogin(){
$('loginErr').textContent='';
try{sessionStorage.setItem(SESS,$('pw').value)}catch(e){}
fetchRows().then(function(){$('pw').value='';openAdmin()}).catch(function(err){try{sessionStorage.removeItem(SESS)}catch(e){}$('loginErr').textContent=String(err.message)==='401'?'パスワードが違います。':'接続できませんでした。設定を確認してください。'})}

/* ===== 起動 ===== */
var isAdmin=new URLSearchParams(location.search).has('admin');
if(isAdmin){
show('login');
if(pw())fetchRows().then(openAdmin).catch(function(){});
$('loginBtn').onclick=tryLogin;
$('pw').onkeydown=function(e){if(e.key==='Enter')tryLogin()};
$('search').oninput=list;$('sort').onchange=list;
$('csvBtn').onclick=function(){if(!load().length){alert('ダウンロードする回答がありません。');return}csv()};
$('delBtn').onclick=function(){
if(!load().length){alert('削除する回答がありません。');return}
if(confirm('全ての回答を削除します。この操作は元に戻せません。よろしいですか？')){post('admin',{password:pw(),action:'delete'}).then(function(r){if(!r.ok)throw new Error();return fetchRows()}).then(dash).catch(function(){alert('削除に失敗しました。')})}};
$('logoutBtn').onclick=function(){try{sessionStorage.removeItem(SESS)}catch(e){}location.reload()};
$('table').onclick=function(e){var id=e.target.getAttribute&&e.target.getAttribute('data-id');if(id)detail(+id)};
$('modalClose').onclick=function(){$('modal').hidden=true};
$('modal').onclick=function(e){if(e.target===$('modal'))$('modal').hidden=true};
setInterval(function(){if(!$('admin').hidden&&$('modal').hidden)fetchRows().then(dash).catch(function(){})},10000);
}else{show('survey');render()}
})();
