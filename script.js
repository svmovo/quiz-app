(function(){
  'use strict';

  var QUESTIONS=[
    {q:'إيه اللي بيعمل الـ DOM في المتصفح؟',a:['بيمثّل الصفحة كشجرة عناصر يقدر الجافاسكريبت يعدّل فيها','بيخزّن الصور على السيرفر','بيترجم الكود لِلغة آلة','بيدير اتصال الشبكة'],c:0,
      why:'DOM هو تمثيل شجري لعناصر الصفحة، وأي تعديل في الجافاسكريبت بيمشي عليه.'},
    {q:'أي خاصية CSS بتخلّي الترتيب من اليمين للشمال؟',a:['direction: rtl','align: right','flow: reverse','writing-mode: arabic'],c:0,
      why:'direction: rtl بتقلب اتجاه النص والترتيب، ومعاها غالبًا dir="rtl" على العنصر.'},
    {q:'خوارزمية BFS بتستخدم أي هيكل بيانات؟',a:['Queue (طابور)','Stack (مكدس)','Tree (شجرة)','Hash table'],c:0,
      why:'BFS بتفتح مستوى مستوى، فبتستخدم طابور؛ أما DFS فبتستخدم مكدس أو استدعاء متكرر.'},
    {q:'إيه الفرق الأساسي بين let و var؟',a:['let محدودة بنطاق البلوك، وvar بنطاق الدالة','var أسرع في التنفيذ','let بتشتغل على السيرفر بس','مفيش فرق خالص'],c:0,
      why:'let وconst ليهم block scope، وvar بيتسرّب بره البلوك لأنه function scoped.'},
    {q:'في Git، إيه اللي بيعمله git commit؟',a:['بيسجّل نسخة من التغييرات في تاريخ المشروع','بيرفع الملفات على GitHub','بيمسح التغييرات','بيعمل نسخة من الفرع الرئيسي'],c:0,
      why:'الـ commit بيسجّل snapshot محلي؛ الرفع بيحصل بـ git push.'},
    {q:'إيه اللي بيخلّي صفحة الويب تفتح أسرع؟',a:['ضغط الصور وتحميلها بالحجم المناسب','زيادة عدد الخطوط الخارجية','تحميل كل السكربتات قبل أي حاجة','تكرار نفس الملفات في الكاش'],c:0,
      why:'الصور غالبًا أكبر جزء من حجم الصفحة؛ ضغطها وتحديد مقاسها بيقلل التحميل بشكل واضح.'},
    {q:'الـ API إيه وظيفتها؟',a:['بتخلّي نظامين يتكلموا مع بعض بطلبات محددة','بتصميم الشاشات','بتعمل نسخ احتياطي تلقائي','بتشغّل الكود من غير إنترنت'],c:0,
      why:'الـ API عقد بين نظامين: انت بتبعت طلب بشكل معيّن وبتستلم رد بشكل معيّن.'},
    {q:'في React، إيه اللي بيعمله useState؟',a:['بيخزّن حالة في المكوّن ويعيد الرسم لما تتغيّر','بيجيب بيانات من السيرفر','بيغيّر شكل الـ CSS','بيعمل راوت جديد'],c:0,
      why:'useState بيحفظ قيمة الحالة؛ تغييرها بيخلّي المكوّن يعيد الرسم بالشكل الجديد.'}
  ];

  var TOTAL=QUESTIONS.length;
  var PERIOD=15;
  var idx=0, score=0, wrong=0, locked=false, timerId=null, left=PERIOD;
  var best=Number(localStorage.getItem('quiz_best')||0);

  var el={
    start:document.getElementById('startScreen'),
    quiz:document.getElementById('quizScreen'),
    result:document.getElementById('resultScreen'),
    best:document.getElementById('bestScore'),
    counter:document.getElementById('counter'),
    timer:document.getElementById('timer'),
    timerNum:document.querySelector('#timer b'),
    progress:document.getElementById('progressBar'),
    question:document.getElementById('question'),
    answers:document.getElementById('answers'),
    feedback:document.getElementById('feedback'),
    next:document.getElementById('nextBtn'),
    ring:document.getElementById('ring'),
    scoreTxt:document.getElementById('scoreTxt'),
    verdict:document.getElementById('verdict'),
    verdictSub:document.getElementById('verdictSub'),
    statRight:document.getElementById('statRight'),
    statWrong:document.getElementById('statWrong'),
    statBest:document.getElementById('statBest')
  };

  function showBest(){
    el.best.textContent = best ? best+' / '+TOTAL : 'لسه مفيش';
  }

  function show(screen){
    el.start.hidden = screen!=='start';
    el.quiz.hidden = screen!=='quiz';
    el.result.hidden = screen!=='result';
  }

  function shuffle(arr){
    var a=arr.slice();
    for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i];a[i]=a[j];a[j]=t; }
    return a;
  }

  function startTimer(){
    clearInterval(timerId);
    left=PERIOD;
    el.timerNum.textContent=left;
    el.timer.classList.remove('warn');
    timerId=setInterval(function(){
      left--;
      el.timerNum.textContent=Math.max(left,0);
      if(left<=5) el.timer.classList.add('warn');
      if(left<=0){ clearInterval(timerId); timeUp(); }
    },1000);
  }

  function timeUp(){
    if(locked) return;
    locked=true;
    wrong++;
    var buttons=el.answers.querySelectorAll('.ans');
    buttons.forEach(function(b,i){
      b.disabled=true;
      if(i===QUESTIONS[idx].c) b.classList.add('correct');
      else b.classList.add('dim');
    });
    el.feedback.innerHTML='<b>الوقت خلص.</b> '+QUESTIONS[idx].why;
    el.next.hidden=false;
    el.next.focus();
  }

  function render(){
    var q=QUESTIONS[idx];
    locked=false;
    el.counter.textContent=(idx+1)+' / '+TOTAL;
    el.progress.style.width=((idx)/TOTAL*100)+'%';
    el.question.textContent=q.q;
    el.feedback.textContent='';
    el.next.hidden=true;
    el.answers.innerHTML='';

    // keep the correct answer index after shuffling options
    var opts=q.a.map(function(t,i){return {t:t,ok:i===q.c};});
    opts=shuffle(opts);

    opts.forEach(function(o,i){
      var b=document.createElement('button');
      b.className='ans';
      b.type='button';
      b.innerHTML='<span class="k">'+String.fromCharCode(65+i)+'</span><span>'+o.t+'</span>';
      b.addEventListener('click',function(){ answer(b,o.ok); });
      el.answers.appendChild(b);
    });
    startTimer();
  }

  function answer(btn,ok){
    if(locked) return;
    locked=true;
    clearInterval(timerId);
    var all=el.answers.querySelectorAll('.ans');
    all.forEach(function(b){ b.disabled=true; });

    if(ok){
      score++;
      btn.classList.add('correct');
      el.feedback.innerHTML='<b>صح.</b> '+QUESTIONS[idx].why;
    }else{
      wrong++;
      btn.classList.add('wrong');
      all.forEach(function(b){
        if(b!==btn){
          if(b.textContent.indexOf(QUESTIONS[idx].a[QUESTIONS[idx].c])>-1) b.classList.add('correct');
          else b.classList.add('dim');
        }
      });
      el.feedback.innerHTML='<b>مش دقيق.</b> '+QUESTIONS[idx].why;
    }
    el.next.hidden=false;
    el.next.focus();
  }

  function next(){
    idx++;
    if(idx>=TOTAL) return finish();
    render();
  }

  function finish(){
    clearInterval(timerId);
    show('result');
    var pct=Math.round(score/TOTAL*100);
    el.scoreTxt.textContent=score;
    el.ring.style.background='conic-gradient(var(--acc) '+(pct*3.6)+'deg, rgba(255,255,255,.08) 0deg)';
    el.statRight.textContent=score;
    el.statWrong.textContent=wrong;
    if(score>best){ best=score; localStorage.setItem('quiz_best',String(best)); }
    el.statBest.textContent=best+' / '+TOTAL;
    showBest();

    var v,s;
    if(pct===100){ v='كامل من غير غلطة'; s='إجاباتك كلها صح — جرّب مستوى أصعب بعدين.'; }
    else if(pct>=75){ v='نتيجة قوية'; s='أساسياتك ثابتة، وباقي حاجة بسيطة تظبطها.'; }
    else if(pct>=50){ v='ماشي الحال'; s='نص الطريق — راجع الشرح تحت كل سؤال وجرّب تاني.'; }
    else { v='محتاج مراجعة'; s='متقلقش، دي أسئلة أساسيات — جرّب تاني بعد ما تقرا الشرح.'; }
    el.verdict.textContent=v;
    el.verdictSub.textContent=s;
  }

  function reset(){
    idx=0;score=0;wrong=0;
    show('quiz');
    render();
  }

  document.getElementById('startBtn').addEventListener('click',reset);
  document.getElementById('againBtn').addEventListener('click',reset);
  document.getElementById('homeBtn').addEventListener('click',function(){ show('start'); showBest(); });
  el.next.addEventListener('click',next);

  document.addEventListener('keydown',function(e){
    if(el.quiz.hidden) return;
    if(e.key==='Enter' && !el.next.hidden){ next(); return; }
    var n=parseInt(e.key,10);
    if(n>=1 && n<=4){
      var b=el.answers.querySelectorAll('.ans')[n-1];
      if(b && !b.disabled) b.click();
    }
  });

  showBest();
  show('start');
})();
