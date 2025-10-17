// app.js - lógica da UI pura (hash routing e interações)
(function(){
  const app = document.getElementById('app');
  const patientTemplate = document.getElementById('patient-template').content;
  const nurseTemplate = document.getElementById('nurse-template').content;
  const navPatient = document.getElementById('nav-patient');
  const navNurse = document.getElementById('nav-nurse');
  const wsStatus = document.getElementById('ws-status');

  let messages = []; // mensagens recebidas via WS
  let videoStream = null;

  function renderRoute(){
    const route = location.hash.replace('#','') || 'patient';
    app.innerHTML = '';
    if (route === 'nurse') renderNurse();
    else renderPatient();
  }

  function renderPatient(){
    const node = patientTemplate.cloneNode(true);
    app.appendChild(node);
    const video = document.getElementById('video');
    const btnReq = document.getElementById('btn-request');
    const btnSim = document.getElementById('btn-simulate');
    const lastMsg = document.getElementById('last-msg');

    // iniciar câmera
    async function startCamera(){
      try{
        const s = await navigator.mediaDevices.getUserMedia({ video:true, audio:false });
        video.srcObject = s;
        videoStream = s;
      }catch(e){ console.warn('Camera não disponível', e); }
    }
    startCamera();

    btnReq.addEventListener('click', ()=>{
      // envia pedido de detecção para o servidor (se conectado)
      const ok = window.GestoWS && window.GestoWS.send && window.GestoWS.send({ type:'request_detection', payload:{ source:'paciente-web' } });
      if (!ok) alert('WebSocket não conectado.');
    });

    btnSim.addEventListener('click', ()=>{
      // simula um gesto localmente — dispara evento local que também é tratado
      const simulated = { type:'gesture', payload:{ message:'Simulação: preciso de ajuda! 🆘', gesture:[8,12,16], source:'simulado', timestamp:new Date().toISOString() } };
      handleIncoming(simulated);
    });

    // atualiza última mensagem na UI sempre que mensagens mudar
    function refreshLast(){
      const m = messages[0];
      if (!m) lastMsg.textContent = 'Nenhuma';
      else lastMsg.innerHTML = '<div><strong>'+escapeHtml(m.message)+'</strong></div><div class="meta">Fonte: '+(m.source||'—')+' • '+(new Date(m.timestamp).toLocaleString())+'</div>';
    }
    // vincula para atualizações vindas do WS
    window._refreshLast = refreshLast;
    refreshLast();
  }

  function renderNurse(){
    const node = nurseTemplate.cloneNode(true);
    app.appendChild(node);
    const log = document.getElementById('log');
    const filter = document.getElementById('filter-input');

    function refresh(){
      const q = filter.value.trim().toLowerCase();
      log.innerHTML = '';
      const list = messages.filter(m=> m.message.toLowerCase().includes(q));
      if (list.length === 0){ log.innerHTML = '<div class="meta">Nenhuma mensagem recebida ainda.</div>'; return; }
      list.forEach(m=>{
        const div = document.createElement('div');
        div.className = 'msg';
        div.innerHTML = '<div><div><strong>'+escapeHtml(m.message)+'</strong></div><div class="meta">Gesto: ['+((m.gesture||[]).join(', '))+'] • Fonte: '+(m.source||'—')+'</div></div><div style="text-align:right"><div class="meta">'+(new Date(m.timestamp).toLocaleString())+'</div><div style="margin-top:6px"><button class="ack">Ack</button></div></div>';
        const btn = div.querySelector('.ack');
        btn.addEventListener('click', ()=>{
          if (window.GestoWS && window.GestoWS.send) window.GestoWS.send({ type:'ack', payload:{ id:m.id } });
        });
        log.appendChild(div);
      });
    }

    filter.addEventListener('input', refresh);
    window._refreshNurse = refresh;
    refresh();
  }

  function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // simple router
  window.addEventListener('hashchange', renderRoute);
  navPatient.addEventListener('click', ()=>{ location.hash='patient' });
  navNurse.addEventListener('click', ()=>{ location.hash='nurse' });

  // websocket wiring
  window.GestoWS.onMessage((data)=>{ handleIncoming(data); });
  window.GestoWS.onStatus((s)=>{ wsStatus.textContent = 'WS: '+s; });
  window.GestoWS.connect();

  function handleIncoming(data){
    if (!data) return;
    if (data.type === 'gesture' && data.payload){
      const payload = data.payload;
      // normalize and store
      const entry = { id: payload.id || (Date.now().toString()), message: payload.message||'', gesture: payload.gesture||[], source: payload.source||'server', timestamp: payload.timestamp||new Date().toISOString() };
      messages.unshift(entry);
      // update UIs if present
      if (window._refreshLast) window._refreshLast();
      if (window._refreshNurse) window._refreshNurse();
    }
  }

  // start
  renderRoute();
})();
