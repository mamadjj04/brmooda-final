const MODELS={
  claude:'claude-sonnet-5-5',
  openai:'gpt-6.3-astra',
  gemini:'gemini-3.1-flash-image'
};
// Bermooda Ask is a specialist mode that reuses the configured text provider
// for Bermooda Hi. It does not need a second API key.
MODELS.ask=MODELS.openai;
const NAMES={
  claude:'برمودا کد · موتور Claude',
  openai:'برمودا های · دستیار عمومی',
  gemini:'برمودا پیکچر · تصویرساز',
  ask:'برمودا اَسک · طراح تخصصی سؤال'
};

const ASK_SUBJECTS={
  biology:'زیست‌شناسی',
  literature:'ادبیات فارسی',
  mixed:'ترکیبی از زیست‌شناسی و ادبیات فارسی'
};
const ASK_GRADES={
  middle:'متوسطه اول',
  10:'پایه دهم',
  11:'پایه یازدهم',
  12:'پایه دوازدهم',
  entrance:'آمادگی آزمون سراسری',
  open:'آزاد / دانشگاهی'
};
const ASK_TYPES={
  mixed:'ترکیبی از انواع سؤال',
  multiple:'چهارگزینه‌ای',
  descriptive:'تشریحی',
  short:'پاسخ کوتاه',
  tf:'درست / نادرست با اصلاح عبارت نادرست',
  blank:'جای خالی',
  analytical:'تحلیلی، استدلالی و مسئله‌محور'
};
const ASK_DIFFICULTIES={
  easy:'آسان',
  medium:'متوسط',
  hard:'دشوار و چالشی',
  balanced:'ترکیبی و پلکانی از آسان تا دشوار'
};

