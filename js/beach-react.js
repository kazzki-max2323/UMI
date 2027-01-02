// ラジオを聴いた主人公の、ひとこと。感想、単語の豆知識、ちょっとした思い出し
'use strict';
{
  const L = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean), pool = {}, pick = a => a[Math.random() * a.length | 0];
  // ひと回りするまで、同じ言葉は出さない
  const from = (k, a) => { let b = pool[k] ||= []; if (!b.length) { b = pool[k] = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } } return b.pop(); };
  const ID = {
    l1: '忘れるのは、みんな同じか。ちょっと安心した', l2: '強く聞こえる言葉だけ、ひろえばいいのか', l3: '三日坊主を百回。それ、いいな', l4: '今度、道を聞かれたら言ってみよう。This way, please.', l5: '学ぶのに、年は関係ないよな',
    le_cat: 'ねこには、だれも勝てないんだよな', le_driver: 'いい話だな。寒い日の缶コーヒーは、しみるんだよ', le_job: '最初の一年は、みんなそうだ。大丈夫だよ、ケン', le_grandma: '81さいから、か。まだまだ、これからだな', le_curry: 'カレーになるケーキ…。ちょっと食べてみたい', le_sleep: '眠れない夜に、この声があるのはいいな', le_love: '42冊か。その本、ちゃんと読んだかな', le_dog: 'そのバンド、聴いてみたいな', le_move: '顔を覚えてもらえると、うれしいんだよな', le_exam: 'リク、落ち着いていけよ', le_father: 'プリン半分は、大きいぞ。よかったな、お父さん', le_ufo: '今夜は、ちょっと空を見てみるか', le_bath: '1秒だけ寝て、帰る。そう見えてきたな', le_marathon: '最後まで走ったのが、いちばんすごいよ', le_kai: '…カイ、ちゃんと家に帰ってるよな？', le_retire: 'ふたりで朝日か。そういうの、いいな',
    mo_nz: '羊の数を数えたら、眠くなりそうだ', mo_fiji: 'ブラ！って、言ってみたくなるな', mo_sydney: '仕事の前に海か。うらやましい', mo_niigata: '港のねこは、いい魚を知ってるんだよな', mo_bali: '花から始まる朝か。まねしてみようかな', mo_mongolia: '草と空だけ。一度、立ってみたいな', mo_vietnam: '朝からフォーか…腹がへってきた', mo_nepal: '山のてっぺんは、ひと足早く朝なんだな', mo_india: 'チャイ、飲みたくなってきたな', mo_kenya: 'キリンの朝ごはんは、見晴らしがいいな', mo_turkey: '鳥とパンを半分こか。いい朝だ', mo_finland: 'コーヒーと、水をながめるだけ。今と同じだな', mo_egypt: '何千年も同じ川か。すごい話だ', mo_italy: '1分でコーヒーを飲めるかな。猫舌なんだよ', mo_france: '焼きたてのパンは、帰り道でかじるのが一番だ', mo_portugal: '手をふり合うだけで、いい一日になるな', mo_iceland: '外で、あったかいお湯。最高だな', mo_greenland: '町より大きい氷が、通りすぎる。想像がつかないな', mo_brazil: 'おじいさん、手かげんしてるな', mo_newyork: '静かな椅子か。ここが、そうかもな', mo_peru: '雲の上の散歩か。足がふるえそうだ', mo_mexico: '朝だから歌う。それで十分だよな', mo_canada: '最初の足あとって、ちょっとうれしいよな', mo_california: 'アシカの朝の会議か。にぎやかだろうな', mo_hawaii: '虹が当たり前の町か。でも、やっぱり立ち止まるな' };
  const KI = {
    song: L(`
      いい曲だな。何もしたくなくなる
      波の音と、よく合うな
      今の曲、もう一回聴きたいな
      音が少ないと、波がよく聞こえる
      こういう曲、眠くなるんだよな
      いい余韻だ
      肩の力が、ぬけた気がする
      だれが弾いてるんだろう
      火を見ながら聴くと、また違うな
      静かになった。これも、いいな`),
    quote: L(`
      いい言葉だな。覚えておこう
      今の、ちょっと効いたな
      声に出して言ってみたくなる
      明日の朝、思い出そう
      短いのに、ずしっと来るな
      だれかに教えたくなる言葉だ
      英語だと、まっすぐ聞こえるな`),
    ask: L(`
      ハル、いい質問するなあ
      それ、ずっと気になってたんだよな
      なるほど。そういうことだったのか
      ハルといっしょに、答えてしまった
      聞くのは、はずかしいことじゃないよな
      ミナ先生の説明は、分かりやすいな
      ルールより、感じで覚えるほうが早そうだ`),
    lesson: L(`
      これは、使えそうだ
      今のは、覚えておきたいな
      一回で覚えなくていい。また聴けるしな
      口に出すと、少し覚えやすい
      だんだん、耳が慣れてきた気がする`),
    form: L(`
      形で覚えると、いろいろ言えるんだな
      単語を入れかえるだけか。便利だな
      今のを使って、何か言ってみるか
      これなら、とっさに出てきそうだ`),
    quiz: L(`
      今の、分かったかも
      おしい。次は当てるぞ
      クイズって、つい本気になるな`),
    chat: L(`
      このふたり、仲がいいよな
      カイとミナの話を聴いてると、笑ってしまう
      だれかの話し声があるって、落ち着くな
      英語なのに、けっこう分かるもんだな`),
    letter: L(`
      いろんな人が聴いてるんだな
      手紙って、いいよな
      いつか、送ってみようかな`),
    phrase: L(`
      短い文なら、まねできるな
      耳だけでも、けっこう拾えるもんだ
      今のリズム、気持ちいいな`),
    fresh: L(`
      新しい単語か。まずは、音だけ覚えよう
      一回で覚えなくていい。また会えるんだし
      声に出すと、口が覚えるんだよな
      この中から、ひとつだけでも持って帰ろう
      景色といっしょに覚えると、忘れにくいらしい`),
    back: L(`
      お、また会ったな
      さっきより、早く出てきたぞ
      思い出そうとした分だけ、残るらしい
      忘れてても大丈夫。思い出すのが練習だ
      今の、ちゃんと言えたな
      何回も会うと、友だちみたいになるな
      だんだん、考えなくても出てくる
      少し忘れたころが、いちばん覚えられるんだって
      寝てる間に、頭が整理してくれるらしいぞ`) };
  let lastW = '';
  GAME.talk ||= {};
  // ラジオのコーナーが終わるたびに呼ばれる。つぶやく長さ（秒）を返す
  GAME.talk.react = (q, W) => {
    if (GAME.scope?.on || GAME.stars?.busy || GAME.stars?.hold || GAME.fish?.on || GAME.fire?.held) return 0; const k = q.k === 'item' ? q.o.k : q.k, id = q.o?.id; if (k === 'lost' || k === 'ghost') return 7; let s = '';
    if (W) { const a = W.filter(w => w[5] && w[0] !== lastW); if (a.length && Math.random() < .8) { const w = pick(a); lastW = w[0]; s = `${w[0]}…。${w[5]}`; } else s = from(q.back ? 'back' : 'fresh', KI[q.back ? 'back' : 'fresh']); }
    else if (ID[id]) { if (Math.random() < .85) s = ID[id]; } else if (KI[k] && Math.random() < (k === 'song' ? .45 : .6)) s = from(k, KI[k]);
    if (!s) return 0; const t = Math.max(4.6, 2.6 + s.length * .13);
    setTimeout(() => { if (GAME.scope?.on || GAME.fish?.on || GAME.stars?.busy) return; if (GAME.fire?.on) GAME.fire.tell(s, t); else { const e = $('say'); e.classList.add('mu'); GAME.lifeTell(s, t); clearTimeout(e.mu); e.mu = setTimeout(() => e.classList.remove('mu'), t * 1000 + 600); } if (GAME.talk.dbg) GAME.talk.dbg.wait = Math.max(GAME.talk.dbg.wait, 30); }, 1100); return t + 1.1;
  };
  GAME.talk.react.dbg = { ID, KI };
}
