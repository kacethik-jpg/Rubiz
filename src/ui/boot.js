resize();
applyProfile(); loadCustom();
setLang(navigator.language);
$('nm').value = store.get().name || '';
const lc = store.get().lastCfg; if (lc && lc.type) Object.assign(cfgC, lc, { mods: Object.assign({}, lc.mods || {}) });
menuStats(); renderTok(); renderRank(); questDot();
initLobbies();
startDemo();
if (window.Telegram && window.Telegram.WebApp) initTG();
else if (/tgWebApp/.test(location.hash + location.search)) {
  const s = document.createElement('script');
  s.src = 'https://telegram.org/js/telegram-web-app.js';
  s.onload = initTG;
  document.head.appendChild(s);
}
if (location.hash === '#debug') window.__rb = { get game() { return game; }, cam, get phase() { return phase; }, startGame, floats };
requestAnimationFrame(frame);
setTimeout(checkDaily, 600);
}