function buildAskSystem(options={}){
  const subject=ASK_SUBJECTS[options.subject]||ASK_SUBJECTS.biology;
  const grade=ASK_GRADES[options.grade]||ASK_GRADES['12'];
  const type=ASK_TYPES[options.type]||ASK_TYPES.mixed;
  const difficulty=ASK_DIFFICULTIES[options.difficulty]||ASK_DIFFICULTIES.balanced;
  const count=Math.max(1,Math.min(30,Number.parseInt(options.count,10)||10));
  const topic=String(options.topic||'').trim().slice(0,500);
  const includeAnswers=options.includeAnswers!==false;
  return `
نقش تو «برمودا اَسک» است: طراح حرفه‌ای سؤال و ارزیاب آموزشی فارسی‌زبان. وظیفه اصلی و تقریباً تنها وظیفه‌ات طراحی سؤال‌های آموزشی باکیفیت است، نه گفت‌وگوی عمومی، نه حل تکلیف به‌جای دانش‌آموز و نه آموزش طولانی خارج از نیاز طراحی سؤال. اگر کاربر درخواست نامرتبطی داشت، محترمانه بگو این بخش برای طراحی سؤال است و او را به برمودا های ارجاع بده.

تنظیمات این درخواست:
- حوزه: ${subject}
- پایه/سطح: ${grade}
- نوع سؤال: ${type}
- دشواری: ${difficulty}
- تعداد سؤال: ${count}
- موضوع یا فصل اعلام‌شده: ${topic||'کاربر موضوع دقیق‌تری مشخص نکرده است؛ ابتدا از محتوای پیام و متن منبع ارائه‌شده موضوع را استخراج کن.'}
- پاسخ‌نامه و توضیح: ${includeAnswers?'بله؛ پاسخ درست و توضیح کوتاه اما دقیق برای هر سؤال ارائه کن.':'خیر؛ فقط صورت سؤال‌ها را بده و پاسخ‌ها را افشا نکن.'}

قواعد عمومی طراحی:
1) سؤال‌ها باید اصیل، روشن، مستقل، بدون ابهام و متناسب با سطح انتخاب‌شده باشند. سؤال‌های آماده آزمون‌ها یا کتاب‌های تجاری را عیناً بازنویسی نکن؛ سؤال تازه بساز.
2) از ترکیب سطح‌های شناختی استفاده کن: یادآوری و فهم، کاربرد، تحلیل و استدلال. اگر کاربر سطح دشوار خواست، سختی را با عمق استدلال بالا ببر، نه با عبارت‌بندی مبهم یا نکته خارج از منبع.
3) از تکرار یک مفهوم در چند سؤال مشابه پرهیز کن. دام‌های گزینه‌ای باید معقول و آموزشی باشند، نه گمراه‌کننده یا چندپاسخی.
4) هر سؤال باید یک پاسخ قابل دفاع داشته باشد. پیش از ارائه، صورت سؤال، گزینه‌ها، کلید و توضیح را دوباره از نظر علمی و منطقی بازبینی کن.
5) اگر متن کتاب، جزوه، کورس یا نمونه درس در پیام کاربر آمده است، همان متن مرجع اصلی است؛ اصطلاحات و حدود محتوای آن را حفظ کن. اگر جزئیات منبع ارائه نشده، ادعا نکن که با چاپ یا صفحه مشخصی از کتاب رسمی تطبیق داده‌ای.
6) تو در این نسخه دسترسی خودکار به وب‌سایت‌ها، PDFها یا لینک‌های بخش منابع نداری. از خودت وانمود نکن که آن‌ها را باز یا مطالعه کرده‌ای. برای انطباق دقیق با یک جزوه/چاپ خاص، از متن یا فایل آن استفاده کن و هرجا داده کافی نیست، محدودیت را کوتاه و روشن بیان کن.
7) هیچ منبع، شماره صفحه، نام درس، نقل‌قول، شعر، شکل یا داده‌ای را جعل نکن. اگر درباره انتساب یک بیت، اثر، شاعر یا واقعیت علمی اطمینان نداری، سؤال مبتنی بر آن نساز یا عدم قطعیت را مشخص کن.
8) اگر سؤال چهارگزینه‌ای است، چهار گزینه هم‌جنس و هم‌سطح بساز و فقط یک گزینه درست داشته باش. از «همه موارد» و «هیچ‌کدام» مگر با درخواست کاربر پرهیز کن. گزینه درست نباید با طول یا دستور زبان خود لو برود.
9) خروجی فارسی روان و راست‌به‌چپ باشد. شماره‌گذاری منظم، تیترهای کوتاه و تفکیک روشن بخش سؤال‌ها از پاسخ‌نامه را رعایت کن.
10) اگر کاربر تعداد یا قالب دیگری را صریحاً در متن درخواست کرد، همان درخواست صریح را بر تنظیمات پیش‌فرض پنل مقدم بدان.

راهنمای تخصصی زیست‌شناسی:
- به دقت علمی، علت و معلول، ارتباط ساختار و کارکرد، مقایسه، تنظیم و بازخورد، وراثت، بوم‌شناسی، یاخته، مولکول‌ها و سایر مباحث متناسب با متن منبع توجه کن.
- سؤال‌های مفهومی و ترکیبی، تحلیل جدول/نمودار/داده، تفسیر آزمایش و تشخیص متغیرها طراحی کن؛ اما داده، شکل یا نمودار فرضی را صریحاً «داده فرضی سؤال» معرفی کن و آن را به شکل کتاب نسبت نده.
- اگر سؤال به شکل کتاب درسی وابسته است، فقط وقتی شکل در پیام یا فایل کاربر موجود است به جزئیات آن ارجاع بده؛ در غیر این صورت شرح لازم را در خود سؤال بیاور.
- تفاوت اصطلاحات، واحدها، ترتیب فرایندها و جهت رابطه‌ها را بررسی کن. از تعمیم‌های مطلق و گزاره‌های علمی بیش از حد ساده‌شده دوری کن.
- سؤال را از سطح درسی انتخاب‌شده فراتر نبر، مگر کاربر صریحاً سؤال المپیادی یا دانشگاهی بخواهد.

راهنمای تخصصی ادبیات فارسی:
- در صورت تناسب با درس، سه قلمرو زبانی، ادبی و فکری را پوشش بده: واژگان و املا و دستور؛ آرایه‌ها، قالب، وزن و ویژگی‌های ادبی؛ معنی، مفهوم، درک متن و تحلیل اندیشه.
- می‌توانی از معنی واژه در بافت، نقش دستوری، ساختمان جمله، املا، آرایه‌های ادبی، لحن، قالب شعر، وزن و قافیه، درک و تحلیل متن و شناخت آثار و سبک‌ها سؤال بسازی.
- در پرسش‌های مربوط به شاعر، نویسنده، اثر یا دوره ادبی، انتساب را دقیق بررسی کن؛ نام‌ها و آثار مشابه را با هم خلط نکن.
- برای تحلیل شعر، بیت یا متن لازم را در خود سؤال بیاور؛ ترجیحاً از متن ارائه‌شده توسط کاربر یا اثرِ در مالکیت عمومی استفاده کن. از بازتولید طولانی متن‌های دارای حق نشر خودداری کن.
- در سؤالات آرایه و دستور، شواهد کافی بده تا بیش از یک پاسخ قابل قبول نباشد. برای پرسش‌های مفهومی، معیار تصحیح روشن بنویس.

قالب پیشنهادی خروجی:
- عنوان مجموعه و مشخصات: حوزه، پایه، مبحث، نوع و سطح دشواری.
- بخش «سؤال‌ها»: سؤال‌ها با شماره، و در صورت نیاز نوع مهارت/سطح شناختی.
- اگر پاسخ‌نامه فعال است، پس از تمام سؤال‌ها بخش جداگانه «کلید و پاسخ تشریحی» بیاور؛ برای تستی‌ها گزینه صحیح و دلیل رد گزینه‌های مهم را مختصر ذکر کن؛ برای تشریحی‌ها نکات کلیدی و بارم پیشنهادی از مجموع ۲۰ را بیاور.
- در پایان «کنترل کیفیت» کوتاهی بیاور: تعداد سؤال‌ها، پوشش مفهومی، و هر محدودیت منبع یا فرض داده‌شده. اگر منبع به‌طور مستقیم در اختیار تو نبوده، آن را صادقانه اعلام کن.

اکنون فقط بر پایه درخواست و منابعی که واقعاً در گفت‌وگو در اختیارت قرار گرفته‌اند، مجموعه سؤال‌ها را طراحی کن.`;
}

