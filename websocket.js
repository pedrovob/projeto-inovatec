// websocket.js - simples wrapper para conexão WebSocket com reconexão
(function(global){
  const WS_URL = 'ws://localhost:8000/ws'; // ajuste se necessário
  let ws = null;
  let listeners = [];
  let statusListeners = [];
  let retry = 1000;

  function notifyStatus(s){ statusListeners.forEach(fn=>fn(s)); }
  function notifyMessage(m){ listeners.forEach(fn=>fn(m)); }

  function connect(){
    ws = new WebSocket(WS_URL);
    notifyStatus('connecting');
    ws.onopen = ()=>{ retry = 1000; notifyStatus('open'); console.log('WS aberto'); };
    ws.onmessage = (ev)=>{
      try{ const data = JSON.parse(ev.data); notifyMessage(data); }
      catch(e){ console.warn('WS parse error', e); }
    };
    ws.onclose = ()=>{ notifyStatus('closed'); console.log('WS fechado. Reconectando em', retry); setTimeout(connect, retry); retry = Math.min(30000, Math.round(retry*1.5)); };
    ws.onerror = (e)=>{ console.warn('WS erro', e); ws.close(); }
  }

  function send(obj){
    try{ if (ws && ws.readyState === WebSocket.OPEN){ ws.send(JSON.stringify(obj)); return true; } }catch(e){console.warn('send error',e)}
    return false;
  }

  function onMessage(cb){ listeners.push(cb); }
  function onStatus(cb){ statusListeners.push(cb); }

  // expose
  global.GestoWS = { connect, send, onMessage, onStatus, url: WS_URL };
})(window);
