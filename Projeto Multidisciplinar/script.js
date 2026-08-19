/* ==========================================================================
   NOVATEC - BANCO DE DESAFIOS AMPLIADO & MECÂNICAS
   ========================================================================== */
   const bancoDesafios = {
    tecnologia: [
      { palavra: "SISTEMA", silabas: ["SIS", "TE", "MA"], icone: "💻" },
      { palavra: "FUTURO", silabas: ["FU", "TU", "RO"], icone: "🚀" },
      { palavra: "LOGICA", silabas: ["LO", "GI", "CA"], icone: "🧩" },
      { palavra: "ROBO", silabas: ["RO", "BO"], icone: "🤖" },
      { palavra: "DADOS", silabas: ["DA", "DOS"], icone: "📊" }
    ],
    natureza: [
      { palavra: "PLANETA", silabas: ["PLA", "NE", "TA"], icone: "🌍" },
      { palavra: "FLORESTA", silabas: ["FLO", "RES", "TA"], icone: "🌲" },
      { palavra: "OCEANO", silabas: ["O", "CEA", "NO"], icone: "🌊" },
      { palavra: "ENERGIA", silabas: ["E", "NER", "GIA"], icone: "⚡" }
    ],
    logica: [
      { palavra: "CODIGO", silabas: ["CO", "DI", "GO"], icone: "🔢" },
      { palavra: "MATRIZ", silabas: ["MA", "TRIZ"], icone: "🧮" },
      { palavra: "CONEXAO", silabas: ["CO", "NE", "XAO"], icone: "🔗" }
    ]
  };
  
  let licoesAtuais = [];
  let indiceAtual = 0;
  let xpGanhos = 85;
  let resposta = [];
  let respondido = false;
  
  // Timer TDAH Pomodoro
  let tempoRestante = 15 * 60;
  setInterval(() => {
    if (tempoRestante > 0) {
      tempoRestante--;
      const mins = Math.floor(tempoRestante / 60).toString().padStart(2, '0');
      const segs = (tempoRestante % 60).toString().padStart(2, '0');
      const el = document.getElementById('timer-display');
      if (el) el.innerText = `${mins}:${segs}`;
    }
  }, 1000);
  
  /* ==========================================================================
     SISTEMA DE ÁUDIO
     ========================================================================== */
  function emitirSom(tipo) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
  
      if (tipo === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      } else if (tipo === 'win') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start(now || ctx.currentTime);
        osc.stop(ctx.currentTime + 0.35);
      } else if (tipo === 'err') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch(e) {}
  }
  
  function falar(texto) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const msg = new SpeechSynthesisUtterance(texto);
      msg.lang = 'pt-BR';
      msg.rate = 0.9;
      window.speechSynthesis.speak(msg);
    }
  }
  
  /* ==========================================================================
     CONTROLE DE TELAS E LIÇÕES
     ========================================================================== */
  function iniciarCategoria(cat) {
    licoesAtuais = bancoDesafios[cat] || bancoDesafios.tecnologia;
    indiceAtual = 0;
    document.getElementById('lesson-screen').classList.remove('hidden');
    montarLicao();
  }
  
  function fecharLicao() {
    emitirSom('click');
    document.getElementById('lesson-screen').classList.add('hidden');
  }
  
  function montarLicao() {
    respondido = false;
    resposta = [];
  
    const licao = licoesAtuais[indiceAtual];
    
    const pct = (indiceAtual / licoesAtuais.length) * 100;
    document.getElementById('progress-bar').style.width = `${pct}%`;
  
    document.getElementById('task-icon').innerText = licao.icone;
  
    const dropArea = document.getElementById('target-drop');
    dropArea.innerHTML = '';
  
    const pool = document.getElementById('options-grid');
    pool.innerHTML = '';
  
    let silabasEmbaralhadas = [...licao.silabas].sort(() => Math.random() - 0.5);
  
    silabasEmbaralhadas.forEach((s, idx) => {
      const chip = document.createElement('button');
      chip.className = 'block-chip';
      chip.innerText = s;
      chip.id = `chip-${idx}`;
      chip.onclick = () => selecionarSilaba(s, `chip-${idx}`);
      pool.appendChild(chip);
    });
  
    resetarStatus();
  }
  
  function selecionarSilaba(silaba, elementId) {
    if (respondido) return;
  
    emitirSom('click');
    falar(silaba);
  
    document.getElementById(elementId).classList.add('used');
    resposta.push({ silaba, elementId });
  
    const dropArea = document.getElementById('target-drop');
    const btnSlot = document.createElement('button');
    btnSlot.className = 'block-chip';
    btnSlot.innerText = silaba;
    btnSlot.onclick = () => removerSilaba(elementId, btnSlot);
  
    dropArea.appendChild(btnSlot);
    document.getElementById('check-btn').disabled = false;
  }
  
  function removerSilaba(elementId, slotRef) {
    if (respondido) return;
  
    emitirSom('click');
    document.getElementById(elementId).classList.remove('used');
    resposta = resposta.filter(item => item.elementId !== elementId);
    slotRef.remove();
  
    if (resposta.length === 0) {
      document.getElementById('check-btn').disabled = true;
    }
  }
  
  function validar() {
    if (respondido) {
      proximaOuFim();
      return;
    }
  
    respondido = true;
    const licao = licoesAtuais[indiceAtual];
    const palavraMontada = resposta.map(i => i.silaba).join('');
    const feedbackBox = document.getElementById('feedback-box');
    const btn = document.getElementById('check-btn');
  
    feedbackBox.style.display = "block";
  
    if (palavraMontada === licao.palavra) {
      emitirSom('win');
      falar("Correto!");
      xpGanhos += 15;
      document.getElementById('xp-display').innerText = xpGanhos;
  
      feedbackBox.className = "feedback-msg correct";
      feedbackBox.innerText = "⚡ Excelente! Resposta correta!";
  
      btn.innerText = "PRÓXIMO DESAFIO";
      btn.style.background = "var(--accent-green)";
  
      if (typeof confetti === 'function') {
        confetti({ particleCount: 40, spread: 60 });
      }
    } else {
      emitirSom('err');
      feedbackBox.className = "feedback-msg wrong";
      feedbackBox.innerText = `💡 Tente absorver a forma correta: ${licao.palavra}`;
  
      btn.innerText = "ENTENDI";
      btn.style.background = "var(--accent-red)";
    }
  }
  
  function resetarStatus() {
    document.getElementById('feedback-box').style.display = "none";
    const btn = document.getElementById('check-btn');
    btn.innerText = "VERIFICAR";
    btn.disabled = true;
    btn.style.background = "var(--primary-neon)";
  }
  
  function proximaOuFim() {
    if (indiceAtual < licoesAtuais.length - 1) {
      indiceAtual++;
      montarLicao();
    } else {
      alert("🎉 Módulo concluído com sucesso!");
      fecharLicao();
    }
  }
  
  function falarDica() {
    falar(licoesAtuais[indiceAtual].palavra);
  }