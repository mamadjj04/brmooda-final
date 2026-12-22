const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const cfg=JSON.parse(localStorage.getItem('cfg')||'{"keys":{},"models":{}}');
let chats=[],cur,busy=false,db,recognition=null,speakAnswers=false;
const fresh=()=>({title:'گفتگوی تازه',messages:[]});
const idb=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=m=>db.transaction('s',m).objectStore('s');
const save=()=>db&&idb(store('readwrite').put(chats,'chats')).catch(()=>alert('ذخیره نشد؛ فضای دستگاه را بررسی کنید.'));
function rich(box,s){
  for(const b of blocks(s)){
    if(b.code){const c=el('button','کپی کد');c.onclick=()=>navigator.clipboard.writeText(b.text).then(()=>c.textContent='کپی شد');box.append(c,el('pre',b.text));continue}
    const p=el('div');p.dir='auto';
    for(const x of b.text.trim().split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/))p.append(/^\*\*.+\*\*$/.test(x)?el('b',x.slice(2,-2)):/^`.+`$/.test(x)?el('code',x.slice(1,-1)):x);
    box.append(p);
  }
}
function draw(){
  $('list').replaceChildren(...chats.map(c=>{const b=el('button',c.title,c===cur?'on':'');b.onclick=()=>{cur=c;document.body.className='';draw()};return b}));
  $('log').replaceChildren(...cur.messages.map(m=>{
    const d=el('div','',`msg ${m.role==='user'?'user':''} ${m.error?'error':''}`);
    if(m.by)d.append(el('small',m.by));if(m.text)rich(d,m.text);
    if(m.image){const i=el('img');i.src=m.image;i.alt='تصویر ساخته‌شده';i.loading='lazy';const a=el('a','باز کردن / ذخیره تصویر');a.href=m.image;a.target='_blank';a.rel='noopener';d.append(i,a)}
    if(m.role==='assistant'&&m.text){
      const b=el('button','🔊 پخش پاسخ');b.onclick=()=>speak(m.text);d.append(b);
    }
    return d;
  }));
  if(!cur.messages.length)$('log').append(el('div','امروز چه بسازیم؟','empty'));
  if(busy==cur)$('log').append(el('div','در حال پردازش…','msg'));
  $('send').disabled=!!busy;$('log').scrollTop=$('log').scrollHeight;
  updateModelLabel();
}
function updateModelLabel(){
  const m=$('mode').value;
  const labels={
    'bermooda-hi':'برمودا های',
    'bermooda-code':'برمودا کد',
    'bermooda-picture':'برمودا پیکچر',
    'bermooda-ask':'برمودا اَسک'
  };
  $('activeModel').textContent=labels[m]||'برمودا های';
  $('askPanel').hidden=m!=='bermooda-ask';
  $('input').placeholder=m==='bermooda-ask'
    ?'متن درس یا جزوه را بچسبانید، یا موضوع طراحی سؤال را بنویسید…'
    :'پیام خود را بنویسید…';
}
function getAskOptions(){
  return {
    subject:$('askSubject').value,
    grade:$('askGrade').value,
    type:$('askType').value,
    difficulty:$('askDifficulty').value,
    count:$('askCount').value,
    topic:$('askTopic').value.trim(),
    includeAnswers:$('askAnswers').checked
  };
}
function speak(text){
  if(!('speechSynthesis' in window)){ $('voiceStatus').textContent='پخش صوت در این دستگاه پشتیبانی نمی‌شود.';return; }
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);
  u.lang=/[\\u0600-\\u06FF]/.test(text)?'fa-IR':'en-US';u.rate=1;u.pitch=1;
  speechSynthesis.speak(u);
}
async function send(){
  if(busy)return;
  const selectedMode=$('mode').value;
  const askOptions=selectedMode==='bermooda-ask'?getAskOptions():{};
  let text=$('input').value.trim();
  if(!text&&selectedMode==='bermooda-ask'){
    const subject={biology:'زیست‌شناسی',literature:'ادبیات فارسی',mixed:'زیست‌شناسی و ادبیات فارسی'}[askOptions.subject];
    text=`بر اساس تنظیمات انتخاب‌شده، ${askOptions.count} سؤال ${askOptions.type==='multiple'?'چهارگزینه‌ای':'آموزشی'} از ${subject} طراحی کن${askOptions.topic?'؛ موضوع: '+askOptions.topic:''}.`;
  }
  if(!text)return;
  const p=route(text,selectedMode,cfg.keys);
  const provider=p==='ask'?'openai':p;
  const chat=cur;
  if(!chat.messages.length)chat.title=(p==='ask'?'طراحی سؤال: ':'')+text.slice(0,30);
  chat.messages.push({role:'user',text,model:p});$('input').value='';busy=chat;draw();
  try{
    if(p==='gemini'){
      const url=imageUrl(text);
      // Load image through browser; public classic endpoint can be rate-limited.
      await new Promise((resolve,reject)=>{
        const test=new Image();test.onload=resolve;test.onerror=()=>reject(new Error('سرویس تصویر فعلاً پاسخ نداد یا به محدودیت درخواست رسیده است. کمی بعد دوباره امتحان کنید.'));
        test.src=url;
      });
      chat.messages.push({role:'assistant',by:'برمودا پیکچر · سرویس تصویر عمومی',image:url,text:'تصویر شما آماده شد.'});
    }else{
      const key=cfg.keys[provider];
      if(!key)throw new Error(p==='claude'
        ?'برمودا کد هنوز به موتور هوش مصنوعی متصل نشده است. برای استفاده، اتصال Claude را در تنظیمات انجام دهید؛ کلید محرمانه را داخل نسخه عمومی برنامه قرار ندهید.'
        :p==='ask'
          ?'برمودا اَسک کلید جداگانه نمی‌خواهد و از اتصال متنی برمودا های استفاده می‌کند. ابتدا کلید و شناسه مدل OpenAI را در تنظیمات برمودا های وارد کنید؛ برای انتشار عمومی، کلید باید در سرور امن نگهداری شود.'
          :'برمودا های هنوز به موتور هوش مصنوعی متصل نشده است. کلید و شناسه مدل OpenAI را در تنظیمات وارد کنید؛ برای انتشار عمومی، کلید باید در سرور امن نگهداری شود.');
      const model=cfg.models[provider]||MODELS[provider];
      const r=request(p,chat.messages,key,model,askOptions);
      const res=await fetch(r.url,r.options),data=await res.json();
      if(!res.ok)throw new Error(data.error?.message||'HTTP '+res.status);
      const parsed=parse(p,data);
      chat.messages.push({role:'assistant',by:NAMES[p],model:p,...parsed});
      if(speakAnswers&&parsed.text)speak(parsed.text);
    }
  }catch(e){chat.messages.push({role:'assistant',error:true,text:'ارسال ناموفق بود: '+e.message})}
  busy=false;save();draw();
}
for(const p of ['claude','openai','gemini'])for(const [kind,type,label] of [['keys','password','کلید API'],['models','text','شناسه مدل']]){
  const i=el('input');i.type=type;i.id=kind+p;i.value=cfg[kind][p]||'';i.placeholder=kind==='models'?MODELS[p]:'';
  const l=el('label',`${label} ${NAMES[p]}`);l.append(i);$('fields').append(l);
}
$('save').onclick=()=>{for(const p of ['claude','openai','gemini'])for(const k of ['keys','models'])cfg[k][p]=$(k+p).value.trim();localStorage.setItem('cfg',JSON.stringify(cfg));$('dlg').close()};
$('set').onclick=()=>$('dlg').showModal();
$('menu').onclick=()=>document.body.classList.toggle('open');
$('new').onclick=()=>{if(cur.messages.length)chats.unshift(cur=fresh());document.body.className='';draw()};
$('del').onclick=()=>{if(!confirm('این گفتگو حذف شود؟'))return;chats=chats.filter(c=>c!==cur);if(!chats.length)chats=[fresh()];cur=chats[0];save();draw()};
$('send').onclick=send;
$('mode').onchange=updateModelLabel;
$('speakToggle').onclick=()=>{
  speakAnswers=!speakAnswers;
  $('speakToggle').textContent=speakAnswers?'🔊 صدا: روشن':'🔊 صدا: خاموش';
  $('speakToggle').setAttribute('aria-pressed',String(speakAnswers));
  if(!speakAnswers&&'speechSynthesis'in window)speechSynthesis.cancel();
};
$('mic').onclick=()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){$('voiceStatus').textContent='گفتار به متن در این مرورگر پشتیبانی نمی‌شود. از Chrome یا Edge به‌روز استفاده کنید.';return;}
  if(recognition){recognition.stop();recognition=null;$('mic').textContent='🎙';return;}
  recognition=new SR();recognition.lang='fa-IR';recognition.interimResults=true;recognition.continuous=false;
  $('mic').textContent='⏹';$('voiceStatus').textContent='در حال گوش دادن…';
  recognition.onresult=e=>{let s='';for(let i=e.resultIndex;i<e.results.length;i++)s+=e.results[i][0].transcript;$('input').value=s;};
  recognition.onerror=e=>{$('voiceStatus').textContent='خطای تشخیص صدا: '+e.error;};
  recognition.onend=()=>{recognition=null;$('mic').textContent='🎙';if(!$('voiceStatus').textContent.startsWith('خطا'))$('voiceStatus').textContent='گفتار ثبت شد؛ برای ارسال روی دکمه ارسال بزنید.';};
  recognition.start();
};
$('input').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();send()}};
(async()=>{try{const o=indexedDB.open('bermooda');o.onupgradeneeded=()=>o.result.createObjectStore('s');db=await idb(o);chats=await idb(store('readonly').get('chats'))||[]}catch{}
  if(!chats.length)chats=[fresh()];cur=chats[0];draw()})();