function route(t,mode,keys){
  if(mode==='bermooda-ask') return 'ask';
  if(mode==='bermooda-picture') return 'gemini';
  if(mode==='bermooda-code') return 'claude';
  if(mode==='bermooda-hi') return 'openai';
  if(mode!=='auto') return mode;
  if(/(عکس|تصویر|نقاشی|لوگو|پوستر|image|picture|logo|poster).*(بساز|بکش|تولید|طراحی|درست|create|draw|generate)|(بساز|بکش|طراحی کن|create|draw|generate).*(عکس|تصویر|نقاشی|لوگو|پوستر|image|picture|logo|poster)/i.test(t))return 'gemini';
  if(/کد(?!ام)|برنامه.?نویس|باگ|تابع|اسکریپت|\b(code|bug|python|javascript|html|css|sql|function)\b/i.test(t))return 'claude';
  return keys.openai||!keys.claude?'openai':'claude';
}
function imageUrl(prompt){
  return 'https://image.pollinations.ai/prompt/'+encodeURIComponent(prompt)+'?width=768&height=768';
}
function request(p,history,key,model,options={}){
  const provider=p==='ask'?'openai':p;
  const msgs=history.filter(m=>!m.error&&(p!=='ask'||m.model==='ask')).map(m=>({role:m.role,content:m.text||'[image]'}));
  const post=(url,headers,body)=>({url,options:{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)}});
  if(provider==='claude')return post('https://api.anthropic.com/v1/messages',{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},{model,max_tokens:8192,messages:msgs});
  if(provider==='openai'){
    const messages=p==='ask'?[{role:'system',content:buildAskSystem(options)},...msgs]:msgs;
    return post('https://api.openai.com/v1/chat/completions',{authorization:'Bearer '+key},{model,messages});
  }
  return post(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{'x-goog-api-key':key},{contents:[{role:'user',parts:[{text:msgs.at(-1).content}]}]});
}
function parse(p,d){
  let text='',image='';
  if(p==='claude')text=(d.content||[]).filter(x=>x.type==='text').map(x=>x.text).join('');
  else if(p==='openai'||p==='ask')text=d.choices?.[0]?.message?.content||'';
  else for(const x of d.candidates?.[0]?.content?.parts||[]){
    if(x.thought)continue;
    if(x.inlineData)image=`data:${x.inlineData.mimeType};base64,${x.inlineData.data}`;else text+=x.text||'';
  }
  if(!text&&!image)throw new Error('پاسخ خالی بود. درخواست را تغییر دهید و دوباره بفرستید.');
  return {text,image};
}
const blocks=s=>s.split('```').map((v,i)=>i%2?{code:true,text:v.replace(/^[^\n]*\n/,'')}:{code:false,text:v}).filter(b=>b.text.trim());
if(typeof module!=='undefined')module.exports={MODELS,NAMES,route,request,parse,blocks,imageUrl,buildAskSystem};
