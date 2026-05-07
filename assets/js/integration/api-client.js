/** NOTES API Client */
(function(){
 async function call(module,action,payload={},token=null){const cfg=window.NOTES_CONFIG||{};if(!cfg.GAS_API_URL||cfg.GAS_API_URL.includes('PASTE_URL'))throw new Error('GAS_API_URL belum diisi di assets/js/config.js');const authToken=token||localStorage.getItem(cfg.TOKEN_KEY||'NOTES_AUTH_TOKEN')||'';const res=await fetch(cfg.GAS_API_URL,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({module,action,token:authToken,payload})});const json=await res.json();if(!json.ok)throw new Error(json.message||json.code||'Request backend gagal');return json.data;}
 function saveSession(r){const cfg=window.NOTES_CONFIG||{};if(r&&r.token)localStorage.setItem(cfg.TOKEN_KEY||'NOTES_AUTH_TOKEN',r.token);if(r&&r.user)localStorage.setItem(cfg.USER_KEY||'NOTES_AUTH_USER',JSON.stringify(r.user));}
 function clearSession(){const cfg=window.NOTES_CONFIG||{};localStorage.removeItem(cfg.TOKEN_KEY||'NOTES_AUTH_TOKEN');localStorage.removeItem(cfg.USER_KEY||'NOTES_AUTH_USER');}
 window.NotesAPI={call,saveSession,clearSession};
})();
