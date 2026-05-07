/** NOTES V7.6 Theme Fix */
(function(){
  const cfg = window.NOTES_CONFIG || {};
  const THEME_KEY = cfg.THEME_KEY || 'notes_theme';
  const DARK_KEY = cfg.DARK_KEY || 'notes_dark';
  function systemDark(){ return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; }
  function readTheme(){
    const explicit = localStorage.getItem(THEME_KEY);
    if(explicit === 'dark' || explicit === 'light' || explicit === 'system') return explicit;
    const old = localStorage.getItem(DARK_KEY);
    if(old === 'true') return 'dark';
    if(old === 'false') return 'light';
    return 'light';
  }
  function isDark(theme){ return theme === 'dark' || (theme === 'system' && systemDark()); }
  function apply(theme){
    const dark = isDark(theme);
    document.documentElement.classList.toggle('dark', dark);
    document.body && document.body.classList.toggle('dark', dark);
    window.state && (window.state.modeGelap = dark);
    localStorage.setItem(THEME_KEY, theme);
    localStorage.setItem(DARK_KEY, String(dark));
    document.querySelectorAll('[onclick*="toggleModeGelap"], .theme-toggle').forEach(btn=>{
      btn.classList.toggle('theme-toggle-active', dark);
      btn.setAttribute('aria-pressed', String(dark));
      btn.title = dark ? 'Mode gelap aktif' : 'Mode terang aktif';
    });
    document.dispatchEvent(new CustomEvent('notes-theme-change',{detail:{theme,dark}}));
    return dark;
  }
  function toggle(){
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    const dark = apply(next);
    if(typeof window.toast === 'function') window.toast('Mode Tampilan', dark ? 'Mode gelap diaktifkan.' : 'Mode terang diaktifkan.');
    return dark;
  }
  window.NotesTheme = { apply, toggle, current:()=>readTheme(), isDark:()=>document.documentElement.classList.contains('dark') };
  window.terapkanModeGelap = function(){ return apply(readTheme()); };
  window.toggleModeGelap = toggle;
  function boot(){ apply(readTheme()); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('storage', e=>{ if(e.key===THEME_KEY || e.key===DARK_KEY) apply(readTheme()); });
  if(window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{ if(readTheme()==='system') apply('system'); });
})();
