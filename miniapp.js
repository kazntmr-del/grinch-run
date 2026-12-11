"use strict";
// The runner is standalone and does not read or store messenger account data.
function bridge(src, onLoad) {
  const script = document.createElement('script');
  script.src = src; script.async = true;
  if (onLoad) script.addEventListener('load', onLoad, {once:true});
  document.head.append(script);
}
const launch = location.hash + '?' + location.search;
if (/tgWebApp(?:Data|Version|Platform)=/.test(launch)) {
  bridge('https://telegram.org/js/telegram-web-app.js?65', () => {
    const app = window.Telegram?.WebApp;
    app?.ready?.(); app?.expand?.(); app?.disableVerticalSwipes?.();
  });
} else {
  bridge('https://st.max.ru/js/max-web-app.js');
}
