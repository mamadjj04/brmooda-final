const test=require('node:test'),a=require('node:assert'),C=require('./www/core.js');
const k={claude:'a',openai:'b',gemini:'c'};
test('Bermooda model routing',()=>{
 a.equal(C.route('یک کد پایتون بنویس','bermooda-code',k),'claude');
 a.equal(C.route('عکس یک نهنگ بساز','bermooda-picture',k),'gemini');
 a.equal(C.route('سلام','bermooda-hi',k),'openai');
 a.equal(C.route('از فصل ژنتیک سؤال بساز','bermooda-ask',k),'ask');
 a.equal(C.route('fix this bug','auto',k),'claude');
 a.equal(C.route('draw a logo','auto',k),'gemini');
 a.equal(C.route('کدام شهر بزرگ‌تر است؟','auto',k),'openai');
});
test('Bermooda Ask reuses the configured OpenAI model without a separate provider',()=>{
 a.equal(C.MODELS.ask,C.MODELS.openai);
 a.equal(C.route('طراحی سؤال','bermooda-ask',k),'ask');
});
test('requests use configured providers',()=>{
 for(const p of ['claude','openai','gemini']){
  const r=C.request(p,[{role:'assistant',text:'bad',error:true},{role:'user',text:'hi'}],'K',C.MODELS[p]);
  a.ok(r.url.startsWith('https://'));a.ok(!r.options.body.includes('bad'));
 }
});
test('Bermooda Ask adds a Persian specialist system prompt and reuses OpenAI',()=>{
 const r=C.request('ask',[{role:'user',text:'از ژنتیک سؤال بساز',model:'ask'}],'KEY',C.MODELS.ask,{subject:'biology',grade:'12',type:'multiple',difficulty:'hard',count:8,topic:'ژنتیک',includeAnswers:true});
 const body=JSON.parse(r.options.body);
 a.equal(r.url,'https://api.openai.com/v1/chat/completions');
 a.equal(r.options.headers.authorization,'Bearer KEY');
 a.equal(body.messages[0].role,'system');
 a.match(body.messages[0].content,/زیست‌شناسی/);
 a.match(body.messages[0].content,/ژنتیک/);
 a.match(body.messages[0].content,/فقط یک گزینه درست/);
 a.equal(body.messages[1].content,'از ژنتیک سؤال بساز');
 const isolated=C.request('ask',[{role:'user',text:'موضوع قدیمی',model:'openai'},{role:'user',text:'درخواست اَسک',model:'ask'}],'KEY',C.MODELS.ask,{});
 a.equal(JSON.parse(isolated.options.body).messages.length,2);
});
test('Ask prompt clamps question count and discloses source-access limits',()=>{
 const p=C.buildAskSystem({count:1000,includeAnswers:false,subject:'literature'});
 a.match(p,/تعداد سؤال: 30/);
 a.match(p,/ادبیات فارسی/);
 a.match(p,/پاسخ‌نامه و توضیح: خیر/);
 a.match(p,/دسترسی خودکار به وب‌سایت‌ها/);
});
test('image URL is generated without a key',()=>{
 const u=C.imageUrl('a blue bird');
 a.match(u,/^https:\/\/image\.pollinations\.ai\/prompt\//);
 a.ok(u.includes('width=768'));
});
test('parsing',()=>{
 a.equal(C.parse('claude',{content:[{type:'text',text:'x'}]}).text,'x');
 a.equal(C.parse('openai',{choices:[{message:{content:'y'}}]}).text,'y');
 a.equal(C.parse('ask',{choices:[{message:{content:'سؤال'} }]}).text,'سؤال');
 a.match(C.parse('gemini',{candidates:[{content:{parts:[{inlineData:{mimeType:'image/png',data:'AA'}}]}}]}).image,/^data:image\/png/);
 a.throws(()=>C.parse('openai',{}));
});
test('code blocks',()=>a.deepEqual(C.blocks('a```js\n1\n```').map(b=>b.code),[false,true]));
