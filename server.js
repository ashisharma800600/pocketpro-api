"use strict";
/* PocketPro API — single-file build (backend + web app together).
   Deploy: Render Web Service, build "npm install", start "npm start".
   Env: DATA_DIR (default ./data), optional S3_* for cloud audio storage. */
const fs = require("fs");
const path = require("path");

const ASSETS = {
  "/index.html": ["text/html; charset=utf-8", "<!doctype html>\n<html lang=\"hi\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#0d0a13\">\n<title>PocketPro — Audio Series</title>\n<link rel=\"icon\" href=\"data:image/png;base64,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\">\n<link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n<div id=\"app\">\n  <div class=\"boot-sk\" id=\"boot\">\n    <div class=\"boot-top\">\n      <div class=\"boot-logo anim-logo\">\n        <span class=\"wl\" style=\"--dx:-22px;--dy:16px;--r:-20deg;--d:0s\">P</span><span class=\"wl\" style=\"--dx:24px;--dy:-14px;--r:18deg;--d:.09s\">o</span><span class=\"wl\" style=\"--dx:-18px;--dy:-16px;--r:-14deg;--d:.18s\">c</span><span class=\"wl\" style=\"--dx:26px;--dy:18px;--r:22deg;--d:.27s\">k</span><span class=\"wl\" style=\"--dx:-24px;--dy:12px;--r:-18deg;--d:.36s\">e</span><span class=\"wl\" style=\"--dx:20px;--dy:-18px;--r:16deg;--d:.45s\">t</span><span class=\"wl pp\" style=\"--dx:-16px;--dy:18px;--r:-12deg;--d:.54s\">P</span><span class=\"wl pp\" style=\"--dx:22px;--dy:-12px;--r:14deg;--d:.63s\">r</span><span class=\"wl pp\" style=\"--dx:-20px;--dy:-14px;--r:-16deg;--d:.72s\">o</span>\n      </div>\n    </div>\n    <div class=\"sk-wrap\">\n      <div class=\"sk-head\"><div class=\"sk sk-logo\"></div><div class=\"sk sk-pill\"></div><div class=\"sk sk-pill\"></div><div class=\"sk sk-ava\"></div></div>\n      <div class=\"sk sk-banner\"></div>\n      <div class=\"sk-chips\"><div class=\"sk sk-chip\"></div><div class=\"sk sk-chip\"></div><div class=\"sk sk-chip\"></div><div class=\"sk sk-chip\"></div></div>\n      <div class=\"sk-t\"></div>\n      <div class=\"sk-grid\">\n        <div class=\"sk-card\"><div class=\"sk sk-img\"></div><div class=\"sk sk-line w70\"></div><div class=\"sk sk-line w45\"></div></div>\n        <div class=\"sk-card\"><div class=\"sk sk-img\"></div><div class=\"sk sk-line w70\"></div><div class=\"sk sk-line w45\"></div></div>\n        <div class=\"sk-card\"><div class=\"sk sk-img\"></div><div class=\"sk sk-line w70\"></div><div class=\"sk sk-line w45\"></div></div>\n        <div class=\"sk-card\"><div class=\"sk sk-img\"></div><div class=\"sk sk-line w70\"></div><div class=\"sk sk-line w45\"></div></div>\n        <div class=\"sk-card\"><div class=\"sk sk-img\"></div><div class=\"sk sk-line w70\"></div><div class=\"sk sk-line w45\"></div></div>\n        <div class=\"sk-card\"><div class=\"sk sk-img\"></div><div class=\"sk sk-line w70\"></div><div class=\"sk sk-line w45\"></div></div>\n      </div>\n      <div class=\"sk-t\"></div>\n      <div class=\"sk-row\"><div class=\"sk sk-thumb\"></div><div style=\"flex:1\"><div class=\"sk sk-line w60\"></div><div class=\"sk sk-line w35\"></div></div></div>\n      <div class=\"sk-row\"><div class=\"sk sk-thumb\"></div><div style=\"flex:1\"><div class=\"sk sk-line w60\"></div><div class=\"sk sk-line w35\"></div></div></div>\n    </div>\n  </div>\n</div>\n<div id=\"pbar\"></div>\n<nav id=\"nav\"></nav>\n<div id=\"sheet\"><div class=\"bd\" data-act=\"close-sheet\"></div><div id=\"sheet-body\"></div></div>\n<audio id=\"au\" preload=\"metadata\"></audio>\n<script src=\"app.js?v=2\"></script>\n</body>\n</html>\n"],
  "/style.css": ["text/css; charset=utf-8", ":root{\n  --bg:#08070b; --card:#14111a; --card2:#1d1826; --line:#2c2436;\n  --txt:#f7f3f9; --mut:#9d92a8; --acc:#ff2d78; --acc2:#7c5cff; --ok:#22c55e; --bad:#ef4444;\n}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\nhtml,body{margin:0;padding:0}\nbody{\n  background:var(--bg); color:var(--txt); font-size:15px; line-height:1.45;\n  font-family:system-ui,-apple-system,\"Segoe UI\",Roboto,\"Noto Sans\",sans-serif;\n  overscroll-behavior-y:contain;\n}\n#app{max-width:480px;margin:0 auto;min-height:100vh;padding-bottom:265px}\n.cov-l{font-weight:800;font-size:1em;opacity:.9;letter-spacing:-1px;line-height:1}\nsvg{display:block}\n.nb svg{margin:0 auto}\n\na{color:var(--acc);text-decoration:none}\nbutton{font:inherit;color:inherit;background:none;border:0;cursor:pointer}\ninput,select,textarea{font:inherit;color:var(--txt)}\n.hide{display:none!important}\n\n/* notification bell dot */\n.ndot{position:absolute;top:4px;right:6px;width:7px;height:7px;border-radius:50%;background:var(--acc);\n box-shadow:0 0 0 2px var(--bg)}\n\n/* header */\n.hdr{position:sticky;top:0;z-index:30;background:rgba(13,10,19,.92);backdrop-filter:blur(10px);\n  display:flex;align-items:center;gap:10px;padding:14px 16px 10px;border-bottom:1px solid var(--line)}\n.brand{font-weight:800;font-size:18px;letter-spacing:-.3px}\n.brand span{color:var(--acc)}\n.brand{display:flex;align-items:center;gap:8px}\n.brand-logo{width:28px;height:28px;border-radius:8px;display:block}\n.boot-img{width:64px;height:64px;border-radius:16px;display:block;margin:0 auto 6px}\n.login-logo{width:72px;height:72px;border-radius:18px;display:block;margin-bottom:14px}\n.spacer{flex:1}\n.chip{display:flex;align-items:center;gap:6px;background:var(--card2);border:1px solid var(--line);\n  padding:7px 12px;border-radius:999px;font-weight:700;font-size:13px}\n.avatar{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#c026d3,#ff2d78);\n  display:grid;place-items:center;font-weight:800;font-size:14px;color:#0a0610}\n\n/* generic */\n.wrap{padding:14px 16px}\n.sec-t{font-size:15px;font-weight:800;margin:18px 16px 10px;display:flex;align-items:center;justify-content:space-between}\n.mut{color:var(--mut)}\n.small{font-size:12.5px}\n.btn{display:block;width:100%;padding:13px 16px;border-radius:14px;font-weight:700;text-align:center;\n  background:linear-gradient(135deg,#ff2d78,#ff6aa8);color:#16040a;margin-top:10px}\n.btn.ghost{background:var(--card2);border:1px solid var(--line);color:var(--txt)}\n.btn.alt{background:linear-gradient(135deg,#c026d3,#ff2d78);color:#fff}\n.btn:disabled{opacity:.45}\n.btn.sm{padding:9px 14px;width:auto;display:inline-block;font-size:13px;border-radius:11px;margin:0}\n.badge{font-size:10.5px;font-weight:800;padding:3px 7px;border-radius:6px;letter-spacing:.3px}\n.badge.free{background:rgba(34,197,94,.16);color:#4ade80}\n.badge.paid{background:rgba(255,45,120,.16);color:var(--acc)}\n.badge.demo{background:rgba(124,92,255,.18);color:#a78bfa}\n\n/* home */\n.hero{position:relative;border-radius:20px;overflow:hidden;margin:4px 16px 0;padding:20px;\n  background:linear-gradient(135deg,#2a0a1a,#7a0f3d 55%,#ff2d78)}\n.hero h1{margin:0 0 6px;font-size:22px;line-height:1.2}\n.hero p{margin:0 0 14px;color:#ffd6e7;font-size:13px}\n.hero .btn{width:auto;display:inline-block;padding:10px 18px;margin:0}\n.chips{display:flex;gap:8px;overflow-x:auto;padding:14px 16px 4px;scrollbar-width:none}\n.chips::-webkit-scrollbar{display:none}\n.chip2{white-space:nowrap;padding:8px 14px;border-radius:999px;background:var(--card);border:1px solid var(--line);\n  font-size:13px;font-weight:600;color:var(--mut)}\n.chip2.on{background:var(--txt);color:#08070b;border-color:var(--txt)}\n.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:0 16px}\n.card{cursor:pointer}\n.cover{aspect-ratio:1/1;border-radius:16px;display:grid;place-items:center;font-size:38px;position:relative;\n  box-shadow:0 8px 20px rgba(0,0,0,.35)}\n.cover .tag{position:absolute;left:8px;bottom:8px;font-size:10px;font-weight:800;background:rgba(0,0,0,.55);\n  padding:3px 7px;border-radius:6px;backdrop-filter:blur(4px)}\n.c-title{font-size:13.5px;font-weight:700;margin-top:8px;line-height:1.3}\n.c-sub{font-size:11.5px;color:var(--mut);margin-top:2px}\n.row{display:flex;gap:12px;align-items:center;padding:10px 16px}\n.row .cover{width:64px;height:64px;border-radius:12px;font-size:24px;flex:none;aspect-ratio:auto}\n.cover.mini{width:64px;height:64px;border-radius:14px;font-size:24px;aspect-ratio:auto;flex:none}\n.cover.sp-cover{width:112px;height:112px;border-radius:16px;font-size:44px;aspect-ratio:auto;flex:none;box-shadow:0 10px 24px rgba(0,0,0,.4)}\n\n/* series page */\n.sp-hero{padding:18px 16px 10px;background:linear-gradient(180deg,#1a1220,#08070b)}\n.sp-top{display:flex;gap:14px}\n.sp-cover{width:112px;height:112px;border-radius:16px;display:grid;place-items:center;font-size:44px;flex:none;\n  box-shadow:0 10px 24px rgba(0,0,0,.4)}\n.sp-h{font-size:20px;font-weight:800;line-height:1.25;margin:0 0 6px}\n.ep{display:flex;align-items:center;gap:12px;padding:13px 16px;border-bottom:1px solid var(--line);cursor:pointer}\n.ep:active{background:var(--card)}\n.ep-n{width:30px;height:30px;border-radius:50%;background:var(--card2);display:grid;place-items:center;\n  font-size:12px;font-weight:800;flex:none;color:var(--mut)}\n.ep.playing .ep-n{background:var(--acc);color:#16040a}\n.ep-t{font-size:14px;font-weight:600;line-height:1.3}\n.ep-s{font-size:11.5px;color:var(--mut);margin-top:3px;display:flex;gap:8px;align-items:center}\n\n/* player bar */\n#pbar{position:fixed;left:0;right:0;bottom:64px;z-index:40;max-width:480px;margin:0 auto;\n  padding:0 10px 6px;display:none}\n#pbar.on{display:block}\n.pb{background:linear-gradient(135deg,#241828,#141018);border:1px solid var(--line);border-radius:16px;\n  padding:10px 12px;box-shadow:0 12px 30px rgba(0,0,0,.5)}\n.pb-top{display:flex;align-items:center;gap:11px}\n.pb-cov{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;font-size:18px;flex:none}\n.pb-t{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.pb-s{font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.pb-btn{width:38px;height:38px;border-radius:50%;background:var(--acc);color:#16040a;display:grid;place-items:center;\n  font-size:16px;flex:none;font-weight:800}\n.pb-x{width:28px;height:28px;color:var(--mut);font-size:16px;flex:none}\n.track{height:3px;background:var(--line);border-radius:3px;margin-top:9px;overflow:hidden}\n.track > i{display:block;height:100%;width:0;background:var(--acc);border-radius:3px}\n.pb-times{display:flex;justify-content:space-between;font-size:10.5px;color:var(--mut);margin-top:4px}\n.pb-ctrl{display:flex;align-items:center;gap:10px;margin-top:8px}\n.pb-skip{width:46px;height:36px;border-radius:11px;background:var(--card2);border:1px solid var(--line);\n  color:var(--txt);font-size:12.5px;font-weight:800;display:grid;place-items:center;letter-spacing:.2px}\n.pb-skip:active{background:#2c1f2c}\n.pb-sleep{margin-left:auto;font-size:11px;font-weight:800;color:var(--acc);background:rgba(255,45,120,.12);\n  padding:5px 9px;border-radius:8px}\n\n/* bottom nav */\n#nav{position:fixed;left:0;right:0;bottom:0;z-index:45;max-width:480px;margin:0 auto;\n  display:flex;background:rgba(19,14,27,.96);backdrop-filter:blur(12px);border-top:1px solid var(--line);\n  padding:6px 0 calc(6px + env(safe-area-inset-bottom))}\n.nb{flex:1;text-align:center;padding:6px 0;color:var(--mut);font-size:10.5px;font-weight:700}\n.nb i{display:block;font-size:19px;font-style:normal;line-height:1.3}\n.nb.on{color:var(--acc)}\n\n/* sheet */\n#sheet{position:fixed;inset:0;z-index:60;display:none}\n#sheet.on{display:block}\n.bd{position:absolute;inset:0;background:rgba(0,0,0,.6)}\n.sheet{position:absolute;left:0;right:0;bottom:0;max-width:480px;margin:0 auto;background:var(--card);\n  border-radius:22px 22px 0 0;padding:18px 18px calc(22px + env(safe-area-inset-bottom));\n  border-top:1px solid var(--line);animation:up .18s ease-out}\n@keyframes up{from{transform:translateY(24px);opacity:.6}to{transform:none;opacity:1}}\n.sheet-h{display:flex;align-items:flex-start;gap:10px;margin-bottom:4px}\n.sheet-h b{font-size:16px;flex:1}\n.x{color:var(--mut);font-size:18px;padding:0 4px}\n\n/* forms */\n.f{margin-top:12px}\n.f label{display:block;font-size:12px;font-weight:700;color:var(--mut);margin-bottom:6px;text-transform:uppercase;letter-spacing:.4px}\n.f input,.f select,.f textarea{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:12px;\n  padding:12px;outline:none}\n.f input:focus,.f select:focus,.f textarea:focus{border-color:var(--acc2)}\n.f textarea{min-height:74px;resize:vertical}\n.filebox{border:1.5px dashed var(--line);border-radius:14px;padding:18px;text-align:center;color:var(--mut);font-size:13px}\n.filebox.has{border-color:var(--ok);color:var(--txt)}\n\n/* compact meta icons */\n.mi{display:inline-flex;align-items:center;gap:3px;font-size:11px;color:var(--mut);white-space:nowrap}\n.mi svg{width:12px;height:12px;opacity:.85;flex:none}\n.ep-s{display:flex;flex-wrap:wrap;gap:8px;align-items:center}\n\n.freeico{display:inline-flex;align-items:center;color:#22c55e}\n.freeico svg{width:13px;height:13px}\n\n.mi.paid{color:var(--acc);font-weight:800}\n.mi.paid svg{width:12px;height:12px}\n\n/* promote plan cards */\n.plangrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:6px 0 14px}\n.plancard{position:relative;background:var(--card2);border:1.5px solid var(--line);border-radius:14px;\n padding:12px 8px;text-align:center;color:var(--txt)}\n.plancard.on{border-color:var(--acc);background:rgba(255,45,120,.12)}\n.pc-days{font-size:15px;font-weight:800}\n.pc-price{font-size:11.5px;color:var(--mut);margin-top:3px}\n.pc-check{position:absolute;top:6px;right:8px;color:var(--acc);font-weight:900;font-size:12px}\n.stchip{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:999px;\n border:1px solid var(--line);font-size:10px;font-weight:800;letter-spacing:.4px;line-height:1.6;white-space:nowrap}\n.stchip i{width:6px;height:6px;border-radius:50%;display:inline-block}\n.stchip.live{color:#4ade80;border-color:rgba(34,197,94,.4);background:rgba(34,197,94,.12)}\n.stchip.live i{background:#4ade80}\n.stchip.pend{color:#fbbf24;border-color:rgba(251,191,36,.4);background:rgba(251,191,36,.12)}\n.stchip.pend i{background:#fbbf24}\n.stchip.rej{color:#f87171;border-color:rgba(239,68,68,.4);background:rgba(239,68,68,.12);gap:3px}\n.stchip.promo{color:var(--acc);border-color:rgba(255,45,120,.4);background:rgba(255,45,120,.12)}\n\n/* section heading spacing */\n.sec-t{padding-left:14px;padding-right:14px}\n\n/* app animations */\n@keyframes ppIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}\n@keyframes ppPop{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}\n@keyframes ppSheet{from{transform:translateY(100%)}to{transform:translateY(0)}}\n@keyframes ppBar{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}\n@keyframes ppDrop{from{transform:translateY(-14px);opacity:0}to{transform:translateY(0);opacity:1}}\n@keyframes ppShimmer{0%{opacity:.55}50%{opacity:1}100%{opacity:.55}}\n\n.wrap{animation:ppIn .24s cubic-bezier(.22,.7,.3,1) both}\n.sec-t{animation:ppIn .3s ease both}\n.row{animation:ppIn .26s ease both}\n.row:nth-child(2){animation-delay:0s}\n.row:nth-child(3){animation-delay:0s}\n.row:nth-child(4){animation-delay:0s}\n.ep2{animation:ppIn .24s ease both;transition:background .16s ease}\n.hcard{animation:ppPop .3s cubic-bezier(.22,.7,.3,1) both}\n.hcard:nth-child(2){animation-delay:0s}\n.hcard:nth-child(3){animation-delay:0s}\n.hcard:nth-child(4){animation-delay:0s}\n.sheet{animation:ppSheet .26s cubic-bezier(.22,.7,.3,1) both}\n#pbar.on{animation:ppBar .24s cubic-bezier(.22,.7,.3,1) both}\n.notif{animation:ppDrop .28s cubic-bezier(.22,.7,.3,1) both}\n.btn,.chip,.chip2,.pb-btn,.pb-skip,.gh,.avatar{transition:transform .12s ease,filter .16s ease,background .16s ease}\n.btn:active,.chip:active,.chip2:active,.pb-btn:active,.pb-skip:active,.gh:active,.avatar:active{transform:scale(.96)}\n.cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;\n opacity:0;transition:opacity .3s ease, transform .3s ease}\n.cover img.in{opacity:1}\n.cover .cov-l{position:relative;z-index:0}\n.cover img,.th img,.mini img{transition:transform .3s ease}\n.cover:active img{transform:scale(1.03)}\n.slides{transition:transform .35s cubic-bezier(.22,.7,.3,1)}\n.dots .dot{transition:background .2s ease,width .2s ease}\n@media(prefers-reduced-motion:reduce){\n  .wrap,.sec-t,.row,.ep2,.hcard,.sheet,#pbar.on,.notif{animation:none}\n  .btn,.chip,.chip2,.pb-btn,.pb-skip,.gh,.avatar,.cover img,.slides,.dots .dot{transition:none}\n}\n\n/* subcategory chips */\n.chips.sub{padding-top:6px;margin-top:0;padding-bottom:2px}\n.chips{padding-bottom:6px}\n.chip3{flex:none;padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:transparent;\n color:var(--mut);font-size:12px;font-weight:700}\n.chip3.on{background:rgba(255,45,120,.14);border-color:rgba(255,45,120,.5);color:#ff2d78}\n\n/* continue listening cards */\n.hcard.cont .cover{position:relative}\n.cont-play{position:absolute;right:8px;bottom:8px;width:28px;height:28px;border-radius:50%;\n background:rgba(0,0,0,.55);display:grid;place-items:center;color:#fff;backdrop-filter:blur(4px)}\n.cont-play svg{width:13px;height:13px}\n.cont-bar{position:absolute;left:8px;right:8px;bottom:6px;height:3px;border-radius:3px;background:rgba(255,255,255,.22);overflow:hidden}\n.cont-bar i{display:block;height:100%;background:var(--acc);border-radius:3px}\n.hcard.cont .ct{font-size:12.5px;font-weight:800;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.hcard.cont .cs{font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n\n/* upload progress overlay */\n.upb{position:fixed;left:0;right:0;bottom:0;z-index:120;padding:10px 14px 16px;background:rgba(12,9,16,.96);\n border-top:1px solid var(--line);backdrop-filter:blur(8px);animation:ppBar .2s ease both}\n.upb-in{max-width:460px;margin:0 auto}\n.upb-t{font-size:12.5px;color:var(--txt);font-weight:700;margin-bottom:7px}\n.upb-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}\n.upb-bar i{display:block;height:100%;background:var(--acc);border-radius:6px;transition:width .18s ease}\n\n/* like button */\n.likebtn{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;\n border:1px solid var(--line);background:transparent;color:var(--mut);font-size:11.5px;font-weight:800}\n.likebtn.on{color:#ff2d78;border-color:rgba(255,45,120,.45);background:rgba(255,45,120,.12)}\n.likebtn svg{width:14px;height:14px}\n.likebtn.sm{padding:3px 8px;font-size:10.5px}\n.likebtn.sm svg{width:12px;height:12px}\n\n/* listened marks */\n.lmark{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;white-space:nowrap}\n.lmark.done{color:#4ade80}\n.lmark.done svg{width:11px;height:11px}\n.lmark.part{position:relative;padding:2px 7px;border-radius:999px;background:rgba(255,45,120,.12);\n border:1px solid rgba(255,45,120,.35);color:#ff2d78;overflow:hidden}\n.lmark.part i{position:absolute;left:0;top:0;bottom:0;background:rgba(255,45,120,.28);border-radius:999px}\n.lmark.part b{position:relative;font-size:10px}\n\n/* episode progress bar */\n.epbar{height:3px;border-radius:3px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}\n.epbar i{display:block;height:100%;background:var(--acc);border-radius:3px;transition:width .25s ease}\n.epbar.done i{background:#4ade80}\n\n/* notifications screen (soft card style) */\n.nwrap{padding-top:10px}\n.nhead{display:flex;align-items:center;gap:10px;margin:2px 0 16px}\n.nback{width:36px;height:36px;border-radius:12px;background:var(--card2);border:1px solid var(--line);\n color:var(--txt);font-size:20px;line-height:1;display:grid;place-items:center;padding:0}\n.ntitle{font-size:19px;font-weight:800;letter-spacing:.2px;flex:1}\n.ncount{min-width:28px;height:28px;border-radius:999px;display:grid;place-items:center;\n background:rgba(255,45,120,.14);border:1px solid rgba(255,45,120,.4);color:var(--acc);\n font-size:12px;font-weight:800;padding:0 8px}\n.ncard{position:relative;border-radius:20px;padding:14px;margin-bottom:12px;\n background:linear-gradient(160deg,rgba(255,255,255,.055),rgba(255,255,255,.02));\n border:1px solid rgba(255,255,255,.08);\n box-shadow:0 10px 26px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.06)}\n.ncard::after{content:\"\";position:absolute;inset:-1px;border-radius:20px;pointer-events:none;\n box-shadow:0 0 0 1px rgba(255,45,120,.06), 0 8px 30px rgba(255,45,120,.10)}\n.ntop{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}\n.npill{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;\n background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);\n font-size:9.5px;font-weight:900;letter-spacing:.9px;color:#cfc6d8}\n.npill svg{width:11px;height:11px}\n.npill.acc{background:rgba(255,45,120,.14);border-color:rgba(255,45,120,.4);color:var(--acc)}\n.ntime{font-size:10.5px;color:var(--mut)}\n.ntxt{font-size:15px;font-weight:800;line-height:1.3}\n.nbody{font-size:12.5px;color:var(--mut);margin-top:4px;line-height:1.45}\n.nimg{width:100%;max-height:140px;object-fit:cover;border-radius:14px;margin-bottom:10px}\n.nfoot{margin-top:12px;display:flex;justify-content:flex-end}\n.ndel{padding:7px 14px;border-radius:999px;background:rgba(239,68,68,.14);\n border:1px solid rgba(239,68,68,.4);color:#f87171;font-size:11.5px;font-weight:800}\n.nempty{padding:60px 10px;text-align:center;color:var(--mut);font-size:13px}\n.nempty-ic{width:54px;height:54px;border-radius:18px;margin:0 auto 14px;display:grid;place-items:center;\n background:rgba(255,255,255,.05);border:1px solid var(--line);color:var(--acc)}\n.nempty-ic svg{width:22px;height:22px}\n\n/* notification dropdown */\n.nscrim{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:90;animation:ppIn .18s ease both}\n.ndrop{position:fixed;left:10px;right:10px;top:64px;max-width:460px;margin:0 auto;z-index:95;\n max-height:70vh;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;\n background:rgba(18,15,24,.98);border:1px solid rgba(255,255,255,.1);\n box-shadow:0 22px 60px rgba(0,0,0,.6), 0 0 0 1px rgba(255,45,120,.08);\n animation:ppDrop .22s cubic-bezier(.22,.7,.3,1) both;backdrop-filter:blur(14px)}\n.ndrop .nhead{display:flex;align-items:center;gap:10px;padding:14px 14px 10px;border-bottom:1px solid rgba(255,255,255,.07)}\n.ndrop .ntitle{font-size:16px;font-weight:800;flex:1}\n.nclose{width:30px;height:30px;border-radius:10px;background:rgba(255,255,255,.06);\n border:1px solid rgba(255,255,255,.1);color:var(--mut);display:grid;place-items:center;padding:0}\n.nclose svg{width:13px;height:13px}\n.nlist{overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}\n.ndrop .ncard{margin:0}\n.ndrop .nempty{padding:36px 10px}\n\n/* badge icons (sponsored / free / paid) */\n.tag.ico{display:inline-flex;align-items:center;gap:3px;padding:3px 7px;font-size:9px}\n.tag.ico svg{width:10px;height:10px}\n.tag.ico b{font-size:9px;font-weight:800}\n.tag.ico.ad{position:absolute;left:auto;right:8px;top:8px;bottom:auto;background:rgba(255,45,120,.92);color:#fff;border-radius:999px}\n.tag.ico.fr{background:rgba(0,0,0,.6);color:#e8ffe8;border-radius:999px}\n.tag.ico.pd{background:rgba(0,0,0,.6);color:#ffd6e7;border-radius:999px}\n.sp-tag{width:22px;height:22px;border-radius:999px;display:grid;place-items:center;\n background:rgba(255,45,120,.9);color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.45)}\n.sp-tag svg{width:11px;height:11px}\n\n/* ranking grid badge */\n.hgrid .hcard .card{position:relative}\n.rank-badge{position:absolute;left:6px;top:6px;min-width:18px;height:18px;border-radius:999px;\n display:grid;place-items:center;font-size:9.5px;font-weight:900;color:#12060c;\n background:linear-gradient(180deg,#ffd24a,#ffb300);box-shadow:0 2px 6px rgba(0,0,0,.5);padding:0 5px}\n\n/* update banner */\n.updbar{position:fixed;left:10px;right:10px;bottom:78px;z-index:110;max-width:460px;margin:0 auto;\n display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:16px;\n background:linear-gradient(135deg,#2a1030,#141018);border:1px solid rgba(255,45,120,.45);\n box-shadow:0 14px 34px rgba(0,0,0,.55);animation:ppIn .25s ease both}\n.upd-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}\n.upd-txt b{font-size:12.5px;color:#fff}\n.upd-txt span{font-size:10.5px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.upd-go{padding:7px 13px;border-radius:999px;background:var(--acc);color:#12060c;font-size:11.5px;font-weight:900}\n.upd-x{color:var(--mut);padding:4px;display:grid;place-items:center}\n.upd-x svg{width:12px;height:12px}\n\n/* animated logo letters */\n.anim-logo{display:flex;align-items:baseline;gap:1px;font-size:21px;font-weight:800;letter-spacing:-.3px}\n.anim-logo .wl{display:inline-block;color:var(--txt);opacity:0;\n animation:letterIn 2.2s cubic-bezier(.22,.7,.3,1) infinite;animation-delay:var(--d)}\n.anim-logo .wl.pp{color:var(--acc)}\n@keyframes letterIn{\n 0%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(.65)}\n 22%{opacity:1;transform:translate(0,0) rotate(0) scale(1)}\n 78%{opacity:1;transform:translate(0,0) rotate(0) scale(1)}\n 100%{opacity:0;transform:translate(0,0) rotate(0) scale(1)}\n}\n@media (prefers-reduced-motion: reduce){.anim-logo .wl{animation:none;opacity:1;transform:none}}\n\n/* skeleton loading */\n.boot-sk{min-height:100vh;padding:14px 0 30px;background:var(--bg)}\n.boot-top{display:flex;align-items:center;justify-content:space-between;padding:6px 16px 10px}\n.boot-sk .boot-logo{display:flex;align-items:center;gap:8px;font-size:19px}\n.boot-sk .boot-img{width:30px;height:30px;border-radius:9px}\n.boot-sk .ldr{height:24px;gap:4px}\n.boot-sk .ldr span{width:5px;border-radius:4px}\n.boot-sk .boot-msg{text-align:center;font-size:12.5px;color:var(--txt);font-weight:700;margin:4px 0 2px}\n.boot-sk .boot-sub{text-align:center;font-size:11px;color:var(--mut);padding:0 24px 12px}\n.sk-wrap{padding:0 16px}\n.sk{background:linear-gradient(90deg,#1a1622 25%,#241d2e 37%,#1a1622 63%);\n background-size:400% 100%;animation:skShimmer 1.35s ease-in-out infinite;border-radius:10px}\n@keyframes skShimmer{0%{background-position:100% 0}100%{background-position:0 0}}\n.sk-head{display:flex;align-items:center;gap:8px;margin-bottom:12px}\n.sk-logo{width:34px;height:34px;border-radius:10px}\n.sk-pill{width:54px;height:28px;border-radius:999px;margin-left:auto}\n.sk-ava{width:34px;height:34px;border-radius:999px}\n.sk-banner{width:100%;height:150px;border-radius:18px;margin-bottom:14px}\n.sk-chips{display:flex;gap:8px;margin-bottom:16px}\n.sk-chip{width:76px;height:32px;border-radius:999px}\n.sk-t{width:120px;height:16px;border-radius:6px;margin:4px 0 12px}\n.sk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:20px}\n.sk-card .sk-img{width:100%;aspect-ratio:2.4/1;border-radius:10px;margin-bottom:6px}\n.sk-line{height:9px;border-radius:5px;margin-bottom:5px}\n.sk-line.w70{width:70%}.sk-line.w60{width:60%}.sk-line.w45{width:45%}.sk-line.w35{width:35%}\n.sk-row{display:flex;gap:12px;align-items:center;margin-bottom:14px}\n.sk-thumb{width:56px;height:56px;border-radius:12px;flex:none}\n@media (prefers-reduced-motion: reduce){.sk{animation:none}}\n\n/* home section cards (notification style) */\n.hsec{position:relative;margin:0 12px 14px;padding:12px 12px 14px;border-radius:20px;\n background:linear-gradient(160deg,rgba(255,255,255,.055),rgba(255,255,255,.02));\n border:1px solid rgba(255,255,255,.08);\n box-shadow:0 10px 26px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.06)}\n.hsec::after{content:\"\";position:absolute;inset:-1px;border-radius:20px;pointer-events:none;\n box-shadow:0 0 0 1px rgba(255,45,120,.06), 0 8px 30px rgba(255,45,120,.10)}\n.hsec-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;padding:0 2px}\n.hsec .hgrid{padding:0}\n.hsec .hscroll{padding:0}\n.hsec .npill{font-size:9.5px}\n\n/* notification-style action buttons */\n.nrow{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 0}\n.nbtn{display:flex;align-items:center;gap:9px;padding:11px 12px;border-radius:16px;min-width:0;\n background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.02));\n border:1px solid rgba(255,255,255,.09);box-shadow:0 8px 20px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.05);\n color:var(--txt);font-size:12px;font-weight:800;text-align:left;cursor:pointer}\n.nbtn:active{transform:scale(.985)}\n.nbtn-i{width:26px;height:26px;flex:none;border-radius:9px;display:grid;place-items:center;\n background:rgba(255,45,120,.16);border:1px solid rgba(255,45,120,.35);color:var(--acc)}\n.nbtn-i svg{width:13px;height:13px}\n.nbtn-t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n\n/* studio button row + banner hint */\n.btn-row{display:flex;gap:10px}\n.btn-row .btn{flex:1;margin:0}\n.bnr-hint{font-size:10.5px;color:var(--mut);margin:8px 2px 0;line-height:1.35}\n.bnr-picked{font-size:11px;color:var(--acc);margin:6px 2px 0;font-weight:700;word-break:break-all}\n\n/* coming soon card */\n.soon-wrap{padding:18px 16px 26px}\n.soon-card{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;\n padding:26px 18px;border-radius:22px;\n background:linear-gradient(160deg,rgba(255,45,120,.13),rgba(255,255,255,.03));\n border:1px solid rgba(255,45,120,.22);box-shadow:0 12px 30px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.06)}\n.soon-ring{width:52px;height:52px;border-radius:999px;display:grid;place-items:center;color:var(--acc);\n background:rgba(255,45,120,.14);border:1px solid rgba(255,45,120,.4);\n animation:soonPulse 2s ease-in-out infinite}\n.soon-ring svg{width:22px;height:22px}\n@keyframes soonPulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(255,45,120,.35)}50%{transform:scale(1.06);box-shadow:0 0 0 10px rgba(255,45,120,0)}}\n.soon-ttl{font-size:19px;font-weight:900;letter-spacing:-.3px;color:#fff}\n.soon-sub{font-size:12px;color:var(--mut);max-width:250px;line-height:1.45}\n.soon-dots{display:flex;gap:5px;margin-top:2px}\n.soon-dots i{width:6px;height:6px;border-radius:999px;background:var(--acc);opacity:.35;\n animation:soonDot 1.2s ease-in-out infinite}\n.soon-dots i:nth-child(2){animation-delay:.18s}\n.soon-dots i:nth-child(3){animation-delay:.36s}\n@keyframes soonDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}\n\n/* EP NO badge */\n.epno{display:inline-block;font-size:10px;font-weight:900;letter-spacing:.4px;color:#12060c;\n background:linear-gradient(180deg,#ffd24a,#ffb300);padding:2px 7px;border-radius:7px;vertical-align:1px}\n.epno-row{display:flex;align-items:center;gap:8px}\n.epno-row .epno{flex:none}\n.epno-row input{flex:1;min-width:0}\n\n/* episode number on thumbnail */\n.th-ep{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1}\n.th-ep b{font-size:9px;font-weight:800;letter-spacing:.14em;color:var(--acc);opacity:.95}\n.th-ep i{font-size:20px;font-weight:900;font-style:normal;color:#fff}\n\n/* section \"all\" button */\n.nall{display:inline-flex;align-items:center;gap:5px;padding:4px 9px 4px 11px;border-radius:999px;\n background:rgba(255,45,120,.14);border:1px solid rgba(255,45,120,.32);color:var(--acc);\n font-size:10.5px;font-weight:800;cursor:pointer}\n.nall span{color:#fff;font-weight:900}\n.nall svg{width:11px;height:11px}\n\n/* all-series list (banner view) */\n.allhead{display:flex;align-items:center;gap:10px;padding:10px 14px 12px}\n.allhead b{font-size:13px;letter-spacing:.6px;font-weight:900;flex:1;min-width:0}\n.allhead .alln{font-size:11px;color:var(--mut);font-weight:700}\n.allback{width:34px;height:34px;border-radius:999px;display:grid;place-items:center;\n background:#17131f;border:1px solid #2a2233;color:#e6e0ec}\n.allrow{margin:0 14px 12px;border-radius:16px;overflow:hidden;background:#12101a;\n border:1px solid #221b2b;box-shadow:0 10px 24px rgba(0,0,0,.35)}\n.allban{position:relative;width:100%;aspect-ratio:2.4/1;display:grid;place-items:center;overflow:hidden}\n.allban img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s ease}\n.allban img.in{opacity:1}\n.all-l{font-size:34px;font-weight:900;color:rgba(255,255,255,.85)}\n.allmeta{padding:9px 12px 11px}\n.allmeta b{display:block;font-size:13.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.allmeta span{display:block;font-size:11px;color:var(--mut);margin-top:2px}\n\n/* misc */\n.kv{display:flex;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--line);font-size:14px}\n.kv b{font-weight:700}\n.pill-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}\n.pill{padding:9px 14px;border-radius:12px;background:var(--card2);border:1px solid var(--line);font-size:13px;font-weight:700}\n.pill.on{border-color:var(--acc);color:var(--acc)}\n/* download chips + downloads screen */\n.dlchip{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;padding:3px 8px;\n border-radius:999px;border:1px solid var(--line);color:var(--acc);background:transparent;cursor:pointer}\n.dlchip.on{background:rgba(74,222,128,.14);color:#4ade80;border-color:rgba(74,222,128,.35)}\n.dlchip.dim{color:var(--mut);border-color:var(--line)}\n.stag{display:inline-block;font-size:10.5px;font-weight:700;color:var(--txt);background:var(--card2);\n border:1px solid var(--line);border-radius:999px;padding:2px 8px}\n\n/* series banner */\n.sp-banner{margin:10px 16px 0;border-radius:18px;overflow:hidden;aspect-ratio:2.4/1;background:var(--card)}\n.sp-banner img{width:100%;height:100%;object-fit:cover;display:block}\n\n/* series page: tabs + episode list */\n.sptabs{display:flex;gap:24px;padding:12px 16px 0;border-bottom:1px solid var(--line);margin-top:6px}\n.sptab{position:relative;padding:8px 0 12px;font-size:14px;font-weight:700;color:var(--mut)}\n.sptab.on{color:var(--txt)}\n.sptab.on:after{content:\"\";position:absolute;left:0;right:0;bottom:-1px;height:2.5px;background:var(--acc);border-radius:2px}\n.sptab .cnt{background:var(--card2);color:var(--txt);font-size:10.5px;padding:2px 6px;border-radius:6px;margin-left:4px}\n\n.adbanner{display:flex;align-items:center;gap:12px;margin:12px 16px 6px;padding:14px 16px;border-radius:16px;\n background:linear-gradient(135deg,#ff2d78,#c026d3);color:#fff;cursor:pointer;box-shadow:0 8px 22px rgba(255,45,120,.28)}\n.adbanner.dim{background:var(--card2);border:1px solid var(--line);box-shadow:none;color:var(--mut);cursor:default}\n\n.ep2{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--line);cursor:pointer}\n.ep2:active{background:var(--card)}\n.ep2.playing{background:rgba(255,45,120,.08)}\n.ep-thumb{width:64px;height:64px;border-radius:12px;flex:none;position:relative;overflow:hidden;display:grid;place-items:center}\n.ep-thumb img{width:100%;height:100%;object-fit:cover;display:block}\n.th-l{font-size:24px;font-weight:800;color:#fff;opacity:.9}\n.lock-ov{position:absolute;inset:0;background:rgba(8,7,11,.55);display:grid;place-items:center;color:#fff}\n.play-ov{position:absolute;inset:0;background:rgba(255,45,120,.55);display:grid;place-items:center;color:#fff}\n.ep-t{font-size:12.5px;font-weight:700;line-height:1.3;margin-bottom:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.ep-sub{display:flex;flex-wrap:wrap;gap:6px;align-items:center}\n.coinpill{display:inline-flex;align-items:center;gap:4px;background:rgba(255,45,120,.14);color:var(--acc);\n font-size:11.5px;font-weight:800;padding:3px 8px;border-radius:999px}\n.ep-right{color:var(--acc);flex:none}\n\n/* daily streak */\n.streak-card{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#2a0f1d,#1a1220);\n border:1px solid #5a2038;border-radius:16px;padding:14px}\n.sgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 14px}\n.sday{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px 6px;text-align:center}\n.sday.on{border-color:var(--acc);background:rgba(255,45,120,.12)}\n\n/* notification banner */\n.notif{position:fixed;left:12px;right:12px;top:66px;z-index:80;max-width:456px;margin:0 auto;\n background:linear-gradient(135deg,#241828,#141018);border:1px solid var(--line);border-radius:14px;\n padding:12px 14px;display:flex;gap:10px;align-items:flex-start;box-shadow:0 12px 30px rgba(0,0,0,.55)}\n.notif .x{color:var(--mut);padding:2px}\n\n/* boot loader */\n.boot{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center}\n.boot-logo{font-weight:800;font-size:24px;letter-spacing:-.5px}\n.boot-logo span{color:var(--acc)}\n/* loader: sound-wave bars with glow */\n.ldr{display:flex;align-items:flex-end;justify-content:center;gap:6px;height:56px;margin:6px 0 4px}\n.ldr span{display:block;width:8px;border-radius:6px;height:18px;\n background:linear-gradient(180deg,#ff7ab0,var(--acc));\n box-shadow:0 0 14px rgba(255,45,120,.55);\n animation:wave 1.15s ease-in-out infinite}\n.ldr span:nth-child(1){animation-delay:0s}\n.ldr span:nth-child(2){animation-delay:.12s}\n.ldr span:nth-child(3){animation-delay:.24s}\n.ldr span:nth-child(4){animation-delay:.36s}\n.ldr span:nth-child(5){animation-delay:.48s}\n@keyframes wave{\n 0%,100%{height:14px;opacity:.55;transform:translateY(0)}\n 50%{height:46px;opacity:1;transform:translateY(-2px)}\n}\n.boot-img{animation:logoPulse 2.4s ease-in-out infinite}\n@keyframes logoPulse{\n 0%,100%{filter:drop-shadow(0 0 0 rgba(255,45,120,0))}\n 50%{filter:drop-shadow(0 0 18px rgba(255,45,120,.55))}\n}\n.spinner{width:34px;height:34px;border-radius:50%;border:3px solid var(--line);border-top-color:var(--acc);animation:spin .9s linear infinite}\n@keyframes spin{to{transform:rotate(360deg)}}\n.boot-msg{font-size:14px;font-weight:700}\n.boot-sub{font-size:12px;color:var(--mut);max-width:260px;line-height:1.5}\n\n/* slider */\n.slider{position:relative;overflow:hidden;margin:4px 16px 0;border-radius:20px;background:var(--card)}\n.slides{display:flex;transition:transform .5s ease}\n.slide{min-width:100%;height:180px;position:relative;display:flex;align-items:flex-end;padding:16px;box-sizing:border-box;cursor:pointer}\n.slide img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\n.slide .ov{position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,10,19,.10) 0%,rgba(13,10,19,.88) 100%)}\n.slide .txt{position:relative;z-index:2}\n.dots{position:absolute;right:12px;bottom:10px;display:flex;gap:5px;z-index:3}\n.dot{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.35);display:block;transition:width .2s}\n.dot.on{background:var(--acc);width:16px;border-radius:3px}\n\n/* horizontal rows */\n.hscroll{display:flex;gap:12px;overflow-x:auto;padding:0 16px 8px;scrollbar-width:none;scroll-snap-type:x proximity}\n.hscroll::-webkit-scrollbar{display:none}\n.hcard{width:132px;flex:none;scroll-snap-align:start}\n.hcard .cover{width:132px;height:132px;aspect-ratio:auto;border-radius:14px;font-size:32px}\n.hcard .c-title{font-size:12.5px}\n/* home wide grid: 3 per row, banner 2.4:1 */\n.hgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:0 14px 8px}\n.hgrid .hcard{width:auto;flex:none;min-width:0}\n.hgrid .hcard .cover{width:100%;height:auto;aspect-ratio:2.4/1;border-radius:10px;font-size:20px}\n.hgrid .hcard .c-title{font-size:10.5px;line-height:1.25;margin-top:5px;\n display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n.hgrid .hcard .c-sub{font-size:9px;margin-top:1px;display:flex;gap:5px;flex-wrap:wrap}\n.hgrid .hcard .c-sub .mi{font-size:9px;gap:2px}\n.hgrid .hcard .c-sub .mi svg{width:9px;height:9px}\n.hgrid .hcard .tag{font-size:8.5px;padding:2px 6px;border-radius:6px}\n.hcard .c-sub{font-size:10.5px}\n\n.chart{display:flex;align-items:flex-end;gap:8px;height:96px;padding:8px 0}\n.bar-col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}\n.bar{width:100%;max-width:34px;background:linear-gradient(180deg,var(--acc),#ff6aa8);border-radius:5px 5px 0 0}\n.bar-val{font-size:9.5px;color:var(--mut);margin-bottom:3px}\n.bar-l{font-size:10px;color:var(--mut);margin-top:5px}\n.payout-card{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--card);\n  border:1px solid var(--line);border-radius:16px;padding:16px}\n.empty{text-align:center;color:var(--mut);padding:36px 20px;font-size:13.5px}\n.foot{text-align:center;color:#5b5170;font-size:10.5px;padding:22px 16px 8px}\n.toast{position:fixed;left:50%;top:76px;transform:translateX(-50%);pointer-events:none;background:#f7f3f9;color:#0a0610;\n  padding:11px 18px;border-radius:12px;font-size:13px;font-weight:700;z-index:90;max-width:86%;text-align:center;\n  box-shadow:0 10px 30px rgba(0,0,0,.5)}\n"],
  "/app.js": ["application/javascript; charset=utf-8", "\"use strict\";\n/* PocketPro client — talks to /api, audio streamed from /media (S3/R2 in cloud mode) */\nvar BUILD = \"v2.0 · cloud\";\nif (\"serviceWorker\" in navigator) {\n  try { navigator.serviceWorker.register(\"/sw.js\").catch(function () {}); } catch (e) {}\n}\n\nvar LOGO_SRC = \"data:image/png;base64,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\";\nvar IS_LOCAL = location.protocol === \"file:\"\n  || location.hostname === \"127.0.0.1\"\n  || location.hostname === \"localhost\"\n  || !location.hostname;\nvar SERVER = (function () {\n  try {\n    if (window.PocketProNative && window.PocketProNative.serverUrl) {\n      var u = window.PocketProNative.serverUrl();\n      if (u) return String(u).replace(/\\/+$/, \"\");\n    }\n  } catch (e) {}\n  return \"https://pocketpro-api.onrender.com\";\n})();\nvar API = IS_LOCAL ? SERVER + \"/api\" : \"/api\";\nvar APP_VER_CODE = 94;\nvar GENRES = [\"All\", \"Romance\", \"Thriller\", \"Drama\", \"Horror\", \"Fantasy\", \"Comedy\", \"Motivational\"];\n\nvar ICON = {\n  chevR: '<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-1px\"><path d=\"M9 5l7 7-7 7\"/></svg>',\n  back: '<svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 19l-7-7 7-7\"/></svg>',\n  coin: '<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"display:inline-block;vertical-align:-2px\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7.5v9M9.5 10h5M9.5 14h5\"/></svg>',\n  lock: '<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"display:inline-block;vertical-align:-2px\"><rect x=\"4\" y=\"10\" width=\"16\" height=\"10\" rx=\"2\"/><path d=\"M8 10V7a4 4 0 0 1 8 0v3\"/></svg>',\n  play: '<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"currentColor\" style=\"display:inline-block;vertical-align:-2px\"><path d=\"M8 5l12 7-12 7z\"/></svg>',\n  free: '<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M20.6 13.4 12 22l-9-9V4h9l8.6 8.6a1.4 1.4 0 0 1 0 1.8z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\"1.5\"/></svg>',\n  heart: '<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z\"/></svg>',\n  heartOn: '<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z\"/></svg>',\n  ad: '<svg width=\"10\" height=\"10\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\"><path d=\"M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z\"/><path d=\"M16 8a5 5 0 0 1 0 8\"/></svg>',\n  edit: '<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z\"/></svg>',\n  check: '<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" style=\"display:inline-block;vertical-align:-2px\"><path d=\"M20 6 9 17l-5-5\"/></svg>',\n  list: '<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M4 6h16M4 12h16M4 18h10\"/></svg>',\n  clock: '<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg>',\n  unlock: '<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"4\" y=\"11\" width=\"16\" height=\"9\" rx=\"2\"/><path d=\"M8 11V8a4 4 0 0 1 7-2.6\"/></svg>',\n  bell: '<svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"display:inline-block;vertical-align:-3px\"><path d=\"M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8\"/><path d=\"M13.7 21a2 2 0 0 1-3.4 0\"/></svg>',\n  expand: '<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"display:inline-block;vertical-align:-3px\"><path d=\"M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7\"/></svg>',\n  download: '<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"display:inline-block;vertical-align:-3px\"><path d=\"M12 3v12M7 11l5 5 5-5M4 21h16\"/></svg>',\n  pause: '<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><rect x=\"6\" y=\"5\" width=\"4\" height=\"14\" rx=\"1\"/><rect x=\"14\" y=\"5\" width=\"4\" height=\"14\" rx=\"1\"/></svg>',\n  x: '<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg>',\n  home: '<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linejoin=\"round\"><path d=\"M3 10.5l9-7 9 7V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z\"/></svg>',\n  list: '<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\"><path d=\"M4 15v-3a8 8 0 0 1 16 0v3\"/><rect x=\"2.5\" y=\"14\" width=\"4\" height=\"6\" rx=\"1.6\"/><rect x=\"17.5\" y=\"14\" width=\"4\" height=\"6\" rx=\"1.6\"/></svg>',\n  mic: '<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\"><rect x=\"9\" y=\"2.5\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3.5\"/></svg>',\n  trash: '<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13\"/></svg>',\n  headphones: '<svg width=\"44\" height=\"44\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\"><path d=\"M4 15v-3a8 8 0 0 1 16 0v3\"/><rect x=\"2.5\" y=\"13.5\" width=\"4.5\" height=\"7\" rx=\"2\"/><rect x=\"17\" y=\"13.5\" width=\"4.5\" height=\"7\" rx=\"2\"/></svg>',\n  cloud: '<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" style=\"display:inline-block;vertical-align:-2px\"><path d=\"M6 18h11a4 4 0 0 0 .5-8 6 6 0 0 0-11.6 1.5A3.5 3.5 0 0 0 6 18z\"/></svg>'\n};\n\n/* ---------- tiny helpers ---------- */\nfunction $(s) { return document.querySelector(s); }\nfunction esc(s) {\n  return String(s == null ? \"\" : s).replace(/[&<>\"']/g, function (c) {\n    return ({ \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" })[c];\n  });\n}\nfunction money(n) { return \"₹\" + Number(n).toLocaleString(\"en-IN\"); }\nfunction tstr(s) {\n  s = Math.max(0, Math.floor(s || 0));\n  var m = Math.floor(s / 60), r = s % 60;\n  return m + \":\" + (r < 10 ? \"0\" : \"\") + r;\n}\nfunction fmtPlays(n) {\n  n = Math.max(0, Math.floor(n || 0));\n  if (n < 1000) return String(n);\n  if (n < 100000) return (n / 1000).toFixed(n < 10000 ? 1 : 0).replace(/\\.0$/, \"\") + \"k\";\n  return (n / 100000).toFixed(1).replace(/\\.0$/, \"\") + \"L\";\n}\nfunction seriesPlays(s) {\n  return (s.episodes || []).reduce(function (a, e) { return a + (e.plays || 0); }, 0);\n}\nfunction toast(msg) {\n  var d = document.createElement(\"div\");\n  d.className = \"toast\"; d.textContent = msg;\n  document.body.appendChild(d);\n  setTimeout(function () { d.remove(); }, 2600);\n}\nfunction coverHTML(s, cls) {\n  var letter = String(s.title || \"?\").trim().charAt(0).toUpperCase();\n  var imgSrc = s.coverUrl || s.bannerUrl || \"\";\n  var inner = '<span class=\"cov-l\">' + esc(letter) + '</span>';\n  if (imgSrc) {\n    inner += '<img src=\"' + esc(imgSrc) + '\" alt=\"\" loading=\"eager\" decoding=\"async\" ' +\n      'onload=\"this.classList.add(\\'in\\')\" ' +\n      'onerror=\"this.style.display=\\'none\\'\" ' +\n      'style=\"position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block\">';\n  }\n  return '<div class=\"cover ' + (cls || \"\") + '\" style=\"background:linear-gradient(135deg,' + s.c1 + ',' + s.c2 + ')\">' + inner + '</div>';\n}\n\n/* ---------- state ---------- */\nvar token = localStorage.getItem(\"pp_token\") || \"\";\nvar S = { user: null, series: [], packs: [], promoPlans: [], storage: \"\", freePerDay: 3, stats: null, pay: { enabled: false, keyId: \"\" }, streak: null, offline: false, ads: { coins: 10, left: 0, cooldownLeft: 0, dailyLimit: 5, seconds: 15 } };\nvar view = { screen: \"home\", sid: null, nav: \"home\", genre: \"All\", q: \"\", studioSid: null };\nvar pl = { sid: null, eid: null, playing: false, url: null, demo: false };\n\n/* ---------- sleep timer + autoplay ---------- */\nvar sleep = { min: 0, timer: null };\n\nfunction autoplayOn() { return localStorage.getItem(\"pp_autoplay\") !== \"0\"; }\nfunction setAutoplay(on) { localStorage.setItem(\"pp_autoplay\", on ? \"1\" : \"0\"); }\nfunction nativeBridge() {\n  return (window.PocketProNative && window.PocketProNative.platform) ? window.PocketProNative : null;\n}\nfunction setSleep(min) {\n  min = Math.max(0, parseInt(min, 10) || 0);\n  if (sleep.timer) { clearTimeout(sleep.timer); sleep.timer = null; }\n  sleep.min = min;\n  var nb = nativeBridge();\n  if (nb && nb.setSleepTimer) { try { nb.setSleepTimer(min); } catch (e) {} }\n  if (min > 0 && !nb) {\n    sleep.timer = setTimeout(function () {\n      if (au) au.pause();\n      window.ppOnSleepFired();\n    }, min * 60000);\n  }\n  toast(min > 0 ? (\"Sleep timer: \" + min + \" min\") : \"Sleep timer off\");\n  render();\n}\nwindow.ppOnSleepFired = function () {\n  if (sleep.timer) { clearTimeout(sleep.timer); sleep.timer = null; }\n  sleep.min = 0;\n  toast(\"Sleep timer: audio band\");\n  render();\n};\n\nasync function api(path, opts) {\n  opts = Object.assign({}, opts || {});\n  var headers = Object.assign({ \"Content-Type\": \"application/json\" }, opts.headers || {});\n  if (token) headers.Authorization = \"Bearer \" + token;\n  opts.headers = headers;\n  var r, text = null;\n  if (nativeHas(\"http\")) {\n    var res = null;\n    try {\n      res = JSON.parse(window.PocketProNative.http(opts.method || \"GET\", API + path, JSON.stringify(headers), opts.body || \"\"));\n    } catch (be) {\n      throw new Error(\"Server se connect nahi hua \\u2014 internet check karein\");\n    }\n    if (!res || !res.status) {\n      var be2 = \"\";\n      try { be2 = (JSON.parse(res.body || \"{}\").error) || \"\"; } catch (e6) {}\n      throw new Error(\"Server jawab nahi de raha\" + (be2 ? \" (\" + be2 + \")\" : \"\") + \" \\u2014 30-60 second baad try karein\");\n    }\n    r = { status: res.status, ok: res.status >= 200 && res.status < 300 };\n    text = res.body || \"\";\n    var data0 = null;\n    try { data0 = JSON.parse(text); } catch (e4) {}\n    if (r.status === 401 && token) {\n      token = \"\"; localStorage.removeItem(\"pp_token\"); S.user = null;\n      toast(\"Session khatam ho gaya \\u2014 dobara login karein\");\n      render();\n      throw new Error(\"Session khatam \\u2014 dobara login karein\");\n    }\n    if (!r.ok) throw new Error((data0 && data0.error) || (\"Error \" + r.status));\n    return data0 || {};\n  }\n  var ctrl = null, tmr = null;\n  if (typeof AbortController !== \"undefined\") {\n    ctrl = new AbortController();\n    opts.signal = ctrl.signal;\n    tmr = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 20000);\n  }\n  try {\n    r = await fetch(API + path, opts);\n  } catch (netErr) {\n    if (netErr && netErr.name === \"AbortError\") throw new Error(\"Server jawab nahi de raha (20s) \\u2014 dobara try karein\");\n    throw new Error(\"Server se connect nahi hua \\u2014 internet check karein\");\n  } finally {\n    if (tmr) clearTimeout(tmr);\n  }\n  var data = null;\n  try { data = await r.json(); } catch (e) {}\n  if (r.status === 401 && token) {\n    token = \"\";\n    localStorage.removeItem(\"pp_token\");\n    S.user = null;\n    toast(\"Session khatam ho gaya \\u2014 dobara login karein\");\n    render();\n    throw new Error(\"Session khatam \\u2014 dobara login karein\");\n  }\n  if (!r.ok) throw new Error((data && data.error) || (\"Error \" + r.status));\n  return data || {};\n}\n\nvar notifES = null;\n\nfunction checkUpdate() {\n  fetch(API + \"/app/latest\").then(function (r) { return r.json(); }).then(function (d) {\n    if (!d || !d.versionCode) return;\n    if (Number(d.versionCode) <= APP_VER_CODE) return;\n    if (localStorage.getItem(\"pp_skip_ver\") === String(d.versionCode)) return;\n    var el = document.createElement(\"div\");\n    el.className = \"updbar\";\n    el.innerHTML = '<div class=\"upd-txt\"><b>Naya version aa gaya</b><span>v' + esc(String(d.versionName || \"\")) +\n      ' \\u00b7 ' + esc(String(d.notes || \"\")) + '</span></div>' +\n      '<button class=\"upd-go\" data-act=\"upd-go\" data-url=\"' + esc(String(d.apkUrl || \"\")) + '\" data-ver=\"' + esc(String(d.versionCode)) + '\">Update</button>' +\n      '<button class=\"upd-x\" data-act=\"upd-skip\" data-ver=\"' + esc(String(d.versionCode)) + '\">' + ICON.x + '</button>';\n    document.body.appendChild(el);\n  }).catch(function () {});\n}\n\nfunction startPing() {\n  if (window.__pingTimer) return;\n  var beat = function () {\n    if (!token) return;\n    fetch(API + \"/ping\", { method: \"POST\", headers: { \"Content-Type\": \"application/json\", Authorization: \"Bearer \" + token }, body: \"{}\" }).catch(function () {});\n  };\n  beat();\n  window.__pingTimer = setInterval(beat, 60000);\n}\n\nfunction startNotifStream() {\n  if (!token || !window.EventSource) return;\n  try { if (notifES) notifES.close(); } catch (e) {}\n  try {\n    notifES = new EventSource(API + \"/notifications/stream?token=\" + encodeURIComponent(token));\n  } catch (e) { return; }\n  notifES.onmessage = function (ev) {\n    try {\n      var n = JSON.parse(ev.data || \"{}\");\n      if (!n || !n.id) return;\n      S.notifs = [n].concat((S.notifs || []).filter(function (x) { return x.id !== n.id; }));\n      S.unread = true;\n      if (nativeHas(\"playNotifySound\")) { try { window.PocketProNative.playNotifySound(); } catch (e) {} }\n      showNotifBanner(n);\n      if (view.notif) render();\n      else {\n        try {\n          var bell = document.querySelector('[data-act=\"notif-open\"]');\n          if (bell && !bell.querySelector(\".ndot\")) {\n            var d = document.createElement(\"span\"); d.className = \"ndot\"; bell.appendChild(d);\n          }\n        } catch (e2) {}\n      }\n    } catch (e3) {}\n  };\n  notifES.onerror = function () {};\n}\n\nfunction stopNotifStream() {\n  try { if (notifES) notifES.close(); } catch (e) {}\n  notifES = null;\n}\n\nasync function loadNotifications() {\n  try {\n    var d = await api(\"/notifications\");\n    var list = (d && d.notifications) || [];\n    if (!list.length) return;\n    S.notifs = list;\n    var seen = localStorage.getItem(\"pp_notif_seen\") || \"\";\n    S.unread = (list[0].id !== seen);\n    if (list[0].id === seen) return;\n    showNotifBanner(list[0]);\n  } catch (e) {}\n}\n\nfunction showNotifBanner(n) {\n  var old = document.getElementById(\"notif\");\n  if (old) old.remove();\n  var el = document.createElement(\"div\");\n  el.className = \"notif\";\n  el.id = \"notif\";\n  el.innerHTML =\n    '<div style=\"flex:1;min-width:0\">' +\n      (n.img ? '<img src=\"' + esc(n.img) + '\" style=\"width:100%;max-height:120px;object-fit:cover;border-radius:10px;margin-bottom:8px\" alt=\"\">' : '') +\n      '<b style=\"font-size:13.5px\">' + esc(n.title) + '</b>' +\n      '<div class=\"small mut\" style=\"margin-top:2px\">' + esc(n.body || \"\") + '</div>' +\n    '</div>' +\n    '<button class=\"x\" id=\"notifx\">' + ICON.x + '</button>';\n  document.body.appendChild(el);\n  document.getElementById(\"notifx\").onclick = function () {\n    try { localStorage.setItem(\"pp_notif_seen\", n.id); } catch (e) {}\n    el.remove();\n  };\n  return;\n}\n\nfunction showNotifBannerOld(n) {\n  var old = document.getElementById(\"notif\");\n  if (old) old.remove();\n  var el = document.createElement(\"div\");\n  el.id = \"notif\";\n  el.className = \"notif\";\n  el.innerHTML = '<div style=\"flex:1;min-width:0\"><b style=\"font-size:13.5px\">' + esc(n.title) + '</b>' +\n    '<div class=\"small mut\" style=\"margin-top:2px\">' + esc(n.body || \"\") + '</div></div>' +\n    '<button class=\"x\" style=\"flex:none\">' + ICON.x + '</button>';\n  el.querySelector(\"button\").addEventListener(\"click\", function () {\n    el.remove();\n    localStorage.setItem(\"pp_notif_seen\", n.id);\n  });\n  document.body.appendChild(el);\n}\n\nasync function refresh() {\n  var d = null;\n  try {\n    d = await api(\"/bootstrap\");\n    try { localStorage.setItem(\"pp_boot\", JSON.stringify(d)); } catch (e0) {}\n    S.offline = false;\n  } catch (e) {\n    var c = null;\n    try { c = JSON.parse(localStorage.getItem(\"pp_boot\") || \"null\"); } catch (e2) {}\n    if (!c) throw e;\n    d = c;\n    S.offline = true;\n  }\n  S.user = d.user;\n  S.series = d.series || [];\n  S.cats = d.cats || S.cats || [];\n  {\n    S.series.forEach(function (sr) {\n      if (sr.coverUrl && sr.coverUrl.charAt(0) === \"/\") sr.coverUrl = SERVER + sr.coverUrl;\n      if (sr.bannerUrl && sr.bannerUrl.charAt(0) === \"/\") sr.bannerUrl = SERVER + sr.bannerUrl;\n      (sr.episodes || []).forEach(function (ep) {\n        if (ep.audioUrl && ep.audioUrl.charAt(0) === \"/\") ep.audioUrl = SERVER + ep.audioUrl;\n      });\n    });\n  }\n  S.packs = d.packs || [];\n  S.pay = d.pay || { enabled: false, keyId: \"\" };\n  S.promoPlans = d.promoPlans || [];\n  if (d.ads) S.ads = d.ads;\n  if (d.streak) S.streak = d.streak;\n  loadNotifications();\n  if (token && !notifES) startNotifStream();\n  if (token) startPing();\n  S.storage = d.storage || \"\";\n  S.freePerDay = (typeof d.freePerDay === \"number\") ? d.freePerDay : 3;\n}\n\nfunction getSeries(id) {\n  for (var i = 0; i < S.series.length; i++) if (S.series[i].id === id) return S.series[i];\n  return null;\n}\nfunction findEp(s, id) {\n  for (var i = 0; i < s.episodes.length; i++) if (s.episodes[i].id === id) return s.episodes[i];\n  return null;\n}\nfunction seriesOfEp(id) {\n  for (var i = 0; i < S.series.length; i++) if (findEp(S.series[i], id)) return S.series[i];\n  return null;\n}\n\n/* ---------- demo audio (seeded episodes have no file) ---------- */\nfunction wavUrl(seconds, base) {\n  var sr = 8000, n = Math.floor(sr * seconds);\n  var buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);\n  function str(off, s) { for (var i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); }\n  str(0, \"RIFF\"); v.setUint32(4, 36 + n * 2, true); str(8, \"WAVEfmt \");\n  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);\n  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);\n  str(36, \"data\"); v.setUint32(40, n * 2, true);\n  var scale = [0, 3, 5, 7, 10, 7, 5, 3];\n  for (var i = 0; i < n; i++) {\n    var t = i / sr;\n    var step = Math.floor(t / 1.6) % scale.length;\n    var f = base * Math.pow(2, scale[step] / 12);\n    var env = 0.55 + 0.45 * Math.sin(2 * Math.PI * 0.25 * t);\n    var fade = Math.min(1, t / 0.6) * Math.min(1, (seconds - t) / 0.8);\n    var smp = Math.sin(2 * Math.PI * f * t) * 0.16 * env + Math.sin(2 * Math.PI * f * 2 * t) * 0.045 * env;\n    v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, smp * fade)) * 32767, true);\n  }\n  return URL.createObjectURL(new Blob([buf], { type: \"audio/wav\" }));\n}\nvar demoCache = {};\nfunction demoUrl(s) {\n  if (!demoCache[s.id]) {\n    var idx = S.series.findIndex(function (x) { return x.id === s.id; });\n    demoCache[s.id] = wavUrl(45, 196 + Math.max(0, idx) * 26);\n  }\n  return demoCache[s.id];\n}\n\n/* ---------- player ---------- */\nvar au = $(\"#au\");\nfunction playEp(sid, eid) {\n  var s = getSeries(sid), ep = s ? findEp(s, eid) : null;\n  if (!s || !ep) return;\n  if (!ep.unlocked) { openUnlock(sid, eid); return; }\n  var url = ep.demo ? demoUrl(s) : absUrl(ep.audioUrl || \"\");\n  if (!url) { toast(\"Is episode ki audio file nahi mili\"); return; }\n  pl.sid = sid; pl.eid = eid; pl.url = url; pl.demo = !!ep.demo;\n  pl.endHandled = false; pl.pausedByUser = false;\n  au.src = url;\n\n  var saved = readProg()[eid];\n  if (saved && saved.dur && saved.t > 5 && saved.t < saved.dur - 5) {\n    var seekTo = saved.t;\n    var onMeta = function () {\n      try { au.currentTime = seekTo; } catch (e) {}\n      au.removeEventListener(\"loadedmetadata\", onMeta);\n    };\n    au.addEventListener(\"loadedmetadata\", onMeta);\n    setTimeout(function () {\n      try { if (au.duration && Math.abs(au.currentTime - seekTo) > 5) au.currentTime = seekTo; } catch (e) {}\n    }, 800);\n    toast(\"Wahin se shuru \\u2014 \" + tstr(seekTo));\n  }\n\n  var p = au.play();\n  if (p && p.catch) p.catch(function () { toast(\"Play nahi hua — dobara tap karein\"); });\n  ep.plays = (ep.plays || 0) + 1;\n  fetch(API + \"/play/\" + ep.id, { method: \"POST\" }).catch(function () {});\n  try {\n    Array.prototype.forEach.call(document.querySelectorAll(\".ep2.playing, .row.playing\"), function (r) {\n      r.classList.remove(\"playing\");\n    });\n    var row = document.querySelector('.ep2[data-id=\"' + eid + '\"]') ||\n              document.querySelector('.row[data-id=\"' + eid + '\"]');\n    if (row) row.classList.add(\"playing\");\n  } catch (e) {}\n  paintPlayer();\n}\nvar listenAcc = 0, listenTimer = null;\n\nfunction sendListen(sec) {\n  if (!pl.eid || !token || !sec) return;\n  fetch(API + \"/episodes/\" + pl.eid + \"/listen\", {\n    method: \"POST\",\n    headers: { \"Content-Type\": \"application/json\", Authorization: \"Bearer \" + token },\n    body: JSON.stringify({ sec: Math.round(sec) })\n  }).catch(function () {});\n}\n\nfunction startListenTimer() {\n  if (listenTimer) return;\n  listenTimer = setInterval(function () {\n    if (pl.playing && pl.eid) { sendListen(30); }\n  }, 30000);\n}\n\nau.addEventListener(\"play\", function () { pl.playing = true; startListenTimer(); paintPlayer(); });\nau.addEventListener(\"pause\", function () {\n  pl.playing = false;\n  if (listenAcc >= 5) { sendListen(listenAcc); listenAcc = 0; }\n  saveProgress(true);\n  paintPlayer();\n});\nfunction fileToBase64(file) {\n  return new Promise(function (resolve, reject) {\n    var fr = new FileReader();\n    fr.onload = function () { resolve(String(fr.result).split(\",\")[1] || \"\"); };\n    fr.onerror = reject;\n    fr.readAsDataURL(file);\n  });\n}\n\nfunction canNativeUpload(file) {\n  return !!file && typeof file.size === \"number\" && (nativeHas(\"uploadBegin\") || nativeHas(\"uploadBase64\"));\n}\n\nfunction showUploadProgress(pct, label) {\n  var el = document.getElementById(\"upb\");\n  if (!el) {\n    el = document.createElement(\"div\");\n    el.id = \"upb\";\n    el.className = \"upb\";\n    el.innerHTML = '<div class=\"upb-in\"><div class=\"upb-t\" id=\"upb-t\">Upload ho raha hai…</div>' +\n      '<div class=\"upb-bar\"><i id=\"upb-i\" style=\"width:2%\"></i></div></div>';\n    document.body.appendChild(el);\n  }\n  var t = document.getElementById(\"upb-t\");\n  var bar = document.getElementById(\"upb-i\");\n  if (t) t.textContent = label || (\"Upload ho raha hai… \" + Math.round(pct) + \"%\");\n  if (bar) bar.style.width = Math.max(2, Math.min(100, pct || 0)) + \"%\";\n}\n\nfunction hideUploadProgress() {\n  var el = document.getElementById(\"upb\");\n  if (el) el.remove();\n}\n\nfunction xhrUpload(url, headers, file, onPct) {\n  return new Promise(function (resolve, reject) {\n    try {\n      var x = new XMLHttpRequest();\n      x.open(\"PUT\", absUrl(url), true);\n      Object.keys(headers || {}).forEach(function (k) { if (k !== \"signal\") x.setRequestHeader(k, headers[k]); });\n      x.upload.onprogress = function (e) { if (e.lengthComputable && onPct) onPct((e.loaded / e.total) * 100); };\n      x.onload = function () { resolve({ status: x.status, ok: x.status >= 200 && x.status < 300, text: x.responseText || \"\" }); };\n      x.onerror = function () { reject(new Error(\"Network error\")); };\n      x.send(file);\n    } catch (e) { reject(e); }\n  });\n}\n\nasync function uploadBanner(sid, file) {\n  if (!file) return;\n  var mime = file.type || \"\";\n  if ([\"image/jpeg\", \"image/jpg\", \"image/png\"].indexOf(mime) < 0) { toast(\"Sirf JPG ya PNG image chalegi\"); return; }\n  if (file.size > 8 * 1024 * 1024) { toast(\"Image 8MB se chhoti rakhein\"); return; }\n  var dim = await new Promise(function (resolve) {\n    try {\n      var u = URL.createObjectURL(file), im = new Image();\n      im.onload = function () { URL.revokeObjectURL(u); resolve({ w: im.naturalWidth, h: im.naturalHeight }); };\n      im.onerror = function () { URL.revokeObjectURL(u); resolve(null); };\n      im.src = u;\n    } catch (e) { resolve(null); }\n  });\n  if (dim && Math.abs((dim.w / dim.h) - 2.4) > 0.08) {\n    toast(\"Banner ka ratio 2.4:1 (jaise 1200×500) hona chahiye — aapki \" + dim.w + \"×\" + dim.h +\n      \" (\" + (dim.w / dim.h).toFixed(2) + \":1) hai. Crop karke dobara chunein\");\n    return;\n  }\n  showUploadProgress(3, \"Banner upload ho raha hai…\");\n  try {\n    var res = await xhrUpload(\"/api/series/\" + sid + \"/banner\", {\n      \"Content-Type\": mime,\n      Authorization: \"Bearer \" + token\n    }, file, function (pct) { showUploadProgress(pct, \"Banner upload ho raha hai… \" + Math.round(pct) + \"%\"); });\n    if (!res.ok) throw new Error(\"Banner fail (\" + res.status + \") \" + String(res.text || \"\").slice(0, 90));\n    showUploadProgress(95, \"Save ho raha hai…\");\n    await refresh();\n    try {\n      var det = await api(\"/studio/series/\" + sid);\n      if (det && det.series) S.sdetail = det.series;\n    } catch (e2) {}\n    hideUploadProgress();\n    render();\n    toast(\"Banner lag gaya\");\n  } catch (e) {\n    hideUploadProgress();\n    toast(e.message || \"Banner upload fail\");\n  }\n}\n\nasync function nativeUploadChunked(url, headers, file) {\n  var id = \"u\" + Date.now() + Math.floor(Math.random() * 1000);\n  try { window.PocketProNative.uploadBegin(id); } catch (e) { throw new Error(\"Upload shuru nahi hua\"); }\n  var CHUNK = 2 * 1024 * 1024;\n  for (var off = 0; off < file.size; off += CHUNK) {\n    var blob = file.slice(off, Math.min(off + CHUNK, file.size));\n    var b64 = await fileToBase64(blob);\n    var r = String(window.PocketProNative.uploadChunk(id, b64));\n    if (r.indexOf(\"ok\") !== 0) throw new Error(\"Upload fail: \" + r);\n    showUploadProgress(((off + CHUNK) / file.size) * 100);\n  }\n  var res = JSON.parse(window.PocketProNative.uploadFinish(id, absUrl(url), JSON.stringify(headers)));\n  return { status: res.status, ok: res.status >= 200 && res.status < 300, text: res.body || \"\" };\n}\n\nasync function nativeUpload(url, headers, file) {\n  showUploadProgress(35, \"File taiyar ho rahi hai…\");\n  var b64 = await fileToBase64(file);\n  showUploadProgress(70, \"Upload ho raha hai…\");\n  var res = JSON.parse(window.PocketProNative.uploadBase64(absUrl(url), JSON.stringify(headers), b64));\n  return { status: res.status, ok: res.status >= 200 && res.status < 300, text: res.body || \"\" };\n}\n\nfunction absUrl(u) {\n  if (/^https?:\\/\\//i.test(u)) return u;\n  var path = (u.charAt(0) === \"/\" ? u : \"/\" + u);\n  if (IS_LOCAL) return SERVER + path;\n  var base = (location.origin && location.origin !== \"null\") ? location.origin : SERVER;\n  return base + path;\n}\n\nfunction nativeHas(fn) {\n  try { return !!(window.PocketProNative && window.PocketProNative[fn]); } catch (e) { return false; }\n}\n\nfunction nativeOpenPlayer(sid, eid) {\n  var s = getSeries(sid);\n  var ep = s && s.episodes.filter(function (x) { return x.id === eid; })[0];\n  if (!s || !ep) { toast(\"Episode nahi mila\"); return; }\n  try {\n    window.PocketProNative.openPlayer(JSON.stringify({\n      url: absUrl(\"/media/\" + ep.id),\n      title: ep.title,\n      series: s.title\n    }));\n  } catch (e) { toast(\"Native player nahi khula\"); }\n}\n\nfunction nativeDownload(sid, eid) {\n  var s = getSeries(sid);\n  var ep = s && s.episodes.filter(function (x) { return x.id === eid; })[0];\n  if (!s || !ep) return;\n  try {\n    window.PocketProNative.downloadEpisode(ep.id, absUrl(\"/media/\" + ep.id), s.title + \" \\u2014 \" + ep.title);\n    toast(\"Download shuru ho gaya\");\n  } catch (e) { toast(\"Download fail\"); }\n}\n\nfunction nativeDownloads() {\n  try {\n    if (!nativeHas(\"listDownloads\")) return [];\n    return JSON.parse(window.PocketProNative.listDownloads() || \"[]\");\n  } catch (e) { return []; }\n}\n\nfunction nativePlaying(v) {\n  try {\n    if (window.PocketProNative && window.PocketProNative.setPlaying) {\n      window.PocketProNative.setPlaying(v ? \"1\" : \"0\");\n    }\n  } catch (e) {}\n}\nau.addEventListener(\"play\", function () { nativePlaying(true); });\nau.addEventListener(\"pause\", function () { nativePlaying(false); });\nfunction handleEnded() {\n  if (pl.endHandled) return;\n  pl.endHandled = true;\n  pl.playing = false;\n  paintPlayer();\n  autoNext();\n}\n\n/* native tick (screen off me bhi chalta hai) */\nwindow.__ppTick = function () {\n  try {\n    if (!pl.eid) return;\n    if (au && au.ended) handleEnded();\n    else if (au && au.paused && !pl.pausedByUser && pl.sid) {\n      // screen off me play karna re-attempt\n      if (pl.playing) { au.play().catch(function () {}); }\n    }\n  } catch (e) {}\n};\n\nau.addEventListener(\"ended\", handleEnded);\nau.addEventListener(\"timeupdate\", function () { paintProgress(); saveProgress(false); });\n\nfunction hardStopPlayer() {\n  pl.sid = null; pl.eid = null; pl.playing = false; pl.demo = false;\n  try { au.pause(); } catch (e) {}\n  try { au.removeAttribute(\"src\"); } catch (e) {}\n  var bar = document.getElementById(\"pbar\");\n  if (bar) { bar.className = \"\"; bar.innerHTML = \"\"; }\n  if (window.PocketProNative && window.PocketProNative.setPlaying) {\n    try { window.PocketProNative.setPlaying(\"0\"); } catch (e) {}\n  }\n  if (nativeHas(\"stopPlayback\")) { try { window.PocketProNative.stopPlayback(); } catch (e) {} }\n  setTimeout(function () {\n    var b2 = document.getElementById(\"pbar\");\n    if (b2 && !pl.sid) { b2.className = \"\"; b2.innerHTML = \"\"; }\n  }, 250);\n  paintPlayer();\n}\n\nfunction paintPlayer() {\n  var bar = $(\"#pbar\");\n  if (!pl.sid || !pl.eid) { bar.className = \"\"; bar.innerHTML = \"\"; return; }\n  var s = getSeries(pl.sid), ep = s ? findEp(s, pl.eid) : null;\n  if (!ep) { bar.className = \"\"; return; }\n  bar.className = \"on\";\n  bar.innerHTML =\n    '<div class=\"pb\"><div class=\"pb-top\">' +\n      '<div class=\"pb-cov\" style=\"background:linear-gradient(135deg,' + s.c1 + ',' + s.c2 + ')\">' +\n        '<span class=\"cov-l\" style=\"font-size:16px\">' + esc(String(s.title || \"?\").charAt(0).toUpperCase()) + '</span></div>' +\n      '<div style=\"flex:1;min-width:0\">' +\n        '<div class=\"pb-t\">' + esc(ep.title) + '</div>' +\n        '<div class=\"pb-s\">' + esc(s.title) + '</div>' +\n      '</div>' +\n      '<button class=\"pb-x\" data-act=\"stop\">' + ICON.x + '</button>' +\n    '</div>' +\n    '<div class=\"track\"><i id=\"pb-fill\"></i></div>' +\n    '<div class=\"pb-times\"><span id=\"pb-cur\">0:00</span><span id=\"pb-dur\">0:00</span></div>' +\n    '<div class=\"pb-ctrl\">' +\n      '<button class=\"pb-skip\" data-act=\"rew\">-10</button>' +\n      (nativeHas(\"openPlayer\") && !pl.demo ? '<button class=\"pb-btn\" data-act=\"native-player\" title=\"Full player\">' + ICON.expand + '</button>' : '') +\n      '<button class=\"pb-btn\" data-act=\"toggle\">' + (pl.playing ? ICON.pause : ICON.play) + '</button>' +\n      '<button class=\"pb-skip\" data-act=\"fwd\">+10</button>' +\n      (sleep.min > 0 ? '<span class=\"pb-sleep\">sleep ' + sleep.min + 'm</span>' : '') +\n    '</div></div>';\n  paintProgress();\n}\nfunction paintProgress() {\n  var fill = $(\"#pb-fill\");\n  if (!fill) return;\n  var d = au.duration || 0, c = au.currentTime || 0;\n  fill.style.width = d ? Math.min(100, (c / d) * 100) + \"%\" : \"0%\";\n  var cur = $(\"#pb-cur\"), dur = $(\"#pb-dur\");\n  if (cur) cur.textContent = tstr(c);\n  if (dur) dur.textContent = d ? tstr(d) : \"0:00\";\n}\n\nfunction autoNext() {\n  if (!pl.sid || !pl.eid || !autoplayOn()) return;\n  var s = getSeries(pl.sid);\n  if (!s) return;\n  var i = -1;\n  for (var k = 0; k < s.episodes.length; k++) if (s.episodes[k].id === pl.eid) { i = k; break; }\n  var nx = s.episodes[i + 1];\n  if (!nx) { toast(\"Series ke saare episodes sun liye\"); return; }\n  if (!nx.unlocked) { toast(\"Agla episode locked hai\"); openUnlock(s.id, nx.id); return; }\n  toast(\"Agla episode: \" + nx.title);\n  playEp(s.id, nx.id);\n}\n\nasync function loadStats() {\n  try { S.stats = await api(\"/creator/stats\"); } catch (e) { S.stats = null; }\n}\nfunction statCard(label, value) {\n  return '<div style=\"flex:1;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px\">' +\n    '<div class=\"small mut\">' + label + '</div>' +\n    '<div style=\"font-size:20px;font-weight:800;margin-top:4px\">' + value + '</div></div>';\n}\n\n/* ---------- views ---------- */\nfunction header() {\n  var initial = (S.user && S.user.name ? S.user.name : \"A\").trim().charAt(0).toUpperCase();\n  return '<div class=\"hdr\">' +\n    '<div class=\"brand\"><img src=\"' + LOGO_SRC + '\" class=\"brand-logo\" alt=\"\">Pocket<span>Pro</span></div>' +\n    (S.offline ? '<span class=\"badge\" style=\"background:#3a1d1d;color:#f87171;margin-left:6px\">OFFLINE</span>' : '') +\n    '<div class=\"spacer\"></div>' +\n    '<button class=\"chip\" data-act=\"notif-open\" style=\"padding:0 10px;position:relative\">' + ICON.bell +\n      (S.unread ? '<span class=\"ndot\"></span>' : '') + '</button>' +\n    '<button class=\"chip\" data-act=\"wallet\">' + ICON.coin + ' <span>' + (S.user ? S.user.coins : 0) + '</span></button>' +\n    '<button class=\"avatar\" data-act=\"profile\">' + esc(initial) + '</button>' +\n  '</div>';\n}\nfunction navBar() {\n  var items = [\n    { k: \"home\", icon: ICON.home, label: \"Home\" },\n    { k: \"list\", icon: ICON.list, label: \"Meri List\" },\n    { k: \"studio\", icon: ICON.mic, label: \"Studio\" }\n  ];\n  return '<div id=\"nav\">' + items.map(function (it) {\n    return '<button class=\"nb ' + (view.nav === it.k ? \"on\" : \"\") + '\" data-act=\"nav\" data-nav=\"' + it.k + '\">' +\n      '<i>' + it.icon + '</i>' + it.label + '</button>';\n  }).join(\"\") + '</div>';\n}\nfunction seriesCard(s) {\n  var freeN = s.episodes.filter(function (e) { return e.free; }).length;\n  return '<div class=\"card\" data-act=\"open\" data-id=\"' + s.id + '\">' +\n    coverHTML(s).replace(\"</div>\", (s.promoted && (s.inSlider || s.inHome))\n      ? '<span class=\"tag ico ad\" title=\"Sponsored\">' + ICON.ad + '</span></div>'\n      : (freeN > 0\n        ? '<span class=\"tag ico fr\" title=\"' + freeN + ' free\">' + ICON.free + '<b>' + freeN + '</b></span></div>'\n        : '<span class=\"tag ico pd\" title=\"Paid\">' + ICON.coin + '</span></div>')) +\n    '<div class=\"c-title\">' + esc(s.title) + '</div>' +\n    '<div class=\"c-sub\">' + esc(s.genre) + ' ' + mi(ICON.list, s.episodes.length) + mi(ICON.play, fmtPlays(seriesPlays(s))) + '</div>' +\n  '</div>';\n}\n\nfunction viewLogin() {\n  var step = S.loginStep || \"phone\";\n  var head = '<img src=\"' + LOGO_SRC + '\" class=\"login-logo\" alt=\"\">' +\n    '<h1 style=\"font-size:26px;margin:0 0 6px\">Pocket<span style=\"color:var(--acc)\">Pro</span></h1>';\n  if (step === \"profile\") {\n    return '<div style=\"min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:24px\">' +\n      head +\n      '<p class=\"mut\" style=\"margin:0 0 20px\">Apna naam aur username set karein \\u2014 isi se aapki creator journey shuru hoti hai.</p>' +\n      '<form data-form=\"login\">' +\n        '<div class=\"f\"><label>Naam</label><input name=\"name\" placeholder=\"jaise: Rahul Sharma\" maxlength=\"40\" required value=\"' + esc((S.user && S.user.name) || \"\") + '\"></div>' +\n        '<div class=\"f\"><label>Username</label><input name=\"username\" placeholder=\"rahul_07\" maxlength=\"20\" required value=\"' + esc((S.user && S.user.username) || \"\") + '\"></div>' +\n        '<p class=\"small mut\" style=\"margin:-6px 0 12px\">3-20 letters/numbers/_, sabhi ke liye unique</p>' +\n        '<button class=\"btn\" type=\"submit\">Shuru karein</button>' +\n      '</form>' +\n      '<div class=\"foot\" style=\"margin-top:auto\">' + BUILD + ' \\u00b7 server: ' + esc(SERVER) + '</div>' +\n    '</div>';\n  }\n  if (step === \"attach\") {\n    return '<div style=\"min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:24px\">' +\n      head +\n      '<p class=\"mut\" style=\"margin:0 0 20px\">Google login ho gaya. Ab mobile number add karein (OTP se verify hoga).</p>' +\n      '<form data-form=\"login\">' +\n        '<div class=\"f\"><label>Mobile number</label><input name=\"phone\" inputmode=\"numeric\" maxlength=\"10\" placeholder=\"10 digit mobile\" required value=\"' + esc(S.loginPhone || \"\") + '\"></div>' +\n        '<button class=\"btn\" type=\"submit\">OTP bhejein</button>' +\n      '</form>' +\n      '<div class=\"foot\" style=\"margin-top:auto\">' + BUILD + ' \\u00b7 server: ' + esc(SERVER) + '</div>' +\n    '</div>';\n  }\n  if (step === \"attach-otp\") {\n    return '<div style=\"min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:24px\">' +\n      head +\n      '<p class=\"mut\" style=\"margin:0 0 20px\">OTP bheja gaya hai <b>+' + esc(S.loginPhone || \"\") + '</b> par</p>' +\n      '<form data-form=\"login\">' +\n        '<div class=\"f\"><label>6 digit OTP</label><input name=\"otp\" inputmode=\"numeric\" maxlength=\"6\" placeholder=\"123456\" required></div>' +\n        (S.devCode ? '<p class=\"small mut\" style=\"margin:-6px 0 12px\">Dev mode OTP: <b>' + esc(S.devCode) + '</b></p>' : '') +\n        '<button class=\"btn\" type=\"submit\">Verify karein</button>' +\n      '</form>' +\n      '<div class=\"foot\" style=\"margin-top:auto\">' + BUILD + ' \\u00b7 server: ' + esc(SERVER) + '</div>' +\n    '</div>';\n  }\n  if (step === \"name\") {\n    return '<div style=\"min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:24px\">' +\n      head +\n      '<p class=\"mut\" style=\"margin:0 0 20px\">OTP verify ho gaya \\u2014 <b>+' + esc(S.loginPhone || \"\") + '</b><br>Ab apna naam likhein.</p>' +\n      '<form data-form=\"login\">' +\n        '<div class=\"f\"><label>Apna naam</label><input name=\"name\" placeholder=\"jaise: Rahul\" maxlength=\"24\" required value=\"' + esc(S.loginName || \"\") + '\"></div>' +\n        '<button class=\"btn\" type=\"submit\">Account banayein</button>' +\n      '</form>' +\n      '<div class=\"foot\" style=\"margin-top:auto\">' + BUILD + ' \\u00b7 server: ' + esc(SERVER) + '</div>' +\n    '</div>';\n  }\n  if (step === \"otp\") {\n    return '<div style=\"min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:24px\">' +\n      head +\n      '<p class=\"mut\" style=\"margin:0 0 20px\">OTP bheja gaya hai <b>+' + esc(S.loginPhone || \"\") + '</b> par</p>' +\n      '<form data-form=\"login\">' +\n        '<div class=\"f\"><label>6 digit OTP</label><input name=\"otp\" inputmode=\"numeric\" maxlength=\"6\" placeholder=\"123456\" required></div>' +\n        (S.devCode ? '<p class=\"small mut\" style=\"margin:-6px 0 12px\">Dev mode OTP: <b>' + esc(S.devCode) + '</b></p>' : '') +\n        '<button class=\"btn\" type=\"submit\">Verify karein</button>' +\n      '</form>' +\n      '<p class=\"small mut\" style=\"text-align:center;margin-top:14px\">' +\n        '<a href=\"#\" data-act=\"otp-back\">Number badlein</a></p>' +\n      '<div class=\"foot\" style=\"margin-top:auto\">' + BUILD + ' \\u00b7 server: ' + esc(SERVER) + '</div>' +\n    '</div>';\n  }\n  return '<div style=\"min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:24px\">' +\n    head +\n    '<p class=\"mut\" style=\"margin:0 0 20px\">Mobile number daalein \\u2014 seedha login ho jayega.</p>' +\n    '<form data-form=\"login\">' +\n      '<div class=\"f\"><label>Mobile number</label><input name=\"id\" inputmode=\"numeric\" maxlength=\"10\" placeholder=\"10 digit mobile\" required value=\"' + esc(S.loginPhone || \"\") + '\"></div>' +\n      '<button class=\"btn\" type=\"submit\">Login</button>' +\n    '</form>' +\n    '<button class=\"btn ghost\" data-act=\"google-login\" style=\"margin-top:10px\">G \\u00b7 Google se continue karein</button>' +\n    '<div class=\"foot\" style=\"margin-top:auto\">' + BUILD + ' \\u00b7 server: ' + esc(SERVER) +\n      (nativeHas(\"openServerDialog\") ? ' \\u00b7 <a href=\"#\" data-act=\"server-dialog\">badlein</a>' : '') + '</div>' +\n  '</div>';\n}\n\nfunction mi(icon, text) { return '<span class=\"mi\">' + icon + esc(String(text)) + '</span>'; }\n\nfunction statusChip(st) {\n  var v = st || \"published\";\n  if (v === \"published\" || v === \"approved\") return '<span class=\"stchip live\"><i></i>LIVE</span>';\n  if (v === \"pending\") return '<span class=\"stchip pend\"><i></i>PEND</span>';\n  if (v === \"rejected\") return '<span class=\"stchip rej\">\\u2715REJ</span>';\n  return '<span class=\"stchip\"><i></i>' + esc(String(v).slice(0, 4).toUpperCase()) + '</span>';\n}\n\nfunction progKey() { return \"pp_prog\"; }\n\nfunction readProg() {\n  try { return JSON.parse(localStorage.getItem(progKey()) || \"{}\") || {}; } catch (e) { return {}; }\n}\n\nvar progLastSave = 0;\nfunction saveProgress(force) {\n  if (!pl.sid || !pl.eid) return;\n  var now = Date.now();\n  if (!force && now - progLastSave < 4000) return;\n  progLastSave = now;\n  var d = au.duration || 0, c = au.currentTime || 0;\n  if (!d || c < 3) return;\n  var p = readProg();\n  p[pl.eid] = { sid: pl.sid, eid: pl.eid, t: Math.floor(c), dur: Math.floor(d), at: now };\n  try { localStorage.setItem(progKey(), JSON.stringify(p)); } catch (e) {}\n}\n\nfunction clearProgress(eid) {\n  var p = readProg();\n  if (p[eid]) { delete p[eid]; try { localStorage.setItem(progKey(), JSON.stringify(p)); } catch (e) {} }\n}\n\nfunction dailyShuffle(arr) {\n  var seed = new Date().toISOString().slice(0, 10).replace(/-/g, \"\");\n  var n = 0;\n  for (var i = 0; i < seed.length; i++) n = (n * 31 + seed.charCodeAt(i)) % 1000000007;\n  function rnd() { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; }\n  var a = arr.slice();\n  for (var j = a.length - 1; j > 0; j--) {\n    var k = Math.floor(rnd() * (j + 1));\n    var t = a[j]; a[j] = a[k]; a[k] = t;\n  }\n  return a;\n}\n\nfunction epProgress(sid, eid) {\n  var p = readProg()[eid];\n  if (!p || !p.dur) return \"\";\n  var pct = Math.round((p.t / p.dur) * 100);\n  if (pct < 2) return \"\";\n  var done = pct >= 97;\n  return '<div class=\"epbar' + (done ? ' done' : '') + '\">' +\n    '<i style=\"width:' + Math.min(100, pct) + '%\"></i>' +\n  '</div>';\n}\n\nfunction listenedMark(sid, eid) {\n  var p = readProg()[eid];\n  if (!p || !p.dur) return \"\";\n  var pct = Math.round((p.t / p.dur) * 100);\n  if (pct >= 97) return '<span class=\"lmark done\" title=\"Sun liya\">' + ICON.check + ' Sun liya</span>';\n  if (pct >= 3) return '<span class=\"lmark part\" title=\"' + pct + '% suna\"><i style=\"width:' + pct + '%\"></i><b>' + pct + '%</b></span>';\n  return \"\";\n}\n\nfunction continueList() {\n  var p = readProg();\n  var out = [];\n  Object.keys(p).forEach(function (key) {\n    var r = p[key];\n    if (!r || !r.sid) return;\n    var sid = r.sid;\n    var sr = getSeries(sid);\n    if (!sr || !r) return;\n    var ep = findEp(sr, r.eid);\n    if (!ep || !ep.unlocked) { return; }\n    if (r.dur && r.t >= r.dur - 5) return;\n    out.push({ s: sr, ep: ep, t: r.t, dur: r.dur, at: r.at });\n  });\n  return out.sort(function (a, b) { return b.at - a.at; }).slice(0, 8);\n}\n\nfunction publicSeries() {\n  return S.series.filter(function (s) { return (s.status || \"approved\") === \"approved\"; });\n}\n\nfunction allBtn(kind, n) {\n  return '<button class=\"nall\" data-act=\"all-open\" data-kind=\"' + kind + '\">' +\n    '<span>' + n + '</span>' + ICON.chevR + '</button>';\n}\n\nfunction allSeries(kind) {\n  var all = publicSeries();\n  if (kind === \"popular\") {\n    var sc = function (x) { return (x.likes || 0) * 6 + seriesPlays(x) + (x.episodes || []).length * 3; };\n    return all.slice().sort(function (a, b) { return sc(b) - sc(a); });\n  }\n  if (kind === \"naya\") return all.slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });\n  if (kind === \"ranking\") return all.slice().sort(function (a, b) { return seriesPlays(b) - seriesPlays(a); });\n  if (kind === \"sponsored\") return all.filter(function (x) { return x.promoted && x.inHome; });\n  // aapke: current category/genre filter\n  return all.filter(function (s) {\n    var okC = !view.cat || view.cat === \"All\" || (s.cat || \"ent\") === view.cat;\n    var okG = view.genre === \"All\" || s.genre === view.genre;\n    var okQ = !view.q || s.title.toLowerCase().indexOf(view.q.toLowerCase()) > -1;\n    return okC && okG && okQ;\n  });\n}\n\nfunction viewAll() {\n  var kind = view.allKind || \"aapke\";\n  var titles = { popular: \"POPULAR\", naya: \"NAYA\", ranking: \"RANKING\", sponsored: \"SPONSORED\", aapke: (view.q ? \"SEARCH\" : \"AAPKE LIYE\") };\n  var list = allSeries(kind);\n  var html = header();\n  html += '<div class=\"allhead\"><button class=\"x allback\" data-act=\"all-back\">' + ICON.back + '</button>' +\n    '<b>' + (titles[kind] || \"SERIES\") + '</b><span class=\"alln\">' + list.length + '</span></div>';\n  html += list.length ? list.map(function (s, i) {\n    var img = s.bannerUrl || s.sliderBanner || s.coverUrl || \"\";\n    var art = img\n      ? '<img src=\"' + esc(img) + '\" alt=\"\" loading=\"eager\" decoding=\"async\" onload=\"this.classList.add(\\'in\\')\" onerror=\"this.style.display=\\'none\\'\">'\n      : '<span class=\"all-l\">' + esc(String(s.title || \"?\").trim().charAt(0).toUpperCase()) + '</span>';\n    return '<div class=\"allrow\" data-act=\"open\" data-id=\"' + s.id + '\">' +\n      '<div class=\"allban\" style=\"background:linear-gradient(135deg,' + s.c1 + ',' + s.c2 + ')\">' + art +\n        (kind === \"ranking\" ? '<span class=\"rank-badge\">' + (i + 1) + '</span>' : '') + '</div>' +\n      '<div class=\"allmeta\"><b>' + esc(s.title) + '</b>' +\n        '<span>' + esc(s.genre) + ' \\u00b7 ' + (s.episodes || []).length + ' episodes \\u00b7 ' +\n        fmtPlays(seriesPlays(s)) + ' plays</span></div>' +\n    '</div>';\n  }).join(\"\") : '<div class=\"empty\">Abhi koi series nahi.</div>';\n  html += '<div class=\"foot\">' + BUILD + '</div>';\n  return html;\n}\n\nfunction viewHome() {\n  var list = publicSeries().filter(function (s) {\n    var okC = !view.cat || view.cat === \"All\" || (s.cat || \"ent\") === view.cat;\n    var okG = view.genre === \"All\" || s.genre === view.genre;\n    if (!okC) return false;\n    var okQ = !view.q || s.title.toLowerCase().indexOf(view.q.toLowerCase()) > -1;\n    return okG && okQ;\n  });\n  if (!view.q && (!view.cat || view.cat === \"All\") && view.genre === \"All\") list = dailyShuffle(list);\n  var html = header();\n  var slides = publicSeries().filter(function (x) { return x.promoted && x.inSlider; });\n  if (slides.length < 7) {\n    publicSeries().slice().sort(function (a, b) { return seriesPlays(b) - seriesPlays(a); })\n      .forEach(function (x) {\n        if (x.promoted && !x.inSlider) return;\n        if (slides.length < 8 && slides.indexOf(x) < 0) slides.push(x);\n      });\n  }\n  slides = slides.slice(0, 10);\n  if (slides.length) {\n    html += '<div class=\"slider\"><div class=\"slides\" id=\"slides\">' +\n      slides.map(function (s) {\n        return '<div class=\"slide\" data-act=\"open\" data-id=\"' + s.id + '\" style=\"background:linear-gradient(135deg,' + s.c1 + ',' + s.c2 + ')\">' +\n          ((s.sliderBanner || s.bannerUrl || s.coverUrl) ? '<img src=\"' + esc(s.sliderBanner || s.bannerUrl || s.coverUrl) + '\" alt=\"\">' : '') +\n          '<div class=\"ov\"></div><div class=\"txt\">' +\n            '<div class=\"sp-tag\">' + ((s.promoted && s.inSlider) ? ICON.ad : ICON.star || ICON.ad) + '</div>' +\n            '<div style=\"font-size:16px;font-weight:800;line-height:1.2;margin-top:2px\">' + esc(s.title) + '</div>' +\n            '<div class=\"small\" style=\"color:#c9bfd2;margin-top:2px\">' + esc(s.genre) + ' ' + mi(ICON.list, s.episodes.length) + mi(ICON.play, fmtPlays(seriesPlays(s))) + '</div>' +\n          '</div></div>';\n      }).join(\"\") + '</div><div class=\"dots\">' +\n      slides.map(function (_, i) { return '<span class=\"dot' + (i === 0 ? \" on\" : \"\") + '\"></span>'; }).join(\"\") +\n      '</div></div>';\n  } else {\n    html += '<div class=\"wrap\" style=\"padding-bottom:0\"><div class=\"hero\">' +\n      '<h1>Kahani sunne ka<br>naya tareeka</h1>' +\n      '<p>' + S.freePerDay + ' episodes roz free. Baaki coins se unlock karein.</p>' +\n      '<button class=\"btn\" data-act=\"scroll-series\">Abhi suno</button></div></div>';\n  }\n  var cats = (S.cats || []);\n  html += '<div class=\"chips\">' +\n    '<button class=\"chip2 ' + ((!view.cat || view.cat === \"All\") ? \"on\" : \"\") + '\" data-act=\"cat\" data-c=\"All\">All</button>' +\n    cats.map(function (c) {\n      return '<button class=\"chip2 ' + (view.cat === c.id ? \"on\" : \"\") + '\" data-act=\"cat\" data-c=\"' + c.id + '\">' + esc(c.name) + '</button>';\n    }).join(\"\") + '</div>';\n\n  var cur = cats.filter(function (c) { return c.id === view.cat; })[0];\n  if (cur) {\n    html += '<div class=\"chips sub\">' +\n      cur.subs.map(function (g) {\n        return '<button class=\"chip3 ' + (view.genre === g ? \"on\" : \"\") + '\" data-act=\"genre\" data-g=\"' + g + '\">' + esc(g) + '</button>';\n      }).join(\"\") + '</div>';\n  }\n  if (S.streak) {\n    var sk = S.streak;\n    html += '<div class=\"wrap\" style=\"padding-top:14px\"><div class=\"streak-card\" style=\"align-items:center\">' +\n      '<div style=\"flex:1;min-width:0;display:flex;align-items:baseline;gap:8px;overflow:hidden\">' +\n        '<b style=\"font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis\">' +\n          (sk.claimedToday ? ('Aaj mila: ' + (sk.claimedCoins || 0) + ' coins') : ('Day ' + sk.day + ' \\u2014 mystery reward')) + '</b>' +\n        '<span class=\"small mut\" style=\"white-space:nowrap\">\\u00b7 streak ' + (sk.streak || 0) + ' din</span>' +\n      '</div>' +\n      '<button class=\"btn sm\" style=\"margin:0\" data-act=\"streak-open\">' +\n        (sk.claimedToday ? 'Dekho' : 'Claim') + '</button>' +\n    '</div></div>';\n  }\n  var sponsored = publicSeries().filter(function (x) { return x.promoted && x.inHome; });\n  if (sponsored.length && !view.q) {\n    html += '<div class=\"hsec\"><div class=\"hsec-h\"><span class=\"npill acc\">SPONSORED</span></div>' +\n      '<div class=\"hscroll\">' + sponsored.slice(0, 8).map(function (s) { return '<div class=\"hcard\">' + seriesCard(s) + '</div>'; }).join(\"\") + '</div></div>';\n  }\n\n  if (!view.q) {\n    var cont = continueList();\n    if (cont.length) {\n      html += '<div class=\"hsec\"><div class=\"hsec-h\"><span class=\"npill\">JAHAN CHHODA THA</span></div>';\n      html += '<div class=\"hscroll\">' + cont.map(function (c) {\n        var pct = c.dur ? Math.min(100, Math.round((c.t / c.dur) * 100)) : 0;\n        return '<div class=\"hcard cont\" data-act=\"resume\" data-sid=\"' + c.s.id + '\" data-id=\"' + c.ep.id + '\">' +\n          '<div class=\"cover\" style=\"background:linear-gradient(135deg,' + c.s.c1 + ',' + c.s.c2 + ')\">' +\n            (c.s.coverUrl ? '<img src=\"' + esc(c.s.coverUrl) + '\" alt=\"\">' : '<span class=\"cov-l\">' + esc(String(c.s.title || \"?\").charAt(0).toUpperCase()) + '</span>') +\n            '<span class=\"cont-play\">' + ICON.play + '</span>' +\n            '<span class=\"cont-bar\"><i style=\"width:' + pct + '%\"></i></span>' +\n          '</div>' +\n          '<div class=\"ct\">' + esc(c.ep.title) + '</div>' +\n          '<div class=\"cs\">' + esc(c.s.title) + ' \\u00b7 ' + tstr(c.t) + '</div>' +\n        '</div>';\n      }).join(\"\") + '</div></div>';\n    }\n  }\n  html += '<div class=\"hsec\"><div class=\"hsec-h\"><span class=\"npill acc\">' +\n    (view.q ? \"SEARCH\" : \"AAPKE LIYE\") + '</span>' + allBtn(\"aapke\", list.length) + '</div>';\n  html += list.length\n    ? '<div class=\"hgrid\">' + list.map(function (s) { return '<div class=\"hcard w\">' + seriesCard(s) + '</div>'; }).join(\"\") + '</div>'\n    : '<div class=\"empty\">Kuch nahi mila. Doosra genre ya naam try karein.</div>';\n  html += '</div>';\n  var popScore = function (x) { return (x.likes || 0) * 6 + seriesPlays(x) + (x.episodes || []).length * 3; };\n  var popular = publicSeries().slice().sort(function (a, b) { return popScore(b) - popScore(a); }).slice(0, 6);\n  if (popular.length > 1) {\n    html += '<div class=\"hsec\"><div class=\"hsec-h\"><span class=\"npill acc\">POPULAR</span>' +\n      allBtn(\"popular\", popular.length) + '</div>';\n    html += '<div class=\"hgrid\">' + popular.map(function (s) { return '<div class=\"hcard w\">' + seriesCard(s) + '</div>'; }).join(\"\") + '</div></div>';\n  }\n\n  var fresh = publicSeries().slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); }).slice(0, 6);\n  if (fresh.length > 1) {\n    html += '<div class=\"hsec\"><div class=\"hsec-h\"><span class=\"npill acc\">NAYA</span>' +\n      allBtn(\"naya\", fresh.length) + '</div>';\n    html += '<div class=\"hgrid\">' + fresh.map(function (s) { return '<div class=\"hcard w\">' + seriesCard(s) + '</div>'; }).join(\"\") + '</div></div>';\n  }\n\n  var trending = publicSeries().slice().sort(function (a, b) { return seriesPlays(b) - seriesPlays(a); }).slice(0, 6);\n  if (trending.length && seriesPlays(trending[0]) > 0) {\n    html += '<div class=\"hsec\"><div class=\"hsec-h\"><span class=\"npill acc\">RANKING</span>' +\n      allBtn(\"ranking\", trending.length) + '</div>';\n    html += '<div class=\"hgrid\">' + trending.map(function (s, i) {\n      return '<div class=\"hcard w\">' + seriesCard(s).replace('<div class=\"card\"', '<div class=\"card rank' + (i + 1) + '\"') +\n        '<span class=\"rank-badge\">' + (i + 1) + '</span></div>';\n    }).join(\"\") + '</div></div>';\n  }\n\n\n  html += '<div class=\"foot\">' + BUILD + ' · storage: ' + esc(S.storage) + '</div>';\n  return html;\n}\n\nfunction viewSeries() {\n  var s = getSeries(view.sid);\n  if (!s) return header() + '<div class=\"empty\">Series nahi mili.</div>';\n  var freeN = s.episodes.filter(function (e) { return e.free; }).length;\n  var tab = view.spTab || \"episodes\";\n  var nextLocked = null;\n  for (var k = 0; k < s.episodes.length; k++) {\n    if (!s.episodes[k].unlocked) { nextLocked = s.episodes[k]; break; }\n  }\n\n  var html = header();\n  if (s.bannerUrl) {\n    html += '<div class=\"sp-banner\"><img src=\"' + esc(s.bannerUrl) + '\" alt=\"\"></div>';\n  }\n  html += '<div class=\"sp-hero\"><div class=\"sp-top\">' + (s.bannerUrl ? \"\" : coverHTML(s, \"sp-cover\")) +\n    '<div style=\"flex:1;min-width:0\"><div class=\"sp-h\">' + esc(s.title) + '</div>' +\n      '<div class=\"small mut\">' + esc(s.genre) + ' \\u00b7 ' + s.episodes.length + ' episodes \\u00b7 ' + freeN + ' free</div>' +\n      '<button class=\"likebtn' + (s.liked ? \" on\" : \"\") + '\" data-act=\"like\" data-type=\"series\" data-id=\"' + s.id + '\">' +\n        (s.liked ? ICON.heartOn : ICON.heart) + '<span>' + (s.likes || 0) + '</span></button>' +\n      '<div class=\"small\" style=\"color:var(--acc);margin-top:3px;font-weight:700\">' + mi(ICON.play, fmtPlays(seriesPlays(s))) + '</div>' +\n      (s.promoted ? '<div class=\"small\" style=\"margin-top:4px\"><span class=\"badge demo\">SPONSORED</span></div>' : '') +\n      '<div class=\"small mut\" style=\"margin-top:2px\">by ' + esc(s.creator) + '</div>' +\n      '<button class=\"btn sm alt\" style=\"margin-top:10px\" data-act=\"play-first\" data-id=\"' + s.id + '\">\\u25b6 Shuru karein</button>' +\n    '</div></div></div>';\n\n  html += '<div class=\"sptabs\">' +\n    '<button class=\"sptab' + (tab === \"episodes\" ? \" on\" : \"\") + '\" data-act=\"sp-tab\" data-tab=\"episodes\">Episodes <span class=\"cnt\">' + s.episodes.length + '</span></button>' +\n    '<button class=\"sptab' + (tab === \"details\" ? \" on\" : \"\") + '\" data-act=\"sp-tab\" data-tab=\"details\">Details</button>' +\n  '</div>';\n\n  if (tab === \"details\") {\n    html += '<div class=\"wrap\"><p class=\"small\" style=\"color:#d9cfe2;line-height:1.6\">' + esc(s.desc) + '</p>' +\n      '<div class=\"kv\"><span>Creator</span><b>' + esc(s.creator) + '</b></div>' +\n      '<div class=\"kv\"><span>Genre</span><b>' + esc(s.genre) + '</b></div>' +\n      '<div class=\"kv\"><span>Episodes</span><b>' + s.episodes.length + '</b></div>' +\n      '<div class=\"kv\"><span>Free episodes</span><b>' + freeN + '</b></div>' +\n      '<div class=\"kv\"><span>Total plays</span><b>' + fmtPlays(seriesPlays(s)) + '</b></div>' +\n    '</div>';\n    html += '<div class=\"foot\">' + BUILD + '</div>';\n    return html;\n  }\n\n  if (nextLocked && S.ads && S.ads.unlockLeft > 0) {\n    html += '<div class=\"adbanner\" data-act=\"ad-ep\" data-sid=\"' + s.id + '\" data-id=\"' + nextLocked.id + '\">' +\n      '<div style=\"flex:1;min-width:0\"><b style=\"font-size:14px\">1 episode free unlock karo</b>' +\n      '<div class=\"small\" style=\"opacity:.85\">15 sec ad dekho \\u00b7 aaj ' + S.ads.unlockLeft + ' bacha</div></div>' +\n      '<svg width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.7\" style=\"flex:none\"><rect x=\"3\" y=\"9\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M3 13h18M12 9v12\"/><path d=\"M12 9C9 9 7 7.5 7 5.5S9 3 12 9zm0 0c3 0 5-1.5 5-3.5S15 3 12 9z\"/></svg></div>';\n  } else if (nextLocked) {\n    html += '<div class=\"adbanner dim\"><div style=\"flex:1;min-width:0\"><b style=\"font-size:14px\">Aaj ka ad-unlock use ho gaya</b>' +\n      '<div class=\"small\" style=\"opacity:.85\">Coins se unlock karo ya kal aana</div></div></div>';\n  }\n\n  if (!s.episodes.length) {\n    html += '<div class=\"soon-wrap\"><div class=\"soon-card\">' +\n      '<div class=\"soon-ring\">' + ICON.clock + '</div>' +\n      '<div class=\"soon-ttl\">Coming soon</div>' +\n      '<div class=\"soon-sub\">Episodes abhi upload ho rahe hain \\u2014 jaldi aa rahe hain</div>' +\n      '<div class=\"soon-dots\"><i></i><i></i><i></i></div>' +\n    '</div></div>';\n  }\n\n  html += s.episodes.map(function (ep, i) {\n    var open = ep.unlocked, isPl = pl.eid === ep.id;\n    var thumb = s.coverUrl\n      ? '<img src=\"' + esc(s.coverUrl) + '\" alt=\"\">'\n      : '<span class=\"th-l th-ep\"><b>EP</b><i>' + (i + 1) + '</i></span>';\n    var badge = ep.free\n      ? '<span class=\"freeico\" title=\"Free\">' + ICON.free + '</span>'\n      : (open ? '<span class=\"badge paid\">UNLOCKED</span>'\n              : '<span class=\"coinpill\">' + ICON.coin + ' ' + ep.price + '</span>');\n    var sub = (ep.status && ep.status !== \"published\") ? statusChip(ep.status) : '';\n    var dmap = downloadedMap();\n    if (!ep.demo) {\n      sub += dmap[ep.id]\n        ? '<span class=\"dlchip on\" data-act=\"dl-open\" title=\"Downloaded\">\\u2713</span>'\n        : (open ? '<span class=\"dlchip\" data-act=\"ep-download\" data-sid=\"' + s.id + '\" data-id=\"' + ep.id + '\" title=\"Download\">' + ICON.download + '</span>'\n                : '<span class=\"dlchip dim\" data-act=\"dl-open\" title=\"Downloads\">' + ICON.download + '</span>');\n    }\n    return '<div class=\"ep2' + (isPl ? \" playing\" : \"\") + '\" data-act=\"ep\" data-sid=\"' + s.id + '\" data-id=\"' + ep.id + '\">' +\n      '<div class=\"ep-thumb\" style=\"background:linear-gradient(135deg,' + s.c1 + ',' + s.c2 + ')\">' + thumb +\n        (open ? '' : '<span class=\"lock-ov\">' + ICON.lock + '</span>') +\n        (isPl ? '<span class=\"play-ov\">' + ICON.pause + '</span>' : '') +\n      '</div>' +\n      '<div style=\"flex:1;min-width:0\">' +\n        '<div class=\"ep-t\">' + esc(ep.title.replace(/^Ep\\s*\\d+\\s*[\\u2014\\-:]\\s*/, \"\")) + '</div>' +\n        '<div class=\"ep-sub\">' + sub + mi(ICON.clock, tstr(ep.dur)) + mi(ICON.play, fmtPlays(ep.plays)) + listenedMark(s.id, ep.id) + '</div>' + epProgress(s.id, ep.id) +\n      '</div>' +\n      '<div class=\"ep-side\">' +\n        '<button class=\"likebtn sm' + (ep.liked ? \" on\" : \"\") + '\" data-act=\"like\" data-type=\"episode\" data-id=\"' + ep.id + '\">' +\n          (ep.liked ? ICON.heartOn : ICON.heart) + '<span>' + (ep.likes || 0) + '</span></button>' +\n        badge + '<span style=\"color:var(--acc)\">' + (open ? ICON.play : ICON.lock) + '</span></div>' +\n    '</div>';\n  }).join(\"\");\n\n  html += '<div class=\"foot\">' + BUILD + '</div>';\n  return html;\n}\n\nfunction downloadedMap() {\n  var m = {};\n  nativeDownloads().forEach(function (d) { if (d && d.id) m[d.id] = true; });\n  return m;\n}\n\nfunction notifImgUrl(u) {\n  if (!u) return \"\";\n  if (u.charAt(0) === \"/\") return SERVER + u;\n  return u;\n}\n\nfunction viewNotifications() {\n  var cut7 = Date.now() - 7 * 24 * 3600 * 1000;\n  var list = (S.notifs || []).filter(function (n) { return (n.at || 0) >= cut7; });\n  var loc = localNotifs();\n  var total = list.length + loc.length;\n\n  function when(ts) {\n    try { return new Date(ts).toLocaleString(\"en-IN\", { day: \"numeric\", month: \"short\", hour: \"2-digit\", minute: \"2-digit\" }); } catch (e) { return \"\"; }\n  }\n\n  var html = '<div class=\"nscrim\" data-act=\"notif-close\"></div>' +\n    '<div class=\"ndrop\" id=\"ndrop\">' +\n      '<div class=\"nhead\">' +\n        '<div class=\"ntitle\">Notifications</div>' +\n        '<span class=\"ncount\">' + total + '</span>' +\n        '<button class=\"nclose\" data-act=\"notif-close\">' + ICON.x + '</button>' +\n      '</div>' +\n      '<div class=\"nlist\">';\n\n  if (!total) {\n    html += '<div class=\"nempty\"><div class=\"nempty-ic\">' + ICON.bell + '</div><div>Abhi koi notification nahi</div></div>';\n  }\n\n  if (loc.length) {\n    html += loc.map(function (n) {\n      return '<div class=\"ncard\">' +\n        '<div class=\"ntop\"><span class=\"npill\">' + ICON.download + ' DOWNLOAD</span>' +\n          '<span class=\"ntime\">' + esc(when(n.at)) + '</span></div>' +\n        '<div class=\"ntxt\">' + esc(n.title) + '</div>' +\n        '<div class=\"nbody\">' + esc(n.body || \"\") + '</div>' +\n        '<div class=\"nfoot\"><button class=\"ndel\" data-act=\"notif-del\" data-id=\"' + n.id + '\">Delete</button></div>' +\n      '</div>';\n    }).join(\"\");\n  }\n\n  if (list.length) {\n    html += list.map(function (n) {\n      var src = notifImgUrl(n.img);\n      return '<div class=\"ncard\">' +\n        '<div class=\"ntop\"><span class=\"npill acc\">' + ICON.bell + ' UPDATE</span>' +\n          '<span class=\"ntime\">' + esc(when(n.at)) + '</span></div>' +\n        (src ? '<img class=\"nimg\" src=\"' + esc(src) + '\" alt=\"\" onerror=\"this.style.display=\\'none\\'\">' : '') +\n        '<div class=\"ntxt\">' + esc(n.title) + '</div>' +\n        '<div class=\"nbody\">' + esc(n.body || \"\") + '</div>' +\n      '</div>';\n    }).join(\"\");\n  }\n\n  html += '</div></div>';\n  return html;\n}\n\nfunction viewDownloads() {\n  var dls = nativeDownloads();\n  var html = header();\n  html += '<div class=\"wrap\"><button class=\"gh\" data-act=\"dl-close\" style=\"margin:0 0 12px\">\\u2039 Wapas</button>';\n  html += '<div class=\"sec-t\" style=\"padding:0 0 10px\">Downloads (' + dls.length + ')</div>';\n  if (!dls.length) {\n    html += '<div class=\"empty\">Abhi koi episode download nahi kiya.<br>Series kholo aur \\u2937 Download dabao.</div>';\n  } else {\n    html += dls.map(function (dl) {\n      var ep = null, sr = null;\n      publicSeries().forEach(function (x) {\n        x.episodes.forEach(function (e) { if (e.id === dl.id) { ep = e; sr = x; } });\n      });\n      var mb = Math.round((dl.size || 0) / 1048576 * 10) / 10;\n      return '<div class=\"row\">' +\n        '<div class=\"mini\" style=\"display:grid;place-items:center;color:var(--acc)\">' + ICON.download + '</div>' +\n        '<div style=\"flex:1;min-width:0\"><div class=\"ep-t\">' + esc(ep ? ep.title : dl.id) + '</div>' +\n          '<div class=\"ep-sub\"><span class=\"stag\">' + esc(sr ? sr.title : \"Unknown series\") + '</span>' +\n          (mb ? '<span class=\"mut small\">' + mb + ' MB</span>' : '') +\n          '<span class=\"mut small\">offline ready</span></div></div>' +\n        '<span data-act=\"dl-play\" data-id=\"' + dl.id + '\" data-t=\"' + esc(ep ? ep.title : dl.id) + '\" data-s=\"' + esc(sr ? sr.title : \"\") + '\" style=\"color:var(--acc);padding:8px\">' + ICON.play + '</span>' +\n        '<span data-act=\"dl-del\" data-id=\"' + dl.id + '\" style=\"color:var(--mut);padding:8px\">\\u2715</span>' +\n      '</div>';\n    }).join(\"\");\n  }\n  html += '</div><div class=\"foot\">' + BUILD + '</div>';\n  return html;\n}\n\nfunction viewList() {\n  var html = header(), rows = [];\n  publicSeries().forEach(function (s) {\n    s.episodes.forEach(function (ep) {\n      if (ep.unlocked && (ep.status || \"published\") === \"published\") rows.push({ s: s, ep: ep });\n    });\n  });\n  var dls = nativeDownloads();\n  html += '<div class=\"wrap\" style=\"padding-top:8px;padding-bottom:0\">' +\n    '<button class=\"btn ghost\" data-act=\"dl-open\">Downloads (' + dls.length + ')</button></div>';\n  html += '<div class=\"sec-t\">Meri List \\u00b7 ' + rows.length + ' episodes</div>';\n  html += rows.length ? rows.map(function (r) {\n    return '<div class=\"row\" data-act=\"ep\" data-sid=\"' + r.s.id + '\" data-id=\"' + r.ep.id + '\">' +\n      coverHTML(r.s, \"mini\") +\n      '<div style=\"flex:1;min-width:0\"><div class=\"ep-t\">' + esc(r.ep.title) + '</div>' +\n      '<div class=\"ep-s\">' + esc(r.s.title) + ' ' + mi(ICON.clock, tstr(r.ep.dur)) + mi(ICON.play, fmtPlays(r.ep.plays)) + '</div></div>' +\n      '<div style=\"color:var(--acc)\">' + ICON.play + '</div></div>';\n  }).join(\"\") : '<div class=\"empty\">Abhi kuch unlock nahi kiya.<br>Home se koi series kholiye.</div>';\n  html += '<div class=\"foot\">' + BUILD + '</div>';\n  return html;\n}\n\nfunction viewStudio() {\n  var mine = S.series.filter(function (s) { return s.mine; });\n  var st = S.stats;\n  var html = header();\n  html += '<div class=\"wrap\"><div style=\"background:linear-gradient(135deg,#7a0f3d,#ff2d78);border-radius:18px;padding:18px\">' +\n    '<b style=\"font-size:16px\">Creator Studio</b>' +\n    '<div class=\"small\" style=\"color:#f3d9e6;margin-top:4px\">Series banao, audio upload karo, kamai dekho.</div>' +\n    '<button class=\"btn\" style=\"margin-top:12px\" data-act=\"new-series\">+ Nayi series</button></div></div>';\n\n  if (!st) {\n    html += '<div class=\"empty\">Kamai aur plays ka data load ho raha hai...</div>';\n  } else {\n    html += '<div class=\"wrap\" style=\"padding-top:4px\"><div style=\"display:flex;gap:10px\">' +\n      statCard('Total plays', st.totals.plays) + statCard('Paid unlocks', st.totals.unlocks) + '</div>' +\n      '<div style=\"display:flex;gap:10px;margin-top:10px\">' +\n      statCard('Sunne ka time', (st.wallet.listenMinutes || 0) + ' min') +\n      statCard('Time earning', '\\u20b9' + (st.wallet.timeInr || 0)) + '</div>' +\n      '<div style=\"display:flex;gap:10px;margin-top:10px\">' +\n      statCard('Available', '\\u20b9' + st.wallet.availableInr) + '</div>' +\n      '<div class=\"small mut\" style=\"margin-top:8px\">\\u20b9' + (st.wallet.ratePer1000 || 10) +\n        ' per 1000 min \\u00b7 min ' + (st.wallet.minListenMin || 1000) + ' min \\u00b7 ' +\n        (st.wallet.timeEligible ? 'eligible' : (Math.max(0, (st.wallet.minListenMin || 1000) - (st.wallet.listenMinutes || 0)) + ' min baaki')) +\n      '</div></div>';\n\n    var max = 1;\n    st.days.forEach(function (d) { if (d.plays > max) max = d.plays; });\n    html += '<div class=\"sec-t\">Pichhle 7 din ke plays</div>' +\n      '<div class=\"wrap\" style=\"padding-top:0\"><div class=\"chart\">' +\n      st.days.map(function (d) {\n        var h = Math.max(3, Math.round((d.plays / max) * 58));\n        return '<div class=\"bar-col\"><div class=\"bar-val\">' + (d.plays ? d.plays : \"\") + '</div>' +\n          '<div class=\"bar\" style=\"height:' + h + 'px\"></div>' +\n          '<div class=\"bar-l\">' + d.label + '</div></div>';\n      }).join(\"\") + '</div>' +\n      '<div class=\"small mut\" style=\"margin-top:8px\">Time: ' + (st.wallet.listenMinutes || 0) + ' min × \\u20b9' +\n      (st.wallet.ratePer1000 || 10) + '/1000 min = \\u20b9' + (st.wallet.timeInr || 0) +\n      ' · Coin share ' + st.wallet.sharePct + '%</div></div>';\n\n    html += '<div class=\"wrap\" style=\"padding-top:0\"><div class=\"payout-card\">' +\n      '<div><div class=\"small mut\">Payout available</div>' +\n      '<div style=\"font-size:22px;font-weight:800\">\\u20b9' + st.wallet.availableInr + '</div>' +\n      '<div class=\"small mut\">' + (st.wallet.upi ? 'UPI: ' + esc(st.wallet.upi) : 'UPI ID save karein') + '</div></div>' +\n      '<button class=\"btn sm\" data-act=\"payout-open\" style=\"margin:0\">Payout</button></div></div>';\n  }\n\n  html += '<div class=\"sec-t\">Meri series \\u00b7 ' + mine.length + '</div>';\n  html += mine.length ? mine.map(function (s) {\n    var row = null;\n    if (st) { for (var i = 0; i < st.series.length; i++) if (st.series[i].id === s.id) row = st.series[i]; }\n    var pl = row ? row.plays : s.episodes.reduce(function (a, e) { return a + (e.plays || 0); }, 0);\n    return '<div class=\"row\" data-act=\"studio-series\" data-id=\"' + s.id + '\">' + coverHTML(s, \"mini\") +\n      '<div style=\"flex:1;min-width:0\"><div class=\"ep-t\">' + esc(s.title) + '</div>' +\n      '<div class=\"ep-s\">' +\n        '<span class=\"mi\">' + ICON.list + s.episodes.length + '</span>' +\n        '<span class=\"mi\">' + ICON.play + pl + '</span>' +\n        (row ? '<span class=\"mi\">' + ICON.unlock + row.unlocks + '</span>' +\n               '<span class=\"mi paid\">' + ICON.coin + Math.round(row.earnCoins * (st ? st.wallet.coinValueInr : 0.5)) + '</span>' : '') +\n      '</div></div>' +\n      '<div class=\"ep-side\">' + statusChip(s.status) + '<span style=\"color:var(--mut)\">\\u203a</span></div></div>';\n  }).join(\"\") : '<div class=\"empty\">Abhi koi series nahi.<br>\\u201c+ Nayi series\\u201d se shuru karein.</div>';\n  html += '<div class=\"foot\">' + BUILD + ' \\u00b7 storage: ' + esc(S.storage) + '</div>';\n  return html;\n}\n\nfunction viewStudioSeries() {\n  var base = getSeries(view.studioSid);\n  var s = (S.sdetail && S.sdetail.id === view.studioSid) ? S.sdetail : base;\n  if (!s) return header() + '<div class=\"empty\">Series nahi mili.</div>';\n  var plays = s.episodes.reduce(function (a, e) { return a + (e.plays || 0); }, 0);\n  var html = header();\n  html += '<div class=\"wrap\"><div style=\"display:flex;gap:12px;align-items:center\">' + coverHTML(s, \"mini\") +\n    '<div><b style=\"font-size:17px\">' + esc(s.title) + '</b><div class=\"small mut\">' + esc(s.genre) + ' · ' +\n    mi(ICON.list, s.episodes.length) + mi(ICON.play, plays) + '</div></div></div>' +\n    '<button class=\"btn\" data-act=\"upload-form\" data-id=\"' + s.id + '\">+ Episode upload karein</button>' +\n    '<div class=\"nrow\">' +\n      '<button class=\"nbtn\" data-act=\"promote-open\" data-id=\"' + s.id + '\">' +\n        '<span class=\"nbtn-i\">' + (s.promoted ? ICON.check : ICON.star || ICON.ad) + '</span>' +\n        '<span class=\"nbtn-t\">' + (s.promoted ? ('Promoted \\u00b7 ' + daysLeft(s) + 'd') : 'Promote') + '</span>' +\n      '</button>' +\n      '<button class=\"nbtn\" data-act=\"banner-pick\" data-id=\"' + s.id + '\">' +\n        '<span class=\"nbtn-i\">' + ICON.ad + '</span><span class=\"nbtn-t\">Banner chunein</span>' +\n      '</button>' +\n    '</div>' +\n    '<div class=\"bnr-hint\">Banner 2.4:1 (1200×500) \\u00b7 JPG/PNG \\u00b7 8MB tak</div>' +\n    '<div id=\"banner-pickname\" class=\"bnr-picked\"></div>' +\n    '<button class=\"btn sm\" id=\"banner-uploadbtn\" data-act=\"banner-upload\" data-id=\"' + s.id + '\" style=\"display:none;margin-top:6px\">Banner upload karein</button>' +\n    (s.bannerUrl ? '<div class=\"sp-banner\"><img src=\"' + esc(s.bannerUrl) + '\" alt=\"\"></div>' : '') +\n    '<input type=\"file\" id=\"banner-file\" accept=\"image/jpeg,image/png\" style=\"display:none\">' +\n    '<div style=\"margin-top:10px;display:flex;gap:8px;align-items:center\">' + statusChip(s.status) +\n      (s.promoted ? '<span class=\"stchip promo\">SPONSORED \\u00b7 ' + daysLeft(s) + 'd</span>' : '') +\n    '</div></div>';\n  html += '<div class=\"sec-t\">Episodes</div>';\n  html += s.episodes.length ? s.episodes.map(function (ep, i) {\n    return '<div class=\"ep\" style=\"cursor:default\">' +\n      '<div class=\"ep-n\">' + (i + 1) + '</div>' +\n      '<div style=\"flex:1;min-width:0\">' +\n        '<div class=\"ep-t\">' + esc(ep.title) + '</div>' +\n        '<div class=\"ep-s\">' +\n          (ep.free ? '<span class=\"freeico\" title=\"Free\">' + ICON.free + '</span>' : '<span class=\"mi paid\">' + ICON.coin + ep.price + '</span>') +\n          statusChip(ep.status) +\n          '<span class=\"mi\">' + ICON.clock + tstr(ep.dur) + '</span>' +\n          '<span class=\"mi\">' + ICON.play + (ep.plays || 0) + '</span>' +\n          epStats(ep.id) +\n        '</div>' +\n      '</div>' +\n      '<div class=\"ep-side\">' +\n        '<button class=\"x\" data-act=\"ren-ep\" data-sid=\"' + s.id + '\" data-id=\"' + ep.id + '\" title=\"Rename\">' + ICON.edit + '</button>' +\n        '<button class=\"x\" data-act=\"del-ep\" data-sid=\"' + s.id + '\" data-id=\"' + ep.id + '\">' + ICON.trash + '</button>' +\n      '</div>' +\n    '</div>';\n  }).join(\"\") : '<div class=\"empty\">Koi episode nahi. Upload se audio file add karein.</div>';\n  html += '<div class=\"foot\">' + BUILD + ' · storage: ' + esc(S.storage) + '</div>';\n  return html;\n}\n\nvar sliderTimer = null;\nfunction startSlider() {\n  if (sliderTimer) { clearInterval(sliderTimer); sliderTimer = null; }\n  var track = document.getElementById(\"slides\");\n  if (!track || track.children.length < 2) return;\n  var i = 0;\n  sliderTimer = setInterval(function () {\n    var t = document.getElementById(\"slides\");\n    if (!t) { clearInterval(sliderTimer); sliderTimer = null; return; }\n    i = (i + 1) % t.children.length;\n    t.style.transform = \"translateX(-\" + (i * 100) + \"%)\";\n    var dots = document.querySelectorAll(\".dot\");\n    for (var k = 0; k < dots.length; k++) dots[k].className = \"dot\" + (k === i ? \" on\" : \"\");\n  }, 4000);\n}\n\nvar lpTimer = null, lpDone = false;\n\nfunction bindStopBtn() {\n  var xs = document.querySelectorAll('[data-act=\"stop\"]');\n  Array.prototype.forEach.call(xs, function (b) {\n    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); hardStopPlayer(); return false; };\n  });\n}\n\nfunction bindLongPress() {\n  var rows = document.querySelectorAll('[data-act=\"studio-series\"]');\n  Array.prototype.forEach.call(rows, function (row) {\n    var start = function () {\n      lpDone = false;\n      lpTimer = setTimeout(function () {\n        lpDone = true;\n        var sid = row.getAttribute('data-id');\n        if (confirm(\"Is series ko delete karein?\\n\\nOK = haan, delete karo\\nCancel = nahi\")) {\n          api(\"/series/\" + sid, { method: \"DELETE\" }).then(function () {\n            toast(\"Series delete ho gayi\");\n            S.sdetail = null;\n            refresh().then(render).catch(function () { render(); });\n          }).catch(function (e) { toast(e.message); });\n        }\n      }, 650);\n    };\n    var stop = function () { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };\n    row.addEventListener(\"touchstart\", start, { passive: true });\n    row.addEventListener(\"touchend\", stop);\n    row.addEventListener(\"touchmove\", stop);\n    row.addEventListener(\"mousedown\", start);\n    row.addEventListener(\"mouseup\", stop);\n    row.addEventListener(\"mouseleave\", stop);\n    row.addEventListener(\"click\", function (e) { if (lpDone) { e.preventDefault(); e.stopPropagation(); lpDone = false; } }, true);\n  });\n}\n\nfunction showFatal(msg) {\n  try {\n    document.getElementById(\"app\").innerHTML =\n      '<div style=\"padding:28px 20px;text-align:center;color:#f7f3f9;font-family:system-ui\">' +\n        '<div style=\"font-size:18px;font-weight:800;margin-bottom:8px\">Kuch gadbad ho gayi</div>' +\n        '<div style=\"font-size:12.5px;color:#9d92a8;word-break:break-word\">' + esc(String(msg || \"\").slice(0, 300)) + '</div>' +\n        '<button data-act=\"boot-retry\" style=\"margin-top:16px;padding:10px 18px;border-radius:999px;background:#ff2d78;color:#12060c;font-weight:800;border:0\">Dobara try karein</button>' +\n      '</div>';\n  } catch (e) {}\n}\n\nwindow.addEventListener(\"error\", function (ev) {\n  try {\n    var app = document.getElementById(\"app\");\n    if (app && app.innerHTML.trim().length < 40) showFatal(ev.message || \"Script error\");\n  } catch (e) {}\n});\n\nfunction render() {\n  try { renderInner(); }\n  catch (e) { showFatal(e && e.message ? e.message : String(e)); }\n}\n\nfunction renderInner() {\n  var html;\n  if (!token || !S.user) html = viewLogin();\n  else if (view.screen === \"series\") html = viewSeries();\n  else if (view.screen === \"all\") html = viewAll();\n  else if (view.dl) html = viewDownloads();\n  else if (view.nav === \"list\") html = viewList();\n  else if (view.nav === \"studio\") html = (view.screen === \"studio-series\") ? viewStudioSeries() : viewStudio();\n  else html = viewHome();\n  var y = window.scrollY;\n  $(\"#app\").innerHTML = html + (token && S.user ? navBar() : \"\") + (view.notif ? viewNotifications() : \"\");\n  startSlider();\n  paintPlayer();\n  bindLongPress();\n  bindStopBtn();\n  if (view.keepScroll) window.scrollTo(0, y);\n  else if (view.restoreHomeScroll) window.scrollTo(0, view.homeScroll || 0);\n  else window.scrollTo(0, 0);\n  view.keepScroll = false;\n  view.restoreHomeScroll = false;\n}\n\nfunction statusBadge(st) {\n  st = st || \"published\";\n  if (st === \"published\" || st === \"approved\") return '<span class=\"badge free\">LIVE</span>';\n  if (st === \"rejected\") return '<span class=\"badge\" style=\"background:rgba(239,68,68,.18);color:#f87171\">REJECTED</span>';\n  return '<span class=\"badge paid\">PENDING</span>';\n}\n\nfunction epStats(epId) {\n  if (!S.stats) return \"\";\n  for (var i = 0; i < S.stats.episodes.length; i++) {\n    var e = S.stats.episodes[i];\n    if (e.id === epId) {\n      return '<span class=\"mi\">' + ICON.unlock + e.unlocks + '</span>' +\n             '<span class=\"mi\">' + ICON.coin + e.earnCoins + '</span>';\n    }\n  }\n  return \"\";\n}\n\nfunction daysLeft(s) {\n  if (!s || !s.promoted) return 0;\n  if (!s.promotedUntil) return 0;\n  return Math.max(0, Math.ceil((s.promotedUntil - Date.now()) / 86400000));\n}\n\nfunction openPromote(sid) {\n  var s = getSeries(sid);\n  if (!s) return;\n  var paid = S.pay && S.pay.enabled && S.promoPlans.length;\n  var plans = paid ? S.promoPlans : [\n    { id: \"pr7\", days: 7, price: 0 },\n    { id: \"pr15\", days: 15, price: 0 },\n    { id: \"pr30\", days: 30, price: 0 }\n  ];\n  var pick = S.promoPick || plans[0].id;\n  var chosen = plans.filter(function (p) { return p.id === pick; })[0] || plans[0];\n\n  var cards = plans.map(function (p) {\n    var on = p.id === pick;\n    return '<button class=\"plancard' + (on ? \" on\" : \"\") + '\" data-act=\"promo-pick\" data-id=\"' + sid + '\" data-plan=\"' + p.id + '\">' +\n      (on ? '<span class=\"pc-check\">\\u2713</span>' : '') +\n      '<div class=\"pc-days\">' + p.days + ' din</div>' +\n      '<div class=\"pc-price\">' + (paid ? money(p.price) : 'Free (admin)') + '</div>' +\n    '</button>';\n  }).join(\"\");\n\n  openSheet('<div class=\"sheet\">' +\n    '<div class=\"sheet-h\"><b>Promote</b><button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n    '<p class=\"small mut\" style=\"margin:2px 0 12px\">' + esc(s.title) +\n      (s.promoted ? ' \\u00b7 <b style=\"color:#4ade80\">Abhi promoted \\u2014 ' + daysLeft(s) + ' din baaki</b>' : '') + '<br>' +\n      'Promotion ke dauran series home par \"Sponsored\" ke saath sabse upar dikhegi.</p>' +\n    '<div class=\"plangrid\">' + cards + '</div>' +\n    '<button class=\"btn\" data-act=\"promo-confirm\" data-id=\"' + sid + '\" data-plan=\"' + chosen.id + '\">' +\n      (paid ? (money(chosen.price) + ' dekar ' + chosen.days + ' din promote') : (chosen.days + ' din ke liye promote')) +\n    '</button>' +\n    (s.promoted ? '<button class=\"btn ghost\" data-act=\"promote-go\" data-id=\"' + sid + '\" data-days=\"0\">Promotion band karein</button>' : '') +\n  '</div>');\n}\n\nasync function openAdminPromote() {\n  try {\n    var d = await api(\"/admin/series\");\n    var rows = (d.series || []).map(function (s) {\n      return '<div class=\"kv\" style=\"align-items:center;gap:8px\">' +\n        '<span style=\"flex:1;min-width:0\"><b style=\"font-size:13.5px\">' + esc(s.title) + '</b>' +\n        (s.promoted ? ' <span class=\"badge paid\">SPONSORED</span>' : '') +\n        '<br><span class=\"small mut\">' + esc(s.creator) + ' \\u00b7 ' + (s.plays || 0) + ' plays' +\n        (s.promotedUntil && s.promoted ? ' \\u00b7 ' + Math.max(0, Math.ceil((s.promotedUntil - Date.now()) / 86400000)) + ' din baaki' : '') + '</span></span>' +\n        '<span style=\"display:flex;gap:6px;flex:none\">' +\n          '<button class=\"pill\" data-act=\"admin-promote-go\" data-id=\"' + s.id + '\" data-days=\"7\">7d</button>' +\n          '<button class=\"pill\" data-act=\"admin-promote-go\" data-id=\"' + s.id + '\" data-days=\"15\">15d</button>' +\n          '<button class=\"pill\" data-act=\"admin-promote-go\" data-id=\"' + s.id + '\" data-days=\"30\">30d</button>' +\n          (s.promoted ? '<button class=\"pill\" data-act=\"admin-promote-go\" data-id=\"' + s.id + '\" data-days=\"0\">Off</button>' : '') +\n        '</span></div>';\n    }).join(\"\");\n    openSheet('<div class=\"sheet\" style=\"max-height:80vh;overflow:auto\">' +\n      '<div class=\"sheet-h\"><b>Promotion (admin)</b><button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n      '<p class=\"small mut\" style=\"margin:2px 0 10px\">Kisi bhi series ko free promote karein \\u2014 home par \"Sponsored\" me dikhegi.</p>' +\n      (rows || '<div class=\"empty\">Koi series nahi.</div>') + '</div>');\n  } catch (e) {\n    toast(e.message);\n  }\n}\n\nasync function adminPromote(sid, days) {\n  try {\n    await api(\"/admin/promote\", { method: \"POST\", body: JSON.stringify({ seriesId: sid, days: days }) });\n    await refresh();\n    toast(days > 0 ? (\"Promoted \\u2014 \" + days + \" din\") : \"Promotion band ho gayi\");\n    openAdminPromote();\n  } catch (e) {\n    toast(e.message);\n  }\n}\n\nfunction openPayout() {\n  var st = S.stats;\n  if (!st) { toast(\"Data load ho raha hai, thodi der baad try karein\"); return; }\n  var w = st.wallet;\n  var cv = w.coinValueInr;\n  var hist = st.payouts.length ? st.payouts.map(function (p) {\n    var label = p.status === \"paid\" ? \"Bhej diya\" : (p.status === \"rejected\" ? \"Reject hua\" : \"Pending\");\n    var color = p.status === \"paid\" ? \"#4ade80\" : (p.status === \"rejected\" ? \"#f87171\" : \"#ff2d78\");\n    return '<div class=\"kv\"><span>' + new Date(p.at).toLocaleDateString(\"en-IN\") + ' · ' + esc(p.upi) + '</span>' +\n      '<b style=\"color:' + color + '\">\\u20b9' + p.inr + ' · ' + label + '</b></div>';\n  }).join(\"\") : '<div class=\"small mut\">Abhi koi payout nahi.</div>';\n\n  openSheet('<div class=\"sheet\">' +\n    '<div class=\"sheet-h\"><b>Payout</b><button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n    '<div class=\"kv\"><span>Total kamai</span><b>\\u20b9' + w.earnedInr + '</b></div>' +\n    '<div class=\"kv\"><span>Bheja gaya</span><b>\\u20b9' + Math.round(w.paidCoins * cv) + '</b></div>' +\n    '<div class=\"kv\"><span>Pending</span><b>\\u20b9' + Math.round(w.pendingCoins * cv) + '</b></div>' +\n    '<div class=\"kv\"><span>Available</span><b style=\"color:var(--acc)\">\\u20b9' + w.availableInr + '</b></div>' +\n    '<div class=\"f\"><label>UPI ID (paisa isi par aayega)</label>' +\n      '<input id=\"upi-input\" value=\"' + esc(w.upi) + '\" placeholder=\"naam@okhdfcbank\"></div>' +\n    '<button class=\"btn ghost\" data-act=\"upi-save\">UPI save karein</button>' +\n    '<button class=\"btn\" data-act=\"payout-request\">\\u20b9' + w.availableInr + ' ka payout request</button>' +\n    '<p class=\"small mut\" style=\"text-align:center;margin-top:10px\">Minimum \\u20b9' + w.minPayoutInr +\n      ' \\u00b7 1 coin = \\u20b9' + cv + ' \\u00b7 ' + w.sharePct + '% share</p>' +\n    '<div class=\"sec-t\" style=\"margin:16px 0 4px\">Purane payouts</div>' + hist +\n  '</div>');\n}\n\nasync function saveUpi() {\n  var el = document.getElementById(\"upi-input\");\n  var upi = el ? el.value.trim() : \"\";\n  try {\n    await api(\"/creator/upi\", { method: \"POST\", body: JSON.stringify({ upi: upi }) });\n    await loadStats();\n    toast(\"UPI save ho gayi\");\n    openPayout();\n  } catch (e) { toast(e.message); }\n}\n\nasync function requestPayout() {\n  try {\n    await api(\"/creator/payout\", { method: \"POST\", body: JSON.stringify({}) });\n    await loadStats();\n    toast(\"Payout request bhej di — approve hone par paisa aayega\");\n    openPayout();\n  } catch (e) { toast(e.message); }\n}\n\n/* ---------- sheets ---------- */\nfunction openSheet(html) { $(\"#sheet-body\").innerHTML = html; $(\"#sheet\").classList.add(\"on\"); }\nfunction localNotifs() {\n  var all = [];\n  try { all = JSON.parse(localStorage.getItem(\"pp_localnotif\") || \"[]\") || []; } catch (e) { all = []; }\n  var cut = Date.now() - 24 * 3600 * 1000;\n  var keep = all.filter(function (n) { return (n.at || 0) >= cut; });\n  if (keep.length !== all.length) { try { localStorage.setItem(\"pp_localnotif\", JSON.stringify(keep)); } catch (e) {} }\n  return keep;\n}\n\nfunction saveLocalNotifs(list) {\n  try { localStorage.setItem(\"pp_localnotif\", JSON.stringify(list.slice(0, 30))); } catch (e) {}\n}\n\nwindow.ppDownloadDone = function (title) {\n  var list = localNotifs();\n  list.unshift({ id: \"ln\" + Date.now(), title: \"Download complete\", body: (title || \"Episode\") + \" ab offline sun sakte ho\", at: Date.now() });\n  saveLocalNotifs(list);\n  S.unread = true;\n  if (nativeHas(\"playNotifySound\")) { try { window.PocketProNative.playNotifySound(); } catch (e) {} }\n  toast(\"Download ho gaya: \" + (title || \"Episode\"));\n  if (view.notif) render();\n  else {\n    try {\n      var bar = document.querySelector('[data-act=\"notif-open\"]');\n      if (bar && !bar.querySelector(\".ndot\")) {\n        var d = document.createElement(\"span\"); d.className = \"ndot\"; bar.appendChild(d);\n      }\n    } catch (e) {}\n  }\n};\n\nwindow.ppGoogleToken = function (tk, needsPhone) {\n  if (!tk) return;\n  if (window.__gPoll) { clearInterval(window.__gPoll); window.__gPoll = null; }\n  token = tk;\n  try { localStorage.setItem(\"pp_token\", token); } catch (e) {}\n  if (needsPhone) {\n    S.loginStep = \"attach\";\n    refresh().then(function () { render(); toast(\"Mobile number add karein\"); }).catch(function () { render(); });\n  } else {\n    S.loginStep = \"phone\";\n    refresh().then(function () { render(); toast(\"Google se login ho gaya\"); }).catch(function () { render(); });\n  }\n};\n\nwindow.ppBack = function () {\n  var sh = document.getElementById(\"sheet\");\n  if (sh && sh.classList.contains(\"on\")) { closeSheet(); return true; }\n  if (view.notif) { view.notif = false; render(); return true; }\n  if (view.dl) { view.dl = false; render(); return true; }\n  if (view.screen === \"all\") { view.screen = \"home\"; view.restoreHomeScroll = true; render(); return true; }\n  if (view.screen === \"series\") { view.screen = \"home\"; view.restoreHomeScroll = true; render(); return true; }\n  if (view.screen === \"studio-series\") { view.screen = \"studio\"; render(); return true; }\n  if (view.nav && view.nav !== \"home\") { view.nav = \"home\"; render(); return true; }\n  return false;\n};\n\nfunction closeSheet() { if (adTimer) { clearInterval(adTimer); adTimer = null; } $(\"#sheet\").classList.remove(\"on\"); $(\"#sheet-body\").innerHTML = \"\"; }\n\nfunction openUnlock(sid, eid) {\n  var s = getSeries(sid), ep = s ? findEp(s, eid) : null;\n  if (!s || !ep) return;\n  if (ep.unlocked) {\n    openSheet('<div class=\"sheet\"><div class=\"sheet-h\"><b>' + esc(ep.title) + '</b>' +\n      '<button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n      '<p class=\"mut small\">' + esc(s.title) + '</p>' +\n      '<button class=\"btn\" data-act=\"ep\" data-sid=\"' + sid + '\" data-id=\"' + eid + '\">▶ Suno</button></div>');\n    return;\n  }\n  var left = S.user ? S.user.freeLeft : 0;\n  openSheet('<div class=\"sheet\">' +\n    '<div class=\"sheet-h\"><b>' + ICON.lock + ' ' + esc(ep.title) + '</b>' +\n      '<button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n    '<p class=\"mut small\" style=\"margin:2px 0 14px\">' + esc(s.title) + ' · ' + tstr(ep.dur) + '</p>' +\n    '<button class=\"btn\" data-act=\"buy-ep\" data-sid=\"' + sid + '\" data-id=\"' + eid + '\">' + ep.price + ' coins se unlock (permanent)</button>' +\n    (function () {\n      var al = (S.ads && S.ads.unlockLeft) || 0;\n      if (al > 0) {\n        return '<button class=\"btn ghost\" data-act=\"ad-ep\" data-sid=\"' + sid + '\" data-id=\"' + eid + '\">' +\n          'Ad dekho \\u2014 episode ' + ((S.ads && S.ads.unlockHours) || 24) + ' ghante ke liye (' + al + ' bacha)</button>';\n      }\n      return '<button class=\"btn ghost\" disabled>Aaj ka ad-unlock use ho gaya \\u2014 coins se kholo</button>';\n    })() +\n    (left > 0 ? '<button class=\"btn ghost\" data-act=\"token-ep\" data-sid=\"' + sid + '\" data-id=\"' + eid + '\">Aaj ka free unlock use karein (' + left + ')</button>' : '') +\n    '<p class=\"small mut\" style=\"text-align:center;margin-top:14px\">Balance: <b>' + (S.user ? S.user.coins : 0) + ' ' + ICON.coin +\n      '</b> · <a data-act=\"wallet\">coins kharido</a></p></div>');\n}\n\nfunction openWallet(note) {\n  openSheet('<div class=\"sheet\">' +\n    '<div class=\"sheet-h\"><b>Wallet</b><button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n    (note ? '<p class=\"small\" style=\"color:#fbbf24;margin:0 0 8px\">' + esc(note) + '</p>' : '') +\n    '<div style=\"display:flex;align-items:baseline;gap:8px;margin:6px 0 4px\">' +\n      '<div style=\"font-size:32px;font-weight:800\">' + S.user.coins + '</div><div class=\"mut\">coins</div></div>' +\n    (S.freePerDay > 0 ? '<div class=\"small mut\">Aaj ke free unlocks: ' + S.user.freeLeft + '/' + S.freePerDay + '</div>' : '') +\n    S.packs.map(function (p) {\n      var act = S.pay && S.pay.enabled ? \"pay-online\" : \"pay\";\n      return '<button class=\"btn ghost\" style=\"display:flex;justify-content:space-between\" data-act=\"' + act + '\" data-id=\"' + p.id + '\">' +\n        '<span>' + p.coins + ' coins</span><span>' + money(p.price) + '</span></button>';\n    }).join(\"\") +\n    '<p class=\"small mut\" style=\"text-align:center;margin-top:12px\">' +\n      (S.pay && S.pay.enabled\n        ? 'UPI / card / netbanking se payment — coins turant add ho jayenge.'\n        : 'Demo payment — gateway juda nahi, coins turant add hote hain.') +\n    '</p></div>');\n}\n\nfunction openProfile() {\n  openSheet('<div class=\"sheet\">' +\n    '<div class=\"sheet-h\"><b>Profile</b><button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n    '<div class=\"kv\"><span>Naam</span><b>' + esc(S.user.name) + '</b></div>' +\n    '<div class=\"kv\"><span>Coins</span><b>' + S.user.coins + '</b></div>' +\n    '<div class=\"kv\"><span>Kharide episodes</span><b>' + S.user.paidCount + '</b></div>' +\n    '<div class=\"f\"><label>Sleep timer</label><div class=\"pill-row\">' +\n      [0, 15, 30, 45, 60, 90].map(function (m) {\n        return '<button class=\"pill ' + (sleep.min === m ? \"on\" : \"\") + '\" data-act=\"sleep\" data-m=\"' + m + '\">' +\n          (m ? m + \" min\" : \"Off\") + '</button>';\n      }).join(\"\") +\n    '</div><p class=\"small mut\" style=\"margin-top:8px\">Time pura hote hi audio khud band ho jayega.</p></div>' +\n    '<div class=\"kv\" style=\"margin-top:6px\"><span>Next episode auto-play</span>' +\n      '<button class=\"pill ' + (autoplayOn() ? \"on\" : \"\") + '\" data-act=\"autoplay\">' + (autoplayOn() ? \"On\" : \"Off\") + '</button></div>' +\n    '<button class=\"btn ghost\" data-act=\"logout\">Logout</button>' +\n    '</div>');\n}\n\nfunction bindCatSelect() {\n  var sel = document.querySelector('[data-catsel]');\n  if (!sel) return;\n  sel.onchange = function () {\n    var c = (S.cats || []).filter(function (x) { return x.id === sel.value; })[0];\n    var sub = document.querySelector('[data-subsel]');\n    if (c && sub) sub.innerHTML = c.subs.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join(\"\");\n  };\n}\n\nfunction newSeriesForm() {\n  setTimeout(bindCatSelect, 0);\n  openSheet('<div class=\"sheet\"><div class=\"sheet-h\"><b>Nayi series</b><button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n    '<form data-form=\"new-series\">' +\n      '<div class=\"f\"><label>Series ka naam</label><input name=\"title\" maxlength=\"60\" required placeholder=\"jaise: Aakhri SMS\"></div>' +\n      '<div class=\"f\"><label>Category</label><select name=\"cat\" data-catsel=\"1\">' +\n        (S.cats || []).map(function (c) { return '<option value=\"' + c.id + '\">' + esc(c.name) + '</option>'; }).join(\"\") +\n      '</select></div>' +\n      '<div class=\"f\"><label>Subcategory</label><select name=\"genre\" data-subsel=\"1\">' +\n        ((S.cats && S.cats[0]) ? S.cats[0].subs : []).map(function (g) { return '<option>' + esc(g) + '</option>'; }).join(\"\") +\n      '</select></div>' +\n      '<div class=\"f\"><label>Description</label><textarea name=\"desc\" maxlength=\"240\" placeholder=\"2 line me kahani\"></textarea></div>' +\n      '<button class=\"btn\" type=\"submit\">Series banao</button>' +\n    '</form></div>');\n}\n\nasync function uploadForm(sid) {\n  var eps = null;\n  if (S.sdetail && S.sdetail.id === sid && S.sdetail.episodes) eps = S.sdetail.episodes;\n  if (!eps) {\n    try {\n      var dd = await api(\"/studio/series/\" + sid);\n      if (dd && dd.series) { S.sdetail = dd.series; eps = dd.series.episodes || []; }\n    } catch (e) {}\n  }\n  var nxt = ((eps && eps.length) || 0) + 1;\n  window.__epNext = nxt;\n  openSheet('<div class=\"sheet\"><div class=\"sheet-h\"><b>Episode upload</b><button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n    '<form data-form=\"upload\" data-sid=\"' + sid + '\">' +\n      '<div class=\"f\"><label>Episode title (EP NO khud lag gaya — naam aage likho)</label>' +\n        '<input name=\"title\" maxlength=\"80\" required value=\"EP NO: ' + nxt + ' \\u2014 \" placeholder=\"EP NO: ' + nxt + ' — episode ka naam\"></div>' +\n      '<div class=\"f\"><label>Audio file (mp3 / m4a / wav)</label><input type=\"file\" name=\"audio\" accept=\"audio/*\" required></div>' +\n      '<button class=\"btn\" type=\"submit\">Upload &amp; publish</button>' +\n      '<p class=\"small mut\" style=\"text-align:center;margin-top:8px\">Free ya paid — ye admin tay karta hai (series ke pehle kuch episodes free, baaki coins me).</p>' +\n      '<p class=\"small mut\" style=\"text-align:center;margin-top:10px\">File seedha ' +\n        (S.storage === \"s3\" ? \"cloud storage (S3/R2)\" : \"server disk\") + ' par jaati hai.</p>' +\n    '</form></div>');\n}\n\n/* ---------- actions ---------- */\nasync function unlockEp(sid, eid, method) {\n  try {\n    await api(\"/unlock\", { method: \"POST\", body: JSON.stringify({ episodeId: eid, method: method }) });\n    await refresh();\n    closeSheet(); render();\n    toast(method === \"coins\" ? \"Episode unlock ho gaya\" : \"Free unlock use hua — 24 ghante ke liye khula\");\n    playEp(sid, eid);\n  } catch (e) {\n    toast(e.message);\n    if (/Coins kam/i.test(e.message)) openWallet(e.message);\n  }\n}\n\nfunction loadScript(src) {\n  return new Promise(function (resolve, reject) {\n    if (document.querySelector('script[data-src=\"' + src + '\"]')) { resolve(true); return; }\n    var s = document.createElement(\"script\");\n    s.src = src;\n    s.setAttribute(\"data-src\", src);\n    s.onload = function () { resolve(true); };\n    s.onerror = function () { reject(new Error(\"Checkout script load nahi hui (internet check karein)\")); };\n    document.head.appendChild(s);\n  });\n}\n\nasync function payOnline(packId) {\n  if (!S.pay || !S.pay.enabled) { toast(\"Payment gateway configure nahi hai\"); return; }\n  try {\n    var o = await api(\"/pay/order\", { method: \"POST\", body: JSON.stringify({ packId: packId }) });\n    if (!window.Razorpay) {\n      await loadScript(\"https://checkout.razorpay.com/v1/checkout.js\");\n    }\n    if (!window.Razorpay) { toast(\"Checkout load nahi hua\"); return; }\n    var rz = new window.Razorpay({\n      key: o.keyId,\n      amount: o.amount * 100,\n      currency: \"INR\",\n      name: \"PocketPro\",\n      description: o.coins + \" coins\",\n      order_id: o.rzpOrderId,\n      prefill: { name: (S.user && S.user.name) || \"\", contact: (S.user && S.user.phone) || \"\" },\n      theme: { color: \"#ff2d78\" },\n      handler: async function (resp) {\n        try {\n          var r = await api(\"/pay/verify\", { method: \"POST\", body: JSON.stringify({\n            orderId: o.orderId,\n            paymentId: resp.razorpay_payment_id,\n            signature: resp.razorpay_signature\n          }) });\n          await refresh();\n          closeSheet(); render();\n          toast((r.added || o.coins) + \" coins add ho gaye\");\n        } catch (e) {\n          toast(e.message);\n        }\n      },\n      modal: { ondismiss: function () { toast(\"Payment cancel ho gaya\"); } }\n    });\n    rz.open();\n  } catch (e) {\n    toast(e.message);\n  }\n}\n\nvar adTimer = null;\n\nfunction openAdCountdown(seconds, rewardText, onDone) {\n  var left = seconds;\n  openSheet('<div class=\"sheet\"><div class=\"sheet-h\"><b>Ad chal raha hai\\u2026</b></div>' +\n    '<div style=\"text-align:center;padding:14px 0\">' +\n      '<div id=\"ad-left\" style=\"font-size:44px;font-weight:800\">' + left + '</div>' +\n      '<div class=\"small mut\">' + rewardText + '</div>' +\n      '<div class=\"track\" style=\"margin-top:14px\"><i id=\"ad-fill\" style=\"width:0%\"></i></div></div>' +\n    '<p class=\"small mut\" style=\"text-align:center\">Beech me band karoge to reward nahi milega.</p></div>');\n  if (adTimer) clearInterval(adTimer);\n  adTimer = setInterval(function () {\n    left--;\n    var el = document.getElementById(\"ad-left\");\n    var fill = document.getElementById(\"ad-fill\");\n    if (el) el.textContent = Math.max(0, left);\n    if (fill) fill.style.width = Math.min(100, ((seconds - left) / seconds) * 100) + \"%\";\n    if (left <= 0) {\n      clearInterval(adTimer); adTimer = null;\n      onDone();\n    }\n  }, 1000);\n}\n\nasync function watchAdEpisode(sid, eid) {\n  try {\n    var s = await api(\"/episodes/\" + eid + \"/ad/start\", { method: \"POST\", body: JSON.stringify({}) });\n    openAdCountdown(s.seconds || 15,\n      \"Ad ke baad episode \" + (s.hours || 24) + \" ghante ke liye khul jayega\",\n      function () { finishAdUnlock(sid, eid, s.token); });\n  } catch (e) {\n    toast(e.message);\n  }\n}\n\nasync function finishAdUnlock(sid, eid, token) {\n  try {\n    var r = await api(\"/episodes/\" + eid + \"/ad/reward\", { method: \"POST\", body: JSON.stringify({ token: token }) });\n    await refresh();\n    closeSheet(); render();\n    toast(\"Episode unlock \\u2014 \" + (r.hours || 24) + \" ghante ke liye\");\n    playEp(sid, eid);\n  } catch (e) {\n    closeSheet();\n    toast(e.message);\n  }\n}\n\nfunction openStreak() {\n  var sk = S.streak || { totalDays: 7, day: 1, claimedToday: false, claimedCoins: 0 };\n  var n = sk.totalDays || 7;\n  var boxes = [];\n  for (var i = 1; i <= n; i++) {\n    var isToday = i === sk.day;\n    var done = sk.claimedToday ? i <= sk.day : i < sk.day;\n    var icon = done ? (isToday && sk.claimedToday ? ('+' + (sk.claimedCoins || 0)) : '\\u2713') : '\\uD83C\\uDF81';\n    boxes.push('<div class=\"sday' + (isToday ? ' on' : '') + '\"' +\n      ((!done && isToday) ? ' data-act=\"streak-claim\" style=\"cursor:pointer\"' : '') + '>' +\n      '<div class=\"small mut\">Day ' + i + '</div>' +\n      '<div style=\"font-size:19px;line-height:1.25;font-weight:800\">' + icon + '</div>' +\n      '<div class=\"small mut\">' + (done ? 'mil gaya' : 'mystery') + '</div>' +\n    '</div>');\n  }\n  openSheet('<div class=\"sheet\">' +\n    '<div class=\"sheet-h\"><b>Daily mystery reward</b><button class=\"x\" data-act=\"close-sheet\">' + ICON.x + '</button></div>' +\n    '<p class=\"small mut\" style=\"margin:2px 0 12px\">Roz claim karo \\u2014 reward pehle se pata nahi chalega, claim karte hi khulega. Ek din miss = phir Day 1 se.</p>' +\n    '<div class=\"sgrid\">' + boxes.join(\"\") + '</div>' +\n    (sk.claimedToday\n      ? '<button class=\"btn\" disabled>Aaj mila: ' + (sk.claimedCoins || 0) + ' coins \\u2014 kal aayein</button>'\n      : '<button class=\"btn\" data-act=\"streak-claim\">Claim karein \\u2014 Day ' + sk.day + '</button>') +\n    '</div>');\n}\n\nasync function claimStreak() {\n  try {\n    var r = await api(\"/streak/claim\", { method: \"POST\", body: JSON.stringify({}) });\n    await refresh();\n    render();\n    toast(\"Day \" + r.day + \" me mila: \" + r.coins + \" coins\");\n    openStreak();\n  } catch (e) {\n    toast(e.message);\n  }\n}\n\nasync function buyPack(pid) {\n  try {\n    var d = await api(\"/coins\", { method: \"POST\", body: JSON.stringify({ packId: pid }) });\n    S.user = d.user; closeSheet(); render();\n    toast(d.added + \" coins add ho gaye (demo payment)\");\n  } catch (e) { toast(e.message); }\n}\n\nasync function createSeries(f) {\n  var fd = new FormData(f);\n  try {\n    var d = await api(\"/series\", { method: \"POST\", body: JSON.stringify({\n      title: fd.get(\"title\"), genre: fd.get(\"genre\"), desc: fd.get(\"desc\")\n    }) });\n    await refresh();\n    await loadStats();\n    closeSheet();\n    view.screen = \"studio-series\"; view.studioSid = d.series.id; view.nav = \"studio\";\n    render(); toast(\"Series admin approval ke liye bhej di gayi\");\n  } catch (e) { toast(e.message); }\n}\n\nfunction probeDuration(file) {\n  return new Promise(function (res) {\n    var a = new Audio(), u = URL.createObjectURL(file);\n    a.preload = \"metadata\";\n    a.onloadedmetadata = function () { var d = a.duration || 0; URL.revokeObjectURL(u); res(d); };\n    a.onerror = function () { URL.revokeObjectURL(u); res(0); };\n    a.src = u;\n  });\n}\n\nasync function uploadEpisode(f) {\n  var fd = new FormData(f);\n  var sid = f.getAttribute(\"data-sid\");\n  var file = fd.get(\"audio\");\n  var title = String(fd.get(\"title\") || \"\").trim();\n  var ss0 = getSeries(sid);\n  var allEps = (S.sdetail && S.sdetail.id === sid && S.sdetail.episodes) ? S.sdetail.episodes : (ss0 && ss0.episodes) || [];\n  var nxt = allEps.length + 1;\n  if (window.__epNext) nxt = window.__epNext;\n  var btn = f.querySelector('button[type=\"submit\"]');\n  if (!file || !file.size) { toast(\"Audio file chuniye\"); return; }\n  if (btn) { btn.disabled = true; btn.textContent = \"Upload ho raha hai...\"; }\n\n  try {\n    var dur = await probeDuration(file);\n    var meta = await api(\"/episodes\", { method: \"POST\", body: JSON.stringify({\n      seriesId: sid, title: (function () {\n        var t2 = String(title || \"\").trim();\n        if (/^EP\\s*NO\\s*[:.\\-]?\\s*\\d+/i.test(t2)) return t2;\n        return \"EP NO: \" + nxt + \" \\u2014 \" + t2;\n      })(),\n      dur: Math.round(dur), mime: file.type || \"audio/mpeg\", size: file.size\n    }) });\n\n    var up = meta.upload;\n    var headers = Object.assign({}, up.headers || {});\n    if (up.mode === \"local\") headers.Authorization = \"Bearer \" + token;\n\n    var put;\n    if (nativeHas(\"uploadBegin\")) {\n      put = await nativeUploadChunked(up.url, headers, file);\n    } else if (canNativeUpload(file)) {\n      put = await nativeUpload(up.url, headers, file);\n    } else {\n      if ((up.method || \"PUT\") === \"PUT\") {\n        put = await xhrUpload(up.url, headers, file, function (pct) { showUploadProgress(pct); });\n      } else {\n        put = await fetch(absUrl(up.url), { method: up.method || \"PUT\", headers: headers, body: file });\n      }\n    }\n    if (put.status === 401) {\n      token = \"\"; localStorage.removeItem(\"pp_token\"); S.user = null;\n      render();\n      throw new Error(\"Session khatam \\u2014 dobara login karke upload karein\");\n    }\n    if (!put.ok) {\n      var txt = \"\";\n      try { txt = (await put.text()).slice(0, 140); } catch (e) {}\n      throw new Error(\"Upload fail (\" + put.status + \") \" + txt);\n    }\n\n    showUploadProgress(96, \"Publish ho raha hai…\");\n    await api(\"/episodes/\" + meta.episode.id + \"/publish\", { method: \"POST\" });\n    await refresh();\n    await loadStats();\n    try {\n      var det = await api(\"/studio/series/\" + sid);\n      if (det && det.series) S.sdetail = det.series;\n    } catch (e2) {}\n    hideUploadProgress();\n    closeSheet();\n    view.screen = \"studio-series\"; view.studioSid = sid; view.nav = \"studio\";\n    render();\n    toast(\"Episode bhej diya \\u2014 list me status ke saath dikhega\");\n  } catch (e) {\n    hideUploadProgress();\n    toast(e.message);\n    if (btn) { btn.disabled = false; btn.textContent = \"Upload & publish\"; }\n  }\n}\n\ndocument.addEventListener(\"click\", async function (e) {\n  var el = e.target.closest(\"[data-act]\");\n  if (!el) return;\n  var act = el.getAttribute(\"data-act\");\n  var id = el.getAttribute(\"data-id\");\n  var sid = el.getAttribute(\"data-sid\");\n\n  if (act === \"nav\") {\n    view.nav = el.getAttribute(\"data-nav\");\n    view.screen = view.nav === \"studio\" ? \"studio\" : \"home\";\n    render();\n    if (view.nav === \"studio\") {\n      loadStats().then(function () { if (view.nav === \"studio\") render(); });\n    }\n  } else if (act === \"open\") {\n    if (view.screen === \"home\") view.homeScroll = window.scrollY;\n    view.screen = \"series\"; view.sid = id; view.nav = \"\"; render();\n  }\n  else if (act === \"like\") {\n    var lt = el.getAttribute(\"data-type\"), lid = el.getAttribute(\"data-id\");\n    api(\"/like\", { method: \"POST\", body: JSON.stringify({ type: lt, id: lid }) })\n      .then(function (d) {\n        if (!d) return;\n        if (lt === \"series\") {\n          S.series.forEach(function (x) { if (x.id === lid) { x.likes = d.count; x.liked = d.liked; } });\n          if (S.sdetail && S.sdetail.id === lid) { S.sdetail.likes = d.count; S.sdetail.liked = d.liked; }\n        } else {\n          S.series.forEach(function (x) {\n            (x.episodes || []).forEach(function (e) { if (e.id === lid) { e.likes = d.count; e.liked = d.liked; } });\n          });\n          if (S.sdetail) (S.sdetail.episodes || []).forEach(function (e) { if (e.id === lid) { e.likes = d.count; e.liked = d.liked; } });\n        }\n        if (el && el.parentNode) {\n          el.classList.toggle(\"on\", !!d.liked);\n          el.innerHTML = (d.liked ? ICON.heartOn : ICON.heart) + '<span>' + (d.count || 0) + '</span>';\n        }\n        toast(d.liked ? \"Like ho gaya\" : \"Like hataya\");\n      })\n      .catch(function (e) { toast(e.message || \"Like fail\"); });\n    return;\n  }\n  else if (act === \"resume\") {\n    var rsid = el.getAttribute(\"data-sid\"), reid = el.getAttribute(\"data-id\");\n    var pr = readProg()[reid];\n    playEp(rsid, reid);\n    if (pr && pr.t) {\n      var seekTo = pr.t;\n      var once = function () {\n        try { au.currentTime = seekTo; } catch (e) {}\n        au.removeEventListener(\"loadedmetadata\", once);\n      };\n      au.addEventListener(\"loadedmetadata\", once);\n      setTimeout(function () { try { if (Math.abs(au.currentTime - seekTo) > 3) au.currentTime = seekTo; } catch (e) {} }, 900);\n    }\n    return;\n  }\n  else if (act === \"cat\") {\n    view.cat = el.getAttribute(\"data-c\");\n    view.genre = \"All\"; view.keepScroll = true; render();\n  }\n  else if (act === \"genre\") { view.genre = el.getAttribute(\"data-g\"); view.keepScroll = true; render(); }\n  else if (act === \"scroll-series\") { view.genre = \"All\"; view.q = \"\"; render(); window.scrollTo({ top: 320, behavior: \"smooth\" }); }\n  else if (act === \"ep\") { playEp(sid, id); }\n  else if (act === \"play-first\") {\n    var s = getSeries(id);\n    if (!s || !s.episodes.length) return;\n    var first = s.episodes.filter(function (x) { return x.unlocked; })[0] || s.episodes[0];\n    playEp(s.id, first.id);\n  }\n  else if (act === \"toggle\") { if (au.paused) au.play(); else au.pause(); }\n  else if (act === \"stop\") { hardStopPlayer(); }\n  else if (act === \"upd-go\") {\n    var u = el.getAttribute(\"data-url\");\n    if (nativeHas(\"openUrl\")) { try { window.PocketProNative.openUrl(u); return; } catch (e) {} }\n    window.open(u, \"_blank\");\n  }\n  else if (act === \"upd-skip\") {\n    localStorage.setItem(\"pp_skip_ver\", el.getAttribute(\"data-ver\") || \"\");\n    var b = document.querySelector(\".updbar\"); if (b) b.remove();\n  }\n  else if (act === \"wallet\") { openWallet(); }\n  else if (act === \"profile\") { openProfile(); }\n  else if (act === \"close-sheet\") { closeSheet(); }\n  else if (act === \"buy-ep\") { unlockEp(sid, id, \"coins\"); }\n  else if (act === \"token-ep\") { unlockEp(sid, id, \"token\"); }\n  else if (act === \"pay\") { buyPack(id); }\n  else if (act === \"pay-online\") { payOnline(id); }\n  else if (act === \"ad-ep\") { watchAdEpisode(sid, id); }\n  else if (act === \"sp-tab\") { view.spTab = el.getAttribute(\"data-tab\"); render(); }\n  else if (act === \"native-player\") { if (pl.sid && pl.eid) nativeOpenPlayer(pl.sid, pl.eid); }\n  else if (act === \"server-dialog\") { e.preventDefault(); try { window.PocketProNative.openServerDialog(); } catch (x) {} }\n  else if (act === \"ep-download\") { nativeDownload(sid, id); }\n  else if (act === \"otp-back\") { S.loginStep = \"phone\"; S.devCode = \"\"; render(); }\n  else if (act === \"google-login\") {\n    var dev = \"d\" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);\n    var gurl = SERVER + \"/api/auth/google/start?device=\" + dev;\n    try {\n      if (nativeHas(\"openUrl\")) window.PocketProNative.openUrl(gurl);\n      else window.open(gurl, \"_blank\");\n    } catch (e) { location.href = gurl; }\n    toast(\"Google login browser me khul raha hai...\");\n    var tries = 0;\n    if (window.__gPoll) clearInterval(window.__gPoll);\n    window.__gPoll = setInterval(function () {\n      tries++;\n      if (tries > 60) { clearInterval(window.__gPoll); window.__gPoll = null; toast(\"Google login time out\"); return; }\n      api(\"/auth/google/poll?device=\" + dev).then(function (d) {\n        if (!d || !d.ready) return;\n        clearInterval(window.__gPoll); window.__gPoll = null;\n        token = d.token;\n        localStorage.setItem(\"pp_token\", token);\n        if (d.needsPhone) {\n          S.loginStep = \"attach\";\n          refresh().then(function () { render(); toast(\"Mobile number add karein\"); }).catch(function () { render(); });\n        } else {\n          S.loginStep = \"phone\";\n          refresh().then(function () { render(); toast(\"Google se login ho gaya\"); });\n        }\n      }).catch(function () {});\n    }, 2000);\n  }\n  else if (act === \"notif-open\") {\n    view.notif = true;\n    if (S.notifs && S.notifs[0]) { try { localStorage.setItem(\"pp_notif_seen\", S.notifs[0].id); } catch (e) {} }\n    S.unread = false;\n    render();\n  }\n  else if (act === \"notif-close\") { view.notif = false; render(); }\n  else if (act === \"notif-del\") {\n    var lid = el.getAttribute(\"data-id\");\n    var ls = localNotifs().filter(function (x) { return x.id !== lid; });\n    saveLocalNotifs(ls);\n    render();\n  }\n  else if (act === \"dl-open\") { view.dl = true; render(); }\n  else if (act === \"dl-close\") { view.dl = false; render(); }\n  else if (act === \"dl-del\") {\n    try { window.PocketProNative.deleteDownload(id); } catch (x) {}\n    toast(\"Download hata diya\");\n    render();\n  }\n  else if (act === \"dl-play\") {\n    try {\n      window.PocketProNative.playDownload(id, el.getAttribute(\"data-t\") || \"\", el.getAttribute(\"data-s\") || \"\");\n    } catch (e) { toast(\"Offline file nahi chali\"); }\n  }\n  else if (act === \"streak-open\") { openStreak(); }\n  else if (act === \"streak-claim\") { claimStreak(); }\n  else if (act === \"rew\") { if (au.duration) au.currentTime = Math.max(0, au.currentTime - 10); }\n  else if (act === \"fwd\") { if (au.duration) au.currentTime = Math.min(Math.max(0, au.duration - 0.3), au.currentTime + 10); }\n  else if (act === \"sleep\") { setSleep(parseInt(el.getAttribute(\"data-m\"), 10) || 0); openProfile(); }\n  else if (act === \"autoplay\") { setAutoplay(!autoplayOn()); render(); openProfile(); }\n  else if (act === \"server-dialog\") { var nb2 = nativeBridge(); if (nb2 && nb2.openServerDialog) nb2.openServerDialog(); }\n  else if (act === \"admin-promote\") { openAdminPromote(); }\n  else if (act === \"admin-promote-go\") { adminPromote(id, parseInt(el.getAttribute(\"data-days\"), 10) || 0); }\n  else if (act === \"promote-open\") { S.promoPick = null; openPromote(id); }\n  else if (act === \"promo-pick\") { S.promoPick = el.getAttribute(\"data-plan\"); openPromote(id); }\n  else if (act === \"promo-confirm\") {\n    var plan = el.getAttribute(\"data-plan\");\n    var pl = (S.promoPlans || []).filter(function (p) { return p.id === plan; })[0];\n    var days = pl ? pl.days : (plan === \"pr15\" ? 15 : (plan === \"pr30\" ? 30 : 7));\n    if (S.pay && S.pay.enabled && S.promoPlans.length) payPromo(id, plan);\n    else doPromote(id, days);\n  }\n  else if (act === \"banner-pick\") {\n    var bf = document.getElementById(\"banner-file\");\n    if (bf) {\n      bf.value = \"\";\n      bf.onchange = function () {\n        var f = bf.files && bf.files[0];\n        if (!f) return;\n        window.__bannerFile = f;\n        var nm = document.getElementById(\"banner-pickname\");\n        var ub = document.getElementById(\"banner-uploadbtn\");\n        if (nm) nm.textContent = \"Chuni hui file: \" + f.name;\n        if (ub) ub.style.display = \"inline-block\";\n      };\n      bf.click();\n    }\n  }\n  else if (act === \"banner-upload\") {\n    var f2 = window.__bannerFile;\n    if (!f2) { toast(\"Pehle banner file chunein\"); return; }\n    uploadBanner(id, f2);\n  }\n  else if (act === \"cover-pick\") {\n    var cf = document.getElementById(\"cover-file\");\n    if (cf) {\n      cf.onchange = function () { uploadCover(id, cf.files && cf.files[0]); };\n      cf.click();\n    }\n  }\n  else if (act === \"promote-go\") { doPromote(id, parseInt(el.getAttribute(\"data-days\"), 10) || 0); }\n  else if (act === \"promo-buy\") { payPromo(id, el.getAttribute(\"data-plan\")); }\n  else if (act === \"payout-open\") { openPayout(); }\n  else if (act === \"upi-save\") { saveUpi(); }\n  else if (act === \"payout-request\") { requestPayout(); }\n  else if (act === \"boot-retry\") { bootScreen(\"Dobara try ho raha hai...\", \"\"); boot(); }\n  else if (act === \"logout\") {\n    token = \"\"; localStorage.removeItem(\"pp_token\"); S.user = null;\n    S.loginStep = \"phone\"; S.loginPhone = \"\"; S.loginName = \"\"; S.devCode = \"\"; S.sdetail = null;\n    S.notifs = []; S.unread = false;\n    if (window.__gPoll) { clearInterval(window.__gPoll); window.__gPoll = null; }\n    stopNotifStream();\n    view.screen = \"home\"; view.nav = \"home\"; view.notif = false; view.dl = false;\n    closeSheet(); render();\n  }\n  else if (act === \"all-open\") {\n    view.allKind = el.getAttribute(\"data-kind\") || \"aapke\";\n    view.screen = \"all\";\n    view.homeScroll = window.scrollY;\n    render();\n  }\n  else if (act === \"all-back\") { view.screen = \"home\"; view.restoreHomeScroll = true; render(); }\n  else if (act === \"new-series\") { newSeriesForm(); }\n  else if (act === \"studio-series\") {\n    view.screen = \"studio-series\"; view.studioSid = id; view.nav = \"studio\"; render();\n    api(\"/studio/series/\" + id).then(function (d) {\n      if (d && d.series) {\n        var ds = d.series;\n        if (ds.coverUrl && ds.coverUrl.charAt(0) === \"/\") ds.coverUrl = SERVER + ds.coverUrl;\n        if (ds.bannerUrl && ds.bannerUrl.charAt(0) === \"/\") ds.bannerUrl = SERVER + ds.bannerUrl;\n        S.sdetail = ds; render();\n      }\n    }).catch(function () {});\n  }\n  else if (act === \"upload-form\") { uploadForm(id); }\n  else if (act === \"ren-ep\") {\n    var rs = S.sdetail && S.sdetail.episodes ? S.sdetail.episodes.find(function (x) { return x.id === id; }) : null;\n    var cur = rs ? rs.title : \"\";\n    var nt = window.prompt(\"Episode ka naya naam likhein\", cur);\n    if (nt === null) return;\n    nt = String(nt).trim();\n    if (!nt) { toast(\"Naam khali nahi ho sakta\"); return; }\n    api(\"/episodes/\" + id + \"/rename\", { method: \"POST\", body: JSON.stringify({ title: nt }) })\n      .then(function (d) {\n        if (!d || !d.ok) throw new Error((d && d.error) || \"Rename fail\");\n        if (S.sdetail && S.sdetail.episodes) {\n          S.sdetail.episodes.forEach(function (e) { if (e.id === id) e.title = nt; });\n        }\n        S.series.forEach(function (sr) { (sr.episodes || []).forEach(function (e) { if (e.id === id) e.title = nt; }); });\n        render();\n        toast(\"Episode ka naam badal gaya\");\n      })\n      .catch(function (e) { toast(e.message || \"Rename fail\"); });\n  }\n  else if (act === \"del-ep\") {\n    if (!confirm(\"Episode delete karein?\")) return;\n    var rowEl = el.closest ? el.closest(\".ep\") : null;\n    try {\n      var dr = await api(\"/episodes/\" + id, { method: \"DELETE\" });\n      if (dr && dr.error) throw new Error(dr.error);\n      if (S.sdetail && S.sdetail.episodes) {\n        S.sdetail.episodes = S.sdetail.episodes.filter(function (e) { return e.id !== id; });\n      }\n      S.series.forEach(function (sr) {\n        if (sr.episodes) sr.episodes = sr.episodes.filter(function (e) { return e.id !== id; });\n      });\n      if (rowEl && rowEl.parentNode) rowEl.parentNode.removeChild(rowEl);\n      else render();\n      toast(\"Episode delete ho gaya\");\n    } catch (err) { toast(err.message || \"Delete fail\"); }\n  }\n});\n\ndocument.addEventListener(\"submit\", function (e) {\n  var f = e.target.closest(\"[data-form]\");\n  if (!f) return;\n  e.preventDefault();\n  var kind = f.getAttribute(\"data-form\");\n\n  if (kind === \"login\" && S.loginStep === \"profile\") {\n    var fp = new FormData(f);\n    var pn = String(fp.get(\"name\") || \"\").trim();\n    var pu = String(fp.get(\"username\") || \"\").trim().replace(/^@/, \"\").toLowerCase();\n    if (!pn) { toast(\"Apna naam likhein\"); return; }\n    if (!/^[a-z0-9_]{3,20}$/.test(pu)) { toast(\"Username 3-20 letters/numbers/_ hona chahiye\"); return; }\n    api(\"/auth/profile\", { method: \"POST\", body: JSON.stringify({ name: pn, username: pu }) })\n      .then(function () { S.loginStep = \"phone\"; return refresh(); })\n      .then(function () { render(); toast(\"Profile ban gayi \\u2014 swagat hai, \" + pn); })\n      .catch(function (err) { toast(err.message || \"Profile save nahi hui\"); });\n    return;\n  }\n  if (kind === \"login\" && (S.loginStep || \"phone\") === \"phone\") {\n    var fi = new FormData(f);\n    var lid = String(fi.get(\"id\") || \"\").replace(/\\D/g, \"\");\n    if (!/^[6-9]\\d{9}$/.test(lid)) { toast(\"10 digit ka sahi mobile number daalein\"); return; }\n    S.loginPhone = lid;\n    api(\"/auth/login-id\", { method: \"POST\", body: JSON.stringify({ id: lid }) })\n      .then(function (d) {\n        token = d.token;\n        localStorage.setItem(\"pp_token\", token);\n        return refresh().then(function () {\n          S.loginStep = \"phone\";\n          render();\n          toast(\"Wapas swagat\" + (d.user && d.user.name ? \", \" + d.user.name : \"\"));\n        });\n      })\n      .catch(function (err) { toast(err.message || \"Login fail\"); });\n    return;\n  }\n  if (kind === \"login\" && S.loginStep === \"attach\") {\n    var fa = new FormData(f);\n    var ap = String(fa.get(\"phone\") || \"\").replace(/\\D/g, \"\");\n    if (!/^[6-9]\\d{9}$/.test(ap)) { toast(\"10 digit ka sahi mobile number daalein\"); return; }\n    S.loginPhone = ap;\n    api(\"/auth/otp/request\", { method: \"POST\", body: JSON.stringify({ phone: ap }) })\n      .then(function (d) {\n        S.loginStep = \"attach-otp\";\n        S.devCode = d && d.dev ? (d.code || \"\") : \"\";\n        toast(d && d.dev ? \"Dev mode: OTP screen par dikh raha hai\" : \"OTP bhej diya\");\n        render();\n      })\n      .catch(function (err) { toast(err.message || \"OTP nahi bheja ja saka\"); });\n    return;\n  }\n  if (kind === \"login\" && S.loginStep === \"attach-otp\") {\n    var fa2 = new FormData(f);\n    var ao = String(fa2.get(\"otp\") || \"\").replace(/\\D/g, \"\");\n    if (ao.length !== 6) { toast(\"6 digit OTP daalein\"); return; }\n    api(\"/auth/attach-phone\", { method: \"POST\", body: JSON.stringify({ phone: S.loginPhone, code: ao }) })\n      .then(function (d) {\n        S.loginStep = \"phone\"; S.devCode = \"\";\n        return refresh().then(function () { render(); toast(\"Mobile number add ho gaya\"); });\n      })\n      .catch(function (err) { toast(err.message || \"OTP verify fail\"); });\n    return;\n  }\n  if (kind === \"login\" && (S.loginStep || \"phone\") === \"name\") {\n    var fsn = new FormData(f);\n    var nm = String(fsn.get(\"name\") || \"\").trim();\n    if (!nm) { toast(\"Apna naam likhein\"); return; }\n    S.loginName = nm;\n    api(\"/auth/signup\", { method: \"POST\", body: JSON.stringify({ phone: S.loginPhone, name: nm }) })\n      .then(function (d) {\n        token = d.token;\n        localStorage.setItem(\"pp_token\", token);\n        S.loginStep = \"phone\"; S.devCode = \"\";\n        return refresh().then(function () { render(); toast(\"Account ban gaya \\u2014 swagat hai, \" + nm); });\n      })\n      .catch(function (err) { toast(err.message || \"Account nahi bana\"); });\n    return;\n  }\n  if (kind === \"login\" && (S.loginStep || \"phone\") === \"otp\") {\n    var fo = new FormData(f);\n    var otp = String(fo.get(\"otp\") || \"\").replace(/\\D/g, \"\");\n    if (otp.length !== 6) { toast(\"6 digit OTP daalein\"); return; }\n    api(\"/auth/otp/verify\", { method: \"POST\", body: JSON.stringify({ phone: S.loginPhone, code: otp }) })\n      .then(function (d) {\n        if (d && d.needsName) {\n          S.loginStep = \"name\";\n          S.devCode = \"\";\n          render();\n          toast(\"OTP sahi hai \\u2014 ab naam likhein\");\n          return null;\n        }\n        token = d.token;\n        localStorage.setItem(\"pp_token\", token);\n        S.loginStep = \"phone\"; S.devCode = \"\";\n        return refresh();\n      })\n      .then(function (r) { if (r !== null) render(); })\n      .catch(function (err) { toast(err.message || \"OTP verify fail\"); });\n    return;\n  }\n  if (kind === \"login\") {\n    var fd = new FormData(f);\n    var name = String(fd.get(\"name\") || \"\").trim();\n    var phone = String(fd.get(\"phone\") || \"\").replace(/\\D/g, \"\");\n    if (!/^[6-9]\\d{9}$/.test(phone)) { toast(\"10 digit ka sahi mobile number daalein\"); return; }\n    S.loginName = name; S.loginPhone = phone;\n    api(\"/auth/phone-check\", { method: \"POST\", body: JSON.stringify({ phone: phone }) })\n      .then(function (c) {\n        if (c && c.exists) {\n          return api(\"/auth/quick-login\", { method: \"POST\", body: JSON.stringify({ phone: phone }) })\n            .then(function (d) {\n              token = d.token;\n              localStorage.setItem(\"pp_token\", token);\n              S.loginStep = \"phone\"; S.devCode = \"\";\n              return refresh().then(function () {\n                render();\n                toast(\"Wapas swagat\" + (d.user && d.user.name ? \", \" + d.user.name : \"\"));\n              });\n            });\n        }\n        return api(\"/auth/otp/request\", { method: \"POST\", body: JSON.stringify({ phone: phone }) })\n          .then(function (d) {\n            S.loginStep = \"otp\";\n            S.devCode = d && d.dev ? (d.code || \"\") : \"\";\n            toast(d && d.dev ? \"Dev mode: OTP screen par dikh raha hai\" : \"OTP bhej diya\");\n            render();\n          });\n      })\n      .catch(function (err) { if (err && err.message !== \"__need_name\") toast(err.message || \"Login fail\"); });\n    return;\n    api(\"/auth/login\", { method: \"POST\", body: JSON.stringify({ name: name, phone: phone }) })\n      .then(function (d) {\n        token = d.token;\n        localStorage.setItem(\"pp_token\", token);\n        return refresh();\n      })\n      .then(function () { render(); })\n      .catch(function (err) {\n        toast(err.message || \"Login fail\");\n        var nEl = f.querySelector('input[name=\"name\"]');\n        var pEl = f.querySelector('input[name=\"phone\"]');\n        if (nEl) nEl.value = name;\n        if (pEl) pEl.value = phone;\n      });\n  } else if (kind === \"new-series\") {\n    createSeries(f);\n  } else if (kind === \"upload\") {\n    uploadEpisode(f);\n  }\n});\n\n/* ---------- boot ---------- */\nfunction skeletonHome() {\n  var cards = \"\";\n  for (var i = 0; i < 6; i++) {\n    cards += '<div class=\"sk-card\"><div class=\"sk sk-img\"></div><div class=\"sk sk-line w70\"></div><div class=\"sk sk-line w45\"></div></div>';\n  }\n  var rows = \"\";\n  for (var j = 0; j < 3; j++) {\n    rows += '<div class=\"sk-row\"><div class=\"sk sk-thumb\"></div><div style=\"flex:1\"><div class=\"sk sk-line w60\"></div><div class=\"sk sk-line w35\"></div></div></div>';\n  }\n  return '<div class=\"sk-wrap\">' +\n    '<div class=\"sk-head\"><div class=\"sk sk-logo\"></div><div class=\"sk sk-pill\"></div><div class=\"sk sk-pill\"></div><div class=\"sk sk-ava\"></div></div>' +\n    '<div class=\"sk sk-banner\"></div>' +\n    '<div class=\"sk-chips\"><div class=\"sk sk-chip\"></div><div class=\"sk sk-chip\"></div><div class=\"sk sk-chip\"></div><div class=\"sk sk-chip\"></div></div>' +\n    '<div class=\"sk-t\"></div>' +\n    '<div class=\"sk-grid\">' + cards + '</div>' +\n    '<div class=\"sk-t\"></div>' +\n    rows +\n  '</div>';\n}\n\nfunction animLogo() {\n  var word = \"PocketPro\";\n  var out = '<div class=\"boot-logo anim-logo\"><img src=\"' + LOGO_SRC + '\" class=\"boot-img\" alt=\"\">';\n  for (var i = 0; i < word.length; i++) {\n    var ch = word.charAt(i);\n    var dx = (i % 2 === 0 ? -1 : 1) * (18 + (i * 7) % 26);\n    var dy = (i % 3 === 0 ? -1 : 1) * (14 + (i * 5) % 18);\n    var rot = ((i % 5) - 2) * 12;\n    out += '<span class=\"wl' + (i >= 6 ? ' pp' : '') + '\" style=\"--dx:' + dx + 'px;--dy:' + dy + 'px;--r:' + rot + 'deg;--d:' + (i * 0.09) + 's\">' + ch + '</span>';\n  }\n  out += '</div>';\n  return out;\n}\n\nfunction bootScreen(msg, sub) {\n  document.getElementById(\"app\").innerHTML =\n    '<div class=\"boot-sk\">' +\n      '<div class=\"boot-top\">' +\n        animLogo() +\n      '</div>' +\n      skeletonHome() +\n    '</div>';\n}\n\nfunction bootScreenOld(msg, sub) {\n  document.getElementById(\"app\").innerHTML =\n    '<div class=\"boot\">' +\n      '<div class=\"boot-logo\"><img src=\"' + LOGO_SRC + '\" class=\"boot-img\" alt=\"\">Pocket<span>Pro</span></div>' +\n      '<div class=\"ldr\"><span></span><span></span><span></span><span></span><span></span></div>' +\n      '<div class=\"boot-msg\">' + esc(msg) + '</div>' +\n      '<div class=\"boot-sub\">' + esc(sub || \"\") + '</div>' +\n    '</div>';\n}\n\nfunction bootError(msg) {\n  document.getElementById(\"app\").innerHTML =\n    '<div class=\"boot\">' +\n      '<div class=\"boot-logo\"><img src=\"' + LOGO_SRC + '\" class=\"boot-img\" alt=\"\">Pocket<span>Pro</span></div>' +\n      '<div class=\"boot-msg\" style=\"color:#f87171\">Server se connect nahi hua</div>' +\n      '<div class=\"boot-sub\">' + esc(msg) + '</div>' +\n      '<div class=\"boot-sub\" style=\"opacity:.7;font-size:11px\">' + esc(SERVER) + '</div>' +\n      '<button class=\"btn\" style=\"max-width:240px\" data-act=\"boot-retry\">Dobara try karein</button>' +\n    '</div>';\n}\n\nasync function boot() {\n  for (var i = 0; i < 4; i++) {\n    try {\n      await refresh();\n      render();\n      startNotifStream();\n      checkUpdate();\n      return;\n    } catch (e) {\n      if (i === 3) {\n        var cached = null;\n        try { cached = JSON.parse(localStorage.getItem(\"pp_boot\") || \"null\"); } catch (e3) {}\n        if (cached && cached.series) {\n          S.user = cached.user;\n          S.series = cached.series || [];\n          S.packs = cached.packs || [];\n          S.offline = true;\n          render();\n          toast(\"Offline mode \\u2014 internet nahi mila\");\n          return;\n        }\n        bootError(e.message);\n        return;\n      }\n      bootScreen(\"Server jaag raha hai...\", \"Free server so gaya hai to 30-60 second lagte hain. Koshish \" + (i + 2) + \"/4\");\n      await new Promise(function (r) { setTimeout(r, 12000); });\n    }\n  }\n}\n\n/* pehle skeleton paint ho, phir boot — warna sync native HTTP UI block kar deta hai */\n(function () {\n  var started = false;\n  function kick() {\n    if (started) return;\n    started = true;\n    setTimeout(function () { try { boot(); } catch (e) { showFatal(e && e.message ? e.message : e); } }, 120);\n  }\n  if (document.readyState === \"complete\") kick();\n  else window.addEventListener(\"load\", kick);\n  setTimeout(kick, 400);\n})();\n"]
};

/* ---------- module wrappers (source kept identical to lib/) ---------- */
const __mod = {};
function defineModule(name, fn) {
  const m = { exports: {} };
  fn(m, m.exports, require);
  __mod[name] = m.exports;
  return m.exports;
}

defineModule("store", function (module, exports, require) {
"use strict";
/* Tiny JSON store with atomic file writes + optional Postgres (Neon) persistence.
   DATABASE_URL set ho to poora db ek jsonb row me save hota hai. */
const fs = require("fs");
const path = require("path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const EMPTY = { users: [], series: [], episodes: [], unlocks: [], ledger: [], events: [], payouts: [], orders: [], adTokens: [], notifications: [], likes: [] };

const PG_URL = process.env.DATABASE_URL || "";
let pool = null;
const pgState = { connected: false, lastError: null, lastSaveAt: 0, lastLoadAt: 0 };

if (PG_URL) {
  try {
    const { Pool } = require("pg");
    pool = new Pool({
      connectionString: PG_URL,
      ssl: PG_URL.indexOf("localhost") > -1 ? false : { rejectUnauthorized: false },
      max: 3
    });
    pool.on("error", function (e) { pgState.lastError = e.message; });
  } catch (e) {
    console.error("store: pg module nahi mila —", e.message);
  }
}

let db = null;
let timer = null;

function load() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (e) {
    db = JSON.parse(JSON.stringify(EMPTY));
  }
  Object.keys(EMPTY).forEach(function (k) { if (!Array.isArray(db[k])) db[k] = []; });
  return db;
}

function get() { if (!db) load(); return db; }

function applyData(src) {
  if (!db) db = JSON.parse(JSON.stringify(EMPTY));
  Object.keys(EMPTY).forEach(function (k) { db[k] = Array.isArray(src[k]) ? src[k] : []; });
  Object.keys(src).forEach(function (k) { if (!(k in EMPTY)) db[k] = src[k]; });
}

async function pgSave() {
  if (!pool || !db) return;
  await pool.query(
    "INSERT INTO app_state (id, data, updated_at) VALUES (1, $1::jsonb, now()) " +
    "ON CONFLICT (id) DO UPDATE SET data = $1::jsonb, updated_at = now()",
    [JSON.stringify(db)]
  );
  pgState.lastSaveAt = Date.now();
  pgState.lastError = null;
}

async function init() {
  if (!db) load();
  if (!pool) return db;
  try {
    await pool.query("CREATE TABLE IF NOT EXISTS app_state (id int primary key, data jsonb not null, updated_at timestamptz default now())");
    const r = await pool.query("SELECT data FROM app_state WHERE id = 1");
    if (r.rows[0] && r.rows[0].data) {
      applyData(r.rows[0].data);
      pgState.connected = true;
      pgState.lastLoadAt = Date.now();
      console.log("store: Postgres se data load hua (users: " + db.users.length + ", series: " + db.series.length + ")");
    } else {
      await pgSave();
      pgState.connected = true;
      console.log("store: Postgres me naya state bana");
    }
  } catch (e) {
    pgState.connected = false;
    pgState.lastError = e.message;
    console.error("store: Postgres load fail —", e.message);
  }
  return db;
}

function flush() {
  if (!db) return;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = DB_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
    fs.renameSync(tmp, DB_FILE);
  } catch (e) {}
  if (pool) pgSave().catch(function (e) { pgState.lastError = e.message; console.error("store: Postgres save fail —", e.message); });
}

function save() {
  if (timer) return;
  timer = setTimeout(function () { timer = null; flush(); }, 25);
  if (timer.unref) timer.unref();
}

function id(prefix) { return prefix + Math.random().toString(36).slice(2, 10); }

async function pgInfo() {
  if (!pool) return { mode: "file" };
  try {
    const r = await pool.query("SELECT data, updated_at FROM app_state WHERE id = 1");
    const row = r.rows[0];
    return {
      mode: "postgres", connected: pgState.connected,
      lastError: pgState.lastError,
      updatedAt: row ? row.updated_at : null,
      users: row ? (row.data.users || []).length : 0,
      series: row ? (row.data.series || []).length : 0,
      episodes: row ? (row.data.episodes || []).length : 0
    };
  } catch (e) {
    return { mode: "postgres", connected: pgState.connected, error: e.message };
  }
}

process.on("exit", function () { try { flush(); } catch (e) {} });
process.on("SIGINT", function () { try { flush(); } catch (e) {} process.exit(0); });
process.on("SIGTERM", function () { try { flush(); } catch (e) {} process.exit(0); });

module.exports = {
  get: get, save: save, flush: flush, id: id, init: init,
  pgInfo: pgInfo, pgState: pgState, DATA_DIR: DATA_DIR, pg: !!pool
};

});

defineModule("storage", function (module, exports, require) {
"use strict";
/* Storage: S3-compatible object storage (Cloudflare R2 / AWS S3 / Backblaze B2)
   when S3_BUCKET is set, otherwise a local folder so the demo runs with zero config. */
const fs = require("fs");
const path = require("path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const MEDIA_DIR = path.join(DATA_DIR, "media");

const BUCKET = process.env.S3_BUCKET || "";
const mode = BUCKET ? "s3" : "local";

let s3 = null, signer = null, PutObjectCommand = null, GetObjectCommand = null, HeadObjectCommand = null;
if (mode === "s3") {
  const { S3Client } = require("@aws-sdk/client-s3");
  const presign = require("@aws-sdk/s3-request-presigner");
  ({ PutObjectCommand, GetObjectCommand, HeadObjectCommand } = require("@aws-sdk/client-s3"));
  signer = presign.getSignedUrl;
  s3 = new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY
    }
  });
}

function localPath(key) {
  const safe = String(key).replace(/[^a-zA-Z0-9._/-]/g, "");
  return path.join(MEDIA_DIR, safe);
}

function putFile(key, buffer) {
  const p = localPath(key);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, buffer);
}

function readFile(key) {
  return fs.readFileSync(localPath(key));
}

function exists(key) {
  return fs.existsSync(localPath(key));
}

async function presignPut(key, contentType) {
  return signer(s3, new PutObjectCommand({
    Bucket: BUCKET, Key: key, ContentType: contentType || "application/octet-stream"
  }), { expiresIn: 900 });
}

async function presignGet(key) {
  return signer(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), { expiresIn: 3600 });
}

async function headObject(key) {
  return s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
}

async function getStream(key, range) {
  const params = { Bucket: BUCKET, Key: key };
  if (range) params.Range = range;
  return s3.send(new GetObjectCommand(params));
}

async function putBuffer(key, buffer, contentType) {
  if (mode === "s3") {
    await s3.send(new PutObjectCommand({
      Bucket: BUCKET, Key: key, Body: buffer,
      ContentType: contentType || "application/octet-stream"
    }));
  } else {
    putFile(key, buffer);
  }
}

module.exports = {
  mode, putFile, readFile, exists, presignPut, presignGet, putBuffer, getStream, headObject,
  MEDIA_DIR, BUCKET
};

});

defineModule("seed", function (module, exports, require) {
"use strict";
/* Demo catalogue: seeded on first boot so the app is not empty.
   These episodes are "demo" — the client synthesises a short clip locally,
   no audio file is stored for them. */

const DEFS = [
  { title: "Raat ki Aakhri Train", genre: "Thriller", c1: "#2b1a4d", c2: "#6d1b3b", freeCount: 2, price: 25,
    desc: "Ek veeran station, ek gumnaam sawari aur wo aakhri train jo kabhi time se nahi chalti.",
    eps: ["Station No. 9", "Wo Awaaz", "Band Kamra", "Aakhri Station", "Subah ki Roshni"] },
  { title: "Dil ka Hisaab", genre: "Romance", c1: "#7a1f4d", c2: "#c2410c", freeCount: 2, price: 20,
    desc: "Do log, ek purana diary aur woh hisaab jo barso baad bhi barabar nahi hua.",
    eps: ["Purani Diary", "Doosri Baar", "Shaadi ka Card", "Wo Chitthi"] },
  { title: "Chai Wale ki Kahani", genre: "Motivational", c1: "#1f4d3a", c2: "#0f766e", freeCount: 99, price: 0,
    desc: "Ek chhoti si chai ki dukaan se shuru hua safar — roz ek kadam, bina rukey.",
    eps: ["Pehla Din", "Do Sau Rupaye", "Grahak ka Sabak", "Naya Board"] },
  { title: "Kaala Jaadu", genre: "Horror", c1: "#1a1a3d", c2: "#4c1d95", freeCount: 1, price: 30,
    desc: "Gaon ke bahar wala mandir raat me jaagta hai. Aur usne tumhara naam sun liya hai.",
    eps: ["Mandir ke peeche", "Teesri Raat", "Pujari ka Raaz", "Jo Lauta Nahi"] },
  { title: "Office ka Chaalbaaz", genre: "Comedy", c1: "#3f3a12", c2: "#b45309", freeCount: 1, price: 15,
    desc: "Boss se bachne ke nuskhe, printer ki jaan aur Monday ki dushmani.",
    eps: ["Monday Morning", "Printer ki Jaan", "Appraisal Season"] }
];

function ensure(db, store) {
  if (db.series.length) return;
  const now = Date.now();
  DEFS.forEach(function (d, si) {
    const sid = "seed" + (si + 1);
    db.series.push({
      id: sid, userId: "seed", creatorName: "PocketPro Originals",
      title: d.title, genre: d.genre, desc: d.desc, c1: d.c1, c2: d.c2,
      createdAt: now - (si + 1) * 86400000
    });
    d.eps.forEach(function (t, ei) {
      const free = ei < d.freeCount;
      db.episodes.push({
        id: sid + "_e" + (ei + 1), seriesId: sid,
        title: "Ep " + (ei + 1) + " — " + t,
        free: free, price: free ? 0 : d.price, dur: 45,
        key: null, mime: "audio/wav", demo: true, status: "published",
        plays: Math.floor(Math.random() * 400), createdAt: now - (d.eps.length - ei) * 3600000
      });
    });
  });
  store.save();
  store.flush();
}

module.exports = { ensure: ensure };

});

const store = __mod.store;
const storage = __mod.storage;
const seed = __mod.seed;

/* ---------- app ---------- */
const express = require("express");
const crypto = require("crypto");

/* --- load .env if present (no extra dependency) --- */
(function loadEnv() {
  const f = path.join(__dirname, ".env");
  if (!fs.existsSync(f)) return;
  fs.readFileSync(f, "utf8").split("\n").forEach(function (line) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });
})();

const app = express();

/* CORS — APK local shell (file://) se API calls ke liye */
app.use(function (req, res, next) {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.set("Access-Control-Max-Age", "86400");
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});
const PORT = process.env.PORT || 8080;
const BASE_URL = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || "https://pocketpro-api.onrender.com";
const DAY = 86400000;
const FREE_PER_DAY = Number(process.env.FREE_PER_DAY || 0);   // free tokens band — ab ad se unlock
const START_COINS = Number(process.env.START_COINS || 0);   // naye users 0 coins se shuru
const PACKS = [
  { id: "p1", coins: 100, price: 49 },
  { id: "p2", coins: 300, price: 129 },
  { id: "p3", coins: 1000, price: 399 }
];

/* --- promotion plans (paid) --- */
const CATS = [
  { id: "ent", name: "Entertainment", subs: ["Romance", "Drama", "Fantasy", "Horror", "Thriller", "Action", "Billionaire", "Revenge", "Werewolf", "Mystery", "Stories", "Love", "Shayari", "Comedy"] },
  { id: "gyan", name: "Gyan", subs: ["Motivation", "Podcast", "Education", "Business", "News"] },
  { id: "bhakti", name: "Bhakti", subs: ["Bhajan", "Katha", "Mantra", "Spiritual"] }
];

function catById(id) { return CATS.filter(function (c) { return c.id === id; })[0] || CATS[0]; }
function catForGenre(genre) {
  const g = String(genre || "").toLowerCase();
  if (["bhajan", "katha", "mantra", "spiritual", "devotional"].indexOf(g) > -1) return "bhakti";
  if (["motivation", "motivational", "podcast", "education", "business", "news"].indexOf(g) > -1) return "gyan";
  return "ent";
}
function normalizeGenre(genre, cat) {
  const c = catById(cat);
  const g = String(genre || "").trim();
  const hit = c.subs.filter(function (x) { return x.toLowerCase() === g.toLowerCase(); })[0];
  if (hit) return hit;
  const any = CATS.map(function (x) { return x.subs; }).reduce(function (a, b) { return a.concat(b); }, [])
    .filter(function (x) { return x.toLowerCase() === g.toLowerCase(); })[0];
  return any || c.subs[0];
}

const PROMO_PLANS = [
  { id: "pr7", days: 7, price: 99 },
  { id: "pr15", days: 15, price: 179 },
  { id: "pr30", days: 30, price: 299 }
];

/* --- creator economy --- */
const CREATOR_SHARE = Number(process.env.CREATOR_SHARE || 0.6);      // 60% creator
const COIN_VALUE_INR = Number(process.env.COIN_VALUE_INR || 0.5);    // 1 coin = ₹0.50
const PAY_RATE_PER_1000_MIN = Number(process.env.PAY_RATE_PER_1000_MIN || 10);  // ₹10 / 1000 min
const MIN_LISTEN_MIN = Number(process.env.MIN_LISTEN_MIN || 1000);   // 1000 min = ₹10
const PLAY_COUNT_SEC = 30;                                           // play tabhi jab 30s suna
const MIN_PAYOUT_INR = Number(process.env.MIN_PAYOUT_INR || 100);    // min ₹100
const ADMIN_KEY = process.env.ADMIN_KEY || "";
const ADMIN_PHONES = String(process.env.ADMIN_PHONES || "")
  .split(",").map(function (x) { return x.replace(/\D/g, "").slice(-10); })
  .filter(function (x) { return x.length === 10; });

function isAdminUser(u) {
  return !!(u && u.phone && ADMIN_PHONES.indexOf(u.phone) > -1);
}

/* --- Razorpay (payments) --- */
const RZP_ID = process.env.RAZORPAY_KEY_ID || "";
const RZP_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const RZP_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "";
const RZP_BASE = process.env.RAZORPAY_API_BASE || "https://api.razorpay.com/v1";
const paymentsOn = !!(RZP_ID && RZP_SECRET);

/* --- reward ads: sirf episode unlock (coins wala system hata diya) --- */
const AD_SECONDS = Number(process.env.AD_SECONDS || 15);
const AD_UNLOCK_PER_DAY = Number(process.env.AD_UNLOCK_PER_DAY || 1);
const AD_UNLOCK_HOURS = Number(process.env.AD_UNLOCK_HOURS || 24);

/* --- daily 7-day streak --- */
const STREAK_REWARDS = String(process.env.STREAK_REWARDS || "2,3,5,8,12,15,25")
  .split(",").map(function (x) { return Number(x) || 0; });

function dayStr(offset) {
  return new Date(Date.now() + (offset || 0) * 86400000).toISOString().slice(0, 10);
}

function streakState(u) {
  const today = dayStr(0), yest = dayStr(-1);
  const last = u.streakLast || "";
  const done = u.streakCount || 0;
  const claimedToday = last === today;
  let nextDay;
  if (claimedToday) nextDay = done;
  else if (last === yest) nextDay = (done % 7) + 1;
  else nextDay = 1;
  return {
    totalDays: STREAK_REWARDS.length,
    day: nextDay,
    claimedToday: claimedToday,
    claimedCoins: claimedToday ? (u.streakLastCoins || 0) : 0,
    streak: claimedToday ? done : (last === yest ? done : 0)
  };
}

function adUnlockState(u) {
  const today = new Date().toISOString().slice(0, 10);
  if (u.adUnlockDay !== today) { u.adUnlockDay = today; u.adUnlockCount = 0; }
  const used = u.adUnlockCount || 0;
  return {
    unlockPerDay: AD_UNLOCK_PER_DAY, unlockUsed: used,
    unlockLeft: Math.max(0, AD_UNLOCK_PER_DAY - used),
    unlockHours: AD_UNLOCK_HOURS, unlockSeconds: AD_SECONDS
  };
}

function logEvent(o) {
  db.events.push(Object.assign({ id: store.id("ev"), at: Date.now() }, o));
  if (db.events.length > 20000) db.events = db.events.slice(-15000);
}

/* creator ka pura hisaab: plays, unlocks, earning, wallet */
function creatorStats(user) {
  const mySeries = db.series.filter(function (s) { return s.userId === user.id; });
  const ids = mySeries.map(function (s) { return s.id; });
  const myEps = db.episodes.filter(function (e) { return ids.indexOf(e.seriesId) > -1; });
  const epIds = myEps.map(function (e) { return e.id; });

  const unlockRows = db.ledger.filter(function (l) {
    return l.kind === "coins" && l.episodeId && epIds.indexOf(l.episodeId) > -1;
  });
  const adUnlockRows = db.ledger.filter(function (l) {
    return l.kind === "ad_unlock" && l.episodeId && epIds.indexOf(l.episodeId) > -1;
  });
  const grossCoins = unlockRows.reduce(function (a, l) { return a + (l.coins || 0); }, 0);
  const earnCoins = 0; // coins se kamai band — creators ko sirf listening time se paisa milta hai

  const playsOf = function (id) {
    const e = myEps.find(function (x) { return x.id === id; });
    return e ? (e.plays || 0) : 0;
  };
  const unlocksOf = function (id) {
    return unlockRows.filter(function (l) { return l.episodeId === id; }).length;
  };
  const coinsOf = function (id) {
    return unlockRows.filter(function (l) { return l.episodeId === id; })
      .reduce(function (a, l) { return a + (l.coins || 0); }, 0);
  };

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - i);
    const end = start.getTime() + 86400000;
    const st = start.getTime();
    days.push({
      date: start.toISOString().slice(0, 10),
      label: String(start.getDate()),
      plays: db.events.filter(function (e) {
        return e.type === "play" && epIds.indexOf(e.episodeId) > -1 && e.at >= st && e.at < end;
      }).length,
      unlocks: unlockRows.filter(function (l) { return l.at >= st && l.at < end; }).length
    });
  }

  const myPayouts = db.payouts.filter(function (p) { return p.userId === user.id; });
  const paidCoins = myPayouts.filter(function (p) { return p.status === "paid"; })
    .reduce(function (a, p) { return a + p.coins; }, 0);
  const pendingCoins = myPayouts.filter(function (p) { return p.status === "requested"; })
    .reduce(function (a, p) { return a + p.coins; }, 0);

  const listenSec = myEps.reduce(function (a, e) { return a + (e.listenSec || 0); }, 0);
  const listenMin = Math.floor(listenSec / 60);
  const timeInr = listenMin >= MIN_LISTEN_MIN
    ? Math.round((listenMin / 1000) * PAY_RATE_PER_1000_MIN)
    : 0;

  return {
    totals: {
      plays: myEps.reduce(function (a, e) { return a + (e.plays || 0); }, 0),
      listenMinutes: listenMin,
      listenSec: listenSec,
      timeInr: timeInr,
      unlocks: unlockRows.length,
      adUnlocks: adUnlockRows.length,
      grossCoins: grossCoins,
      earnCoins: earnCoins,
      earnInr: Math.round(earnCoins * COIN_VALUE_INR)
    },
    wallet: {
      upi: user.upi || "",
      listenMinutes: listenMin,
      timeInr: timeInr,
      ratePer1000: PAY_RATE_PER_1000_MIN,
      minListenMin: MIN_LISTEN_MIN,
      timeEligible: listenMin >= MIN_LISTEN_MIN,
      earnedCoins: earnCoins,
      earnedInr: Math.round(earnCoins * COIN_VALUE_INR),
      paidCoins: paidCoins,
      pendingCoins: pendingCoins,
      availableCoins: Math.max(0, earnCoins - paidCoins - pendingCoins),
      availableInr: Math.max(0, Math.round(timeInr - (paidCoins + pendingCoins) * COIN_VALUE_INR)),
      minPayoutInr: MIN_PAYOUT_INR,
      coinValueInr: COIN_VALUE_INR,
      sharePct: Math.round(CREATOR_SHARE * 100)
    },
    days: days,
    series: mySeries.map(function (s) {
      const eps = myEps.filter(function (e) { return e.seriesId === s.id; });
      return {
        id: s.id, title: s.title,
        plays: eps.reduce(function (a, e) { return a + (e.plays || 0); }, 0),
        unlocks: eps.reduce(function (a, e) { return a + unlocksOf(e.id); }, 0),
        earnCoins: Math.round(eps.reduce(function (a, e) { return a + coinsOf(e.id); }, 0) * CREATOR_SHARE)
      };
    }),
    episodes: myEps.map(function (e) {
      const s = mySeries.find(function (x) { return x.id === e.seriesId; });
      return {
        id: e.id, title: e.title, seriesTitle: s ? s.title : "",
        plays: e.plays || 0, unlocks: unlocksOf(e.id),
        earnCoins: Math.round(coinsOf(e.id) * CREATOR_SHARE)
      };
    }),
    payouts: myPayouts.slice().reverse().map(function (p) {
      return { id: p.id, coins: p.coins, inr: p.inr, status: p.status, at: p.at, paidAt: p.paidAt || 0, upi: p.upi };
    })
  };
}

const db = store.get();

app.use(express.json({
  limit: "1mb",
  verify: function (req, res, buf) { req.rawBody = buf; }
}));
app.get(["/", "/index.html", "/style.css", "/app.js"], function (req, res) {
  const key = req.path === "/" ? "/index.html" : req.path;
  const a = ASSETS[key];
  if (!a) return res.status(404).send("Not found");
  res.set("Content-Type", a[0]);
  res.set("Cache-Control", "public, max-age=300");
  res.send(a[1]);
});

/* ---------- helpers ---------- */
function authUser(req) {
  const h = String(req.headers.authorization || "");
  const t = h.replace(/^Bearer\s+/i, "").trim();
  if (!t) return null;
  return db.users.find(function (u) { return u.token === t; }) || null;
}
const seenMemo = new Map();

function touchUser(u) {
  if (!u) return;
  const now = Date.now();
  u.lastSeenAt = now;
  const last = seenMemo.get(u.id) || 0;
  if (now - last > 20 * 60 * 1000) {
    seenMemo.set(u.id, now);
    db.events.push({ id: store.id("e"), type: "seen", userId: u.id, at: now });
    if (db.events.length > 6000) db.events = db.events.slice(-4000);
  }
}

app.post("/api/ping", requireUser, function (req, res) {
  touchUser(req.user);
  store.save();
  res.json({ ok: true, t: Date.now() });
});

function requireUser(req, res, next) {
  const u = authUser(req);
  if (!u) return res.status(401).json({ error: "Pehle login karein" });
  try { touchUser(u); } catch (e) {}
  ensureDaily(u);
  req.user = u;
  next();
}
function ensureDaily(u) {
  if (Date.now() - (u.freeResetAt || 0) >= DAY) {
    u.freeUsed = 0;
    u.freeResetAt = Date.now();
    store.save();
  }
}
function publicUser(u) {
  const owned = {};
  db.unlocks.filter(function (x) { return x.userId === u.id; }).forEach(function (x) {
    owned[x.episodeId] = x.exp || 0;
  });
  return {
    id: u.id, name: u.name, phone: u.phone || "", username: u.username || "", coins: u.coins,
    isAdmin: isAdminUser(u),
    freeUsed: u.freeUsed, freeLeft: Math.max(0, FREE_PER_DAY - u.freeUsed),
    freePerDay: FREE_PER_DAY, owned: owned,
    paidCount: db.ledger.filter(function (l) { return l.userId === u.id && l.kind === "coins"; }).length
  };
}
function isUnlocked(u, ep) {
  if (ep.free) return true;
  if (!u) return false;
  const x = db.unlocks.find(function (k) { return k.userId === u.id && k.episodeId === ep.id; });
  if (!x) return false;
  return !x.exp || Date.now() < x.exp;
}
function mediaUrl(ep) { return "/media/" + ep.id; }
function seriesView(s, u) {
  const owner = db.users.find(function (x) { return x.id === s.userId; });
  return {
    id: s.id, title: s.title, genre: s.genre, cat: s.cat || catForGenre(s.genre), desc: s.desc, c1: s.c1, c2: s.c2,
    creator: s.creatorName || (owner ? owner.name : "PocketPro Originals"),
    creatorId: s.userId, mine: !!(u && s.userId === u.id),
    status: s.status || "approved",
    createdAt: s.createdAt || 0,
    coverUrl: s.hasCover ? ("/cover/" + s.id) : "",
    bannerUrl: s.hasBanner ? ("/banner/" + s.id) : "",
    sliderBanner: s.hasPromoBanner ? ("/promobanner/" + s.id) : "",
    likes: db.likes.filter(function (l) { return l.type === "series" && l.id === s.id; }).length,
    liked: !!(u && db.likes.some(function (l) { return l.userId === u.id && l.type === "series" && l.id === s.id; })),
    promoted: !!(s.promoted && (!s.promotedUntil || s.promotedUntil > Date.now())),
    placement: s.placement || "both",
    inSlider: (s.placement || "both") === "slider" || (s.placement || "both") === "both",
    inHome: (s.placement || "both") === "home" || (s.placement || "both") === "both",
    promotedUntil: s.promotedUntil || 0,
    promotedBy: s.promotedBy || "",
    episodes: db.episodes
      .filter(function (e) {
        if (e.seriesId !== s.id) return false;
        return e.status === "published";
      })
      .sort(function (a, b) { return a.createdAt - b.createdAt; })
      .map(function (e) {
        return {
          id: e.id, title: e.title, free: !!e.free, price: e.price,
          dur: e.dur || 0, demo: !!e.demo, plays: e.plays || 0,
          status: e.status || "published",
          likes: db.likes.filter(function (l) { return l.type === "episode" && l.id === e.id; }).length,
          liked: !!(u && db.likes.some(function (l) { return l.userId === u.id && l.type === "episode" && l.id === e.id; })),
          audioUrl: e.demo ? null : mediaUrl(e),
          unlocked: isUnlocked(u, e)
        };
      })
  };
}

/* ---------- auth ---------- */
/* ---------- OTP login ---------- */
const OTP_TTL_MS = 5 * 60 * 1000;
const otpStore = new Map();

function otpKey(phone) { return "otp:" + phone; }

async function sendOtpSms(phone, code) {
  const provider = String(process.env.OTP_PROVIDER || "").toLowerCase();
  const out = { sent: false, provider: provider || "(none)", status: 0, body: "" };
  try {
    if (provider === "fast2sms" && process.env.FAST2SMS_KEY) {
      const r = await fetch("https://www.fast2sms.com/dev/bulkV2?authorization=" + encodeURIComponent(process.env.FAST2SMS_KEY) +
        "&route=otp&variables_values=" + encodeURIComponent(code) + "&numbers=" + encodeURIComponent(phone), { method: "GET" });
      out.status = r.status;
      out.body = (await r.text()).slice(0, 200);
      out.sent = r.ok && /"return"\s*:\s*true/i.test(out.body);
      return out;
    }
    if (provider === "msg91" && process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) {
      const u = "https://control.msg91.com/api/v5/otp?template_id=" + encodeURIComponent(process.env.MSG91_TEMPLATE_ID) +
        "&mobile=91" + encodeURIComponent(phone) + "&otp=" + encodeURIComponent(code) +
        (process.env.MSG91_SENDER_ID ? "&sender=" + encodeURIComponent(process.env.MSG91_SENDER_ID) : "");
      const r = await fetch(u, { headers: { authkey: process.env.MSG91_AUTH_KEY, "Content-Type": "application/json" } });
      out.status = r.status;
      out.body = (await r.text()).slice(0, 200);
      out.sent = r.ok && /"type"\s*:\s*"success"/i.test(out.body);
      return out;
    }
    if (provider === "custom" && process.env.OTP_WEBHOOK_URL) {
      const r = await fetch(process.env.OTP_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + (process.env.OTP_WEBHOOK_TOKEN || "") },
        body: JSON.stringify({ phone: phone, code: code, app: "PocketPro" })
      });
      out.status = r.status;
      out.body = (await r.text()).slice(0, 200);
      out.sent = r.ok;
      return out;
    }
  } catch (e) {
    out.body = e.message;
  }
  return out;
}

app.get("/api/debug/otp-send", async function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const phone = String(req.query.phone || "").replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: "phone param sahi nahi (10 digit)" });
  const r = await sendOtpSms(phone, "123456");
  res.json({
    provider: r.provider, sent: r.sent, status: r.status, response: r.body,
    env: {
      OTP_PROVIDER: !!process.env.OTP_PROVIDER,
      FAST2SMS_KEY: !!process.env.FAST2SMS_KEY,
      MSG91_AUTH_KEY: !!process.env.MSG91_AUTH_KEY,
      MSG91_TEMPLATE_ID: !!process.env.MSG91_TEMPLATE_ID,
      OTP_WEBHOOK_URL: !!process.env.OTP_WEBHOOK_URL
    }
  });
});

app.post("/api/auth/signup", function (req, res) {
  const b = req.body || {};
  const phone = String(b.phone || "").replace(/\D/g, "").slice(-10);
  const name = String(b.name || "").trim().slice(0, 40);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: "Mobile number sahi nahi" });
  if (!name) return res.status(400).json({ error: "Naam likhein" });
  const rec = otpStore.get(otpKey(phone));
  if (!rec || !rec.verified || Date.now() - rec.verifiedAt > 10 * 60 * 1000) {
    return res.status(400).json({ error: "Pehle OTP verify karein" });
  }
  let u = db.users.find(function (x) { return x.phone === phone; });
  if (!u) {
    u = {
      id: store.id("u"), name: name, phone: phone,
      coins: START_COINS, freeLeft: FREE_PER_DAY, freeDay: "", token: store.id("t"),
      createdAt: Date.now()
    };
    db.users.push(u);
    db.ledger.push({ id: store.id("l"), userId: u.id, coins: START_COINS, kind: "welcome", at: Date.now() });
  } else {
    u.name = name;
  }
  if (!u.token) u.token = store.id("t");
  otpStore.delete(otpKey(phone));
  store.save();
  res.json({ token: u.token, user: publicUser(u) });
});

/* ---------- Google login ---------- */
const googlePending = new Map();
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";

function googleRedirectUri() {
  return process.env.GOOGLE_REDIRECT_URI || (BASE_URL + "/api/auth/google/callback");
}

app.get("/api/auth/google/start", function (req, res) {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return res.status(503).send("Google login set nahi hai (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)");
  }
  const device = String(req.query.device || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
  if (!device) return res.status(400).send("device code chahiye");
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.searchParams.set("client_id", GOOGLE_CLIENT_ID);
  u.searchParams.set("redirect_uri", googleRedirectUri());
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", "openid email profile");
  u.searchParams.set("state", device);
  u.searchParams.set("prompt", "select_account");
  res.redirect(302, u.toString());
});

app.get("/api/auth/google/callback", async function (req, res) {
  try {
    const code = String(req.query.code || "");
    const device = String(req.query.state || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
    if (!code) return res.status(400).send("code nahi mila");
    const tr = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: googleRedirectUri(),
        grant_type: "authorization_code"
      })
    });
    const tj = await tr.json();
    if (!tj.access_token) return res.status(400).send("Google token fail: " + JSON.stringify(tj).slice(0, 200));
    const pr = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: "Bearer " + tj.access_token }
    });
    const p = await pr.json();
    if (!p.sub) return res.status(400).send("Google profile nahi mila");

    let u = db.users.find(function (x) { return x.googleId === p.sub; });
    if (!u && p.email) u = db.users.find(function (x) { return x.email && x.email === p.email; });
    if (!u) {
      u = {
        id: store.id("u"), name: (p.name || (p.email || "User").split("@")[0]).slice(0, 40),
        email: p.email || "", googleId: p.sub, phone: "",
        coins: START_COINS, freeLeft: FREE_PER_DAY, freeDay: "", token: store.id("t"),
        createdAt: Date.now()
      };
      db.users.push(u);
      db.ledger.push({ id: store.id("l"), userId: u.id, coins: START_COINS, kind: "welcome", at: Date.now() });
    } else {
      u.googleId = p.sub;
      if (!u.email) u.email = p.email || "";
      if (!u.token) u.token = store.id("t");
    }
    store.save();
    if (device) googlePending.set(device, { token: u.token, userId: u.id, at: Date.now() });
    const needsPhone = u.phone ? "0" : "1";
    const appUrl = "pocketpro://auth?token=" + encodeURIComponent(u.token) + "&needsPhone=" + needsPhone;
    if (req.query.web === "1") {
      return res.send('<html><body style="background:#08070b;color:#fff;font-family:sans-serif;text-align:center;padding:40px">' +
        '<h2>Login ho gaya \u2705</h2><p>App par wapas jayein.</p></body></html>');
    }
    res.redirect(302, appUrl);
  } catch (e) {
    res.status(500).send("Google login error: " + e.message);
  }
});

app.get("/api/auth/google/poll", function (req, res) {
  const device = String(req.query.device || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
  const rec = googlePending.get(device);
  if (!rec) return res.json({ ready: false });
  if (Date.now() - rec.at > 5 * 60 * 1000) { googlePending.delete(device); return res.json({ ready: false }); }
  googlePending.delete(device);
  const u = db.users.find(function (x) { return x.id === rec.userId; });
  if (!u) return res.json({ ready: false });
  res.json({ ready: true, token: rec.token, user: publicUser(u), needsPhone: !u.phone });
});

app.post("/api/auth/attach-phone", requireUser, function (req, res) {
  const b = req.body || {};
  const phone = String(b.phone || "").replace(/\D/g, "").slice(-10);
  const code = String(b.code || "").replace(/\D/g, "");
  const name = String(b.name || "").trim().slice(0, 40);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: "Mobile number sahi nahi" });
  const other = db.users.find(function (x) { return x.phone === phone && x.id !== req.user.id; });
  if (other) return res.status(409).json({ error: "Yeh number kisi doosre account par hai" });
  const rec = otpStore.get(otpKey(phone));
  if (!rec) return res.status(400).json({ error: "Pehle OTP bhejein" });
  if (Date.now() > rec.exp) { otpStore.delete(otpKey(phone)); return res.status(400).json({ error: "OTP expire ho gaya" }); }
  if (code !== rec.code) { rec.tries = (rec.tries || 0) + 1; return res.status(400).json({ error: "OTP galat hai" }); }
  req.user.phone = phone;
  if (name) req.user.name = name;
  otpStore.delete(otpKey(phone));
  store.save();
  res.json({ ok: true, user: publicUser(req.user) });
});

app.post("/api/auth/login-id", function (req, res) {
  const raw = String((req.body || {}).id || "").trim();
  if (!raw) return res.status(400).json({ error: "Mobile number ya username daalein" });
  const digits = raw.replace(/\D/g, "");
  let u = null;
  if (/^[6-9]\d{9}$/.test(digits) && raw.replace(/[\s+\-()]/g, "") === digits.slice(-raw.replace(/[\s+\-()]/g, "").length) && digits.length >= 10 && raw.length <= 14) {
    const phone = digits.slice(-10);
    u = db.users.find(function (x) { return x.phone === phone; });
    if (!u) {
      u = {
        id: store.id("u"), name: "", phone: phone, username: "",
        coins: START_COINS, freeLeft: FREE_PER_DAY, freeDay: "", token: store.id("t"),
        createdAt: Date.now()
      };
      db.users.push(u);
      db.ledger.push({ id: store.id("l"), userId: u.id, coins: START_COINS, kind: "welcome", at: Date.now() });
      store.save();
      return res.json({ token: u.token, user: publicUser(u), needsProfile: false });
    }
  } else {
    return res.status(400).json({ error: "Sirf mobile number se login karein (10 digit)" });
  }
  if (!u.token) u.token = store.id("t");
  store.save();
  res.json({ token: u.token, user: publicUser(u), needsProfile: false });
});

app.post("/api/auth/profile", requireUser, function (req, res) {
  const b = req.body || {};
  const name = String(b.name || "").trim().slice(0, 40);
  const uname = String(b.username || "").trim().replace(/^@/, "").toLowerCase().slice(0, 20);
  if (!name) return res.status(400).json({ error: "Apna naam likhein" });
  if (!/^[a-z0-9_]{3,20}$/.test(uname)) return res.status(400).json({ error: "Username 3-20 letters/numbers/_ hona chahiye" });
  const taken = db.users.find(function (x) { return (x.username || "").toLowerCase() === uname && x.id !== req.user.id; });
  if (taken) return res.status(409).json({ error: "Ye username pehle se liya hua hai" });
  req.user.name = name;
  req.user.username = uname;
  store.save();
  res.json({ ok: true, user: publicUser(req.user) });
});

app.get("/api/auth/username-check", function (req, res) {
  const uname = String(req.query.u || "").trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(uname)) return res.json({ ok: false, available: false });
  const taken = db.users.some(function (x) { return (x.username || "").toLowerCase() === uname; });
  res.json({ ok: true, available: !taken });
});

app.post("/api/auth/phone-check", function (req, res) {
  const phone = String((req.body || {}).phone || "").replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: "Mobile number sahi nahi" });
  const u = db.users.find(function (x) { return x.phone === phone; });
  res.json({ exists: !!u, name: u ? u.name : "" });
});

app.post("/api/auth/quick-login", function (req, res) {
  const phone = String((req.body || {}).phone || "").replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: "Mobile number sahi nahi" });
  const u = db.users.find(function (x) { return x.phone === phone; });
  if (!u) return res.status(404).json({ error: "Yeh number registered nahi hai" });
  if (!u.token) u.token = store.id("t");
  store.save();
  res.json({ token: u.token, user: publicUser(u) });
});

app.post("/api/auth/otp/request", async function (req, res) {
  const phoneRaw = String((req.body || {}).phone || "").replace(/\D/g, "");
  const phone = phoneRaw.slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: "Mobile number sahi nahi (10 digit, 6-9 se shuru)" });

  const key = otpKey(phone);
  const now = Date.now();
  const rec = otpStore.get(key);
  if (rec && now - rec.lastAt < 45000) {
    return res.status(429).json({ error: "Thoda ruk kar dobara try karein (" + Math.ceil((45000 - (now - rec.lastAt)) / 1000) + "s)" });
  }
  if (rec && rec.day === new Date().toISOString().slice(0, 10) && rec.count >= 5) {
    return res.status(429).json({ error: "Aaj ki OTP limit khatam — kal try karein" });
  }
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const day = new Date().toISOString().slice(0, 10);
  otpStore.set(key, {
    code: code, exp: now + OTP_TTL_MS, lastAt: now,
    day: day, count: (rec && rec.day === day ? rec.count : 0) + 1, tries: 0
  });
  const send = await sendOtpSms(phone, code);
  const dev = !send.sent;
  console.log("OTP " + phone + " -> " + code + " | provider=" + send.provider + " status=" + send.status +
    (send.body ? " resp=" + send.body : "") + (dev ? " (DEV MODE)" : " (SMS bheja)"));
  if (dev && send.status) console.error("OTP SMS fail — provider response:", send.body);
  res.json({ ok: true, dev: dev, code: dev ? code : undefined, ttl: Math.round(OTP_TTL_MS / 1000) });
});

app.post("/api/auth/otp/verify", function (req, res) {
  const b = req.body || {};
  const phone = String(b.phone || "").replace(/\D/g, "").slice(-10);
  const code = String(b.code || "").replace(/\D/g, "");
  const name = String(b.name || "").trim().slice(0, 40);
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: "Mobile number sahi nahi" });
  const rec = otpStore.get(otpKey(phone));
  if (!rec) return res.status(400).json({ error: "Pehle OTP bhejein" });
  if (Date.now() > rec.exp) { otpStore.delete(otpKey(phone)); return res.status(400).json({ error: "OTP expire ho gaya — dobara bhejein" }); }
  if (rec.tries >= 5) { otpStore.delete(otpKey(phone)); return res.status(429).json({ error: "Bahut zyada galat koshish — naya OTP bhejein" }); }
  if (code !== rec.code) { rec.tries++; return res.status(400).json({ error: "OTP galat hai" }); }

  let u = db.users.find(function (x) { return x.phone === phone; });
  if (!u && !name) {
    rec.verified = true;
    rec.verifiedAt = Date.now();
    return res.json({ needsName: true, phone: phone });
  }
  otpStore.delete(otpKey(phone));
  if (!u) {
    u = {
      id: store.id("u"), name: name, phone: phone,
      coins: START_COINS, freeLeft: FREE_PER_DAY, freeDay: "", token: store.id("t"),
      createdAt: Date.now()
    };
    db.users.push(u);
    db.ledger.push({ id: store.id("l"), userId: u.id, coins: START_COINS, kind: "welcome", at: Date.now() });
  }
  if (!u.token) u.token = store.id("t");
  store.save();
  res.json({ token: u.token, user: publicUser(u) });
});

app.post("/api/auth/login", function (req, res) {
  const b = req.body || {};
  const name = String(b.name || "").trim().slice(0, 40);
  const phoneRaw = String(b.phone || "").replace(/\D/g, "");
  let phone = "";
  if (phoneRaw) {
    const p10 = phoneRaw.slice(-10);
    if (!/^[6-9]\d{9}$/.test(p10)) {
      return res.status(400).json({ error: "Mobile number sahi nahi (10 digit, 6-9 se shuru)" });
    }
    phone = p10;
  }
  if (!name && !phone) return res.status(400).json({ error: "Naam ya mobile number daalein" });

  let u = null;
  if (phone) u = db.users.find(function (x) { return x.phone === phone; });
  if (!u && name) u = db.users.find(function (x) { return x.name.toLowerCase() === name.toLowerCase(); });

  if (!u) {
    u = {
      id: store.id("u"), name: name || ("User " + phone.slice(-4)), phone: phone,
      token: store.id("t"),
      coins: START_COINS, freeUsed: 0, freeResetAt: Date.now(), createdAt: Date.now()
    };
    db.users.push(u);
  } else {
    u.token = store.id("t");
    if (phone && !u.phone) u.phone = phone;
    if (name && u.name !== name && !u.name) u.name = name;
    u.lastLoginAt = Date.now();
  }
  store.save();
  res.json({ token: u.token, user: publicUser(u) });
});

/* ---------- read ---------- */
app.get("/api/bootstrap", function (req, res) {
  const u = authUser(req);
  if (u) ensureDaily(u);
  const list = db.series
    .filter(function (s) {
      if (u && s.userId === u.id) return true;
      const st = s.status || "approved";
      return st !== "pending" && st !== "rejected";
    })
    .sort(function (a, b) { return b.createdAt - a.createdAt; })
    .map(function (s) { return seriesView(s, u); });
  res.json({
    user: u ? publicUser(u) : null,
    series: list,
    packs: PACKS,
    promoPlans: PROMO_PLANS,
    cats: CATS,
    pay: { enabled: paymentsOn, keyId: paymentsOn ? RZP_ID : "" },
    ads: u ? adUnlockState(u) : {
      unlockPerDay: AD_UNLOCK_PER_DAY, unlockUsed: 0,
      unlockLeft: AD_UNLOCK_PER_DAY, unlockHours: AD_UNLOCK_HOURS
    },
    streak: u ? streakState(u) : null,
    storage: storage.mode,
    freePerDay: FREE_PER_DAY,
    build: process.env.BUILD || "v2.0"
  });
});

/* ---------- creator: series ---------- */
const PALETTE = [["#2b1a4d", "#6d1b3b"], ["#1f4d3a", "#ff2d78"], ["#3f3a12", "#b45309"],
                 ["#1a1a3d", "#4c1d95"], ["#7a1f4d", "#c2410c"], ["#0f2d4d", "#7c2d12"]];

app.post("/api/series", requireUser, function (req, res) {
  const b = req.body || {};
  const title = String(b.title || "").trim().slice(0, 70);
  if (!title) return res.status(400).json({ error: "Series ka naam chahiye" });
  const p = PALETTE[db.series.length % PALETTE.length];
  const s = {
    id: store.id("s"), userId: req.user.id, title: title,
    cat: catById(b.cat || catForGenre(b.genre)).id,
    genre: normalizeGenre(b.genre, b.cat || catForGenre(b.genre)),
    desc: String(b.desc || "").trim().slice(0, 300) || "Nayi audio series.",
    c1: p[0], c2: p[1],
    status: isAdminUser(req.user) ? "approved" : "pending",
    creatorName: isAdminUser(req.user) ? "PocketPro Originals" : "",
    freeCount: 1, price: 20,
    createdAt: Date.now()
  };
  db.series.push(s);
  store.save();
  res.json({ series: seriesView(s, req.user) });
});

app.delete("/api/series/:id", requireUser, function (req, res) {
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  if (s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapki series nahi hai" });
  db.series = db.series.filter(function (x) { return x.id !== s.id; });
  db.episodes = db.episodes.filter(function (e) { return e.seriesId !== s.id; });
  store.save();
  res.json({ ok: true });
});

/* ---------- creator: episodes ---------- */
app.post("/api/episodes", requireUser, async function (req, res) {
  try {
    const b = req.body || {};
    const s = db.series.find(function (x) { return x.id === b.seriesId; });
    if (!s) return res.status(404).json({ error: "Series nahi mili" });
    if (s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapki series nahi hai" });
    const title = String(b.title || "").trim().slice(0, 90);
    if (!title) return res.status(400).json({ error: "Episode ka title chahiye" });

    const epId = store.id("e");
    const key = "audio/" + epId;
    const ep = {
      id: epId, seriesId: s.id, title: title,
      free: (function () {
        const fc = Number.isFinite(s.freeCount) ? s.freeCount : 0;
        const cnt = db.episodes.filter(function (x) { return x.seriesId === s.id; }).length;
        return cnt < fc;
      })(),
      price: (function () {
        const fc = Number.isFinite(s.freeCount) ? s.freeCount : 0;
        const cnt = db.episodes.filter(function (x) { return x.seriesId === s.id; }).length;
        return cnt < fc ? 0 : Math.max(1, Math.min(500, Number(s.price) || 20));
      })(),
      dur: Math.max(0, Math.round(Number(b.dur) || 0)),
      key: key, mime: String(b.mime || "audio/mpeg"),
      bytes: Math.max(0, Math.round(Number(b.size) || 0)),
      demo: false, status: "draft", plays: 0, createdAt: Date.now()
    };
    db.episodes.push(ep);
    store.save();

    let upload;
    if (storage.mode === "s3") {
      upload = {
        mode: "s3",
        url: await storage.presignPut(key, ep.mime),
        method: "PUT",
        headers: { "Content-Type": ep.mime }
      };
    } else {
      upload = {
        mode: "local",
        url: "/api/episodes/" + epId + "/file",
        method: "PUT",
        headers: { "Content-Type": ep.mime }
      };
    }
    res.json({ episode: { id: ep.id, title: ep.title }, upload: upload });
  } catch (e) {
    res.status(500).json({ error: "Upload start nahi hua: " + e.message });
  }
});

/* local-mode upload target (streams the raw body to disk) */
app.put("/api/episodes/:id/file", requireUser, express.raw({ type: function () { return true; }, limit: "200mb" }),
  async function (req, res) {
    const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
    if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
    const s = db.series.find(function (x) { return x.id === ep.seriesId; });
    if (!s || (s.userId !== req.user.id && !isAdminUser(req.user))) return res.status(403).json({ error: "Yeh aapka episode nahi hai" });
    if (!req.body || !req.body.length) return res.status(400).json({ error: "File khali hai" });
    try {
      if (storage.mode === "s3") {
        await storage.putBuffer(ep.key, req.body, ep.mime || "audio/mpeg");
      } else {
        storage.putFile(ep.key, req.body);
      }
    } catch (e) {
      return res.status(500).json({ error: "Upload fail: " + e.message });
    }
    ep.hasFile = true;
    store.save();
    res.json({ ok: true, bytes: req.body.length });
  });

app.post("/api/episodes/:id/rename", requireUser, function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  const sr = db.series.find(function (x) { return x.id === ep.seriesId; });
  if (!sr) return res.status(404).json({ error: "Series nahi mili" });
  if (sr.userId !== req.user.id && !isAdminUser(req.user)) return res.status(403).json({ error: "Yeh aapki series nahi hai" });
  const title = String((req.body || {}).title || "").trim().slice(0, 90);
  if (!title) return res.status(400).json({ error: "Naya title likhein" });
  ep.title = title;
  store.save();
  res.json({ ok: true, episode: { id: ep.id, title: ep.title } });
});

app.post("/api/episodes/:id/publish", requireUser, async function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  const s = db.series.find(function (x) { return x.id === ep.seriesId; });
  if (!s || s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapka episode nahi hai" });
  if (storage.mode === "local" && !ep.hasFile) return res.status(400).json({ error: "Audio file upload nahi hui" });
  if (storage.mode === "s3" && ep.key) {
    try { await storage.headObject(ep.key); ep.hasFile = true; }
    catch (e) { return res.status(400).json({ error: "Audio R2 me nahi mili \u2014 dobara upload karein" }); }
  }
  const adminPublish = isAdminUser(req.user);
  ep.status = adminPublish ? "published" : "pending";
  store.save();
  res.json({ ok: true, pending: !adminPublish, series: seriesView(s, req.user) });
});

app.delete("/api/episodes/:id", requireUser, function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  const s = db.series.find(function (x) { return x.id === ep.seriesId; });
  if (!s || s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapka episode nahi hai" });
  db.episodes = db.episodes.filter(function (x) { return x.id !== ep.id; });
  store.save();
  res.json({ ok: true });
});

/* ---------- listener: unlock / coins ---------- */
app.post("/api/unlock", requireUser, function (req, res) {
  const b = req.body || {};
  const ep = db.episodes.find(function (x) { return x.id === b.episodeId; });
  if (!ep || ep.status !== "published") return res.status(404).json({ error: "Episode nahi mila" });
  if (isUnlocked(req.user, ep)) return res.json({ user: publicUser(req.user), already: true });

  if (b.method === "coins") {
    if (req.user.coins < ep.price) {
      return res.status(402).json({ error: "Coins kam hain — " + ep.price + " chahiye" });
    }
    req.user.coins -= ep.price;
    db.unlocks.push({ userId: req.user.id, episodeId: ep.id, exp: 0, createdAt: Date.now() });
    db.ledger.push({ id: store.id("l"), userId: req.user.id, episodeId: ep.id, coins: ep.price, kind: "coins", at: Date.now() });
  } else if (b.method === "token") {
    if (req.user.freeUsed >= FREE_PER_DAY) {
      return res.status(429).json({ error: "Aaj ke free unlocks khatam — kal aayein ya coins lein" });
    }
    req.user.freeUsed += 1;
    db.unlocks.push({ userId: req.user.id, episodeId: ep.id, exp: Date.now() + DAY, createdAt: Date.now() });
    db.ledger.push({ id: store.id("l"), userId: req.user.id, episodeId: ep.id, coins: 0, kind: "token", at: Date.now() });
  } else {
    return res.status(400).json({ error: "method coins ya token hona chahiye" });
  }
  store.save();
  res.json({ user: publicUser(req.user) });
});

app.post("/api/coins", requireUser, function (req, res) {
  if (paymentsOn) return res.status(403).json({ error: "Coins sirf payment se milte hain" });
  const p = PACKS.find(function (x) { return x.id === (req.body || {}).packId; });
  if (!p) return res.status(400).json({ error: "Pack nahi mila" });
  req.user.coins += p.coins;
  db.ledger.push({ id: store.id("l"), userId: req.user.id, episodeId: null, coins: p.coins, inr: p.price, kind: "topup", at: Date.now() });
  store.save();
  res.json({ user: publicUser(req.user), added: p.coins });
});

app.post("/api/play/:id", function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  const sr = db.series.find(function (x) { return x.id === ep.seriesId; });
  const u0 = authUser(req);
  if (sr && (sr.status || "approved") !== "approved" && !(u0 && u0.id === sr.userId)) {
    return res.status(403).json({ error: "Series abhi live nahi hai" });
  }
  const pu = authUser(req);
  const uid = pu ? pu.id : ("anon-" + (req.ip || "x"));
  playSessions.set(uid + ":" + ep.id, { at: Date.now(), sec: 0, counted: false });
  res.json({ ok: true, pending: true, plays: ep.plays || 0 });
});

/* ---------- series cover ---------- */
app.put("/api/series/:id/cover", requireUser, express.raw({ type: function () { return true; }, limit: "5mb" }),
  async function (req, res) {
    const s = db.series.find(function (x) { return x.id === req.params.id; });
    if (!s) return res.status(404).json({ error: "Series nahi mili" });
    if (s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapki series nahi hai" });
    const buf = req.body;
    if (!buf || !buf.length) return res.status(400).json({ error: "Image file khali hai" });
    const mime = String(req.headers["content-type"] || "image/jpeg").split(";")[0];
    if (["image/jpeg", "image/jpg", "image/png"].indexOf(mime) < 0) {
      return res.status(400).json({ error: "Sirf JPG ya PNG image chalegi" });
    }
    try {
      await storage.putBuffer("covers/" + s.id, buf, mime);
      s.hasCover = true;
      s.coverMime = mime;
      s.coverAt = Date.now();
      store.save();
      res.json({ ok: true, coverUrl: "/cover/" + s.id });
    } catch (e) {
      res.status(500).json({ error: "Cover save nahi hua: " + e.message });
    }
  });

function imageSize(buf) {
  try {
    if (!buf || buf.length < 24) return null;
    // PNG
    if (buf[0] === 0x89 && buf[1] === 0x50) {
      return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    }
    // JPEG
    if (buf[0] === 0xFF && buf[1] === 0xD8) {
      let i = 2;
      while (i < buf.length - 9) {
        if (buf[i] !== 0xFF) { i++; continue; }
        const m = buf[i + 1];
        if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
          return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
        }
        const len = buf.readUInt16BE(i + 2);
        i += 2 + len;
      }
    }
  } catch (e) {}
  return null;
}

const BANNER_RATIO = 2.4, BANNER_RATIO_TOL = 0.08; // 2.4:1 (jaise 1200x500), koi bhi pixel size

app.put("/api/series/:id/banner", requireUser, express.raw({ type: function () { return true; }, limit: "8mb" }),
  async function (req, res) {
    const s = db.series.find(function (x) { return x.id === req.params.id; });
    if (!s) return res.status(404).json({ error: "Series nahi mili" });
    if (s.userId !== req.user.id && !isAdminUser(req.user)) return res.status(403).json({ error: "Yeh aapki series nahi hai" });
    const buf = req.body;
    if (!buf || !buf.length) return res.status(400).json({ error: "Image file khali hai" });
    const mime = String(req.headers["content-type"] || "image/jpeg").split(";")[0];
    if (["image/jpeg", "image/jpg", "image/png"].indexOf(mime) < 0) {
      return res.status(400).json({ error: "Sirf JPG ya PNG image chalegi" });
    }
    const sz = imageSize(buf);
    if (sz && Math.abs((sz.w / sz.h) - BANNER_RATIO) > BANNER_RATIO_TOL) {
      return res.status(400).json({
        error: "Banner ka ratio 2.4:1 (jaise 1200\u00d7500) hona chahiye \u2014 aapki image " + sz.w + "\u00d7" + sz.h +
          " (" + (sz.w / sz.h).toFixed(2) + ":1) hai. Crop karke dobara upload karein."
      });
    }
    try {
      await storage.putBuffer("banners/" + s.id, buf, mime);
      s.hasBanner = true; s.bannerMime = mime; s.bannerAt = Date.now(); s.bannerBytes = buf.length;
      store.save();
      res.json({ ok: true, bannerUrl: "/banner/" + s.id });
    } catch (e) {
      res.status(500).json({ error: "Banner save nahi hua: " + e.message });
    }
  });

app.get("/banner/:id", async function (req, res) {
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s || !s.hasBanner) return res.status(404).send("No banner");
  const key = "banners/" + s.id;
  if (storage.mode === "s3") {
    try { return res.redirect(302, await storage.presignGet(key)); }
    catch (e) { return res.status(502).send("Storage error"); }
  }
  const file = path.join(storage.MEDIA_DIR, key);
  if (!fs.existsSync(file)) return res.status(404).send("Banner file nahi mili");
  res.set("Content-Type", s.bannerMime || "image/jpeg");
  res.set("Cache-Control", "public, max-age=600");
  fs.createReadStream(file).pipe(res);
});

app.get("/cover/:id", async function (req, res) {
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s || !s.hasCover) return res.status(404).send("No cover");
  const key = "covers/" + s.id;
  if (storage.mode === "s3") {
    try { return res.redirect(302, await storage.presignGet(key)); }
    catch (e) { return res.status(502).send("Storage error"); }
  }
  const file = path.join(storage.MEDIA_DIR, key);
  if (!fs.existsSync(file)) return res.status(404).send("Cover file nahi mili");
  res.set("Content-Type", s.coverMime || "image/jpeg");
  res.set("Cache-Control", "public, max-age=600");
  fs.createReadStream(file).pipe(res);
});

/* ---------- media ---------- */
app.get("/sw.js", function (req, res) {
  res.set("Content-Type", "application/javascript");
  res.set("Cache-Control", "no-cache");
  res.send([
    "const C='pp-shell-v1';",
    "self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/app.js','/style.css'])).catch(()=>{}));self.skipWaiting();});",
    "self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim();});",
    "self.addEventListener('fetch',e=>{",
    "  const u=new URL(e.request.url);",
    "  if(u.pathname.indexOf('/api/')===0||u.pathname.indexOf('/media/')===0||u.pathname.indexOf('/cover/')===0||u.pathname.indexOf('/banner/')===0) return;",
    "  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res;}).catch(()=>caches.match('/'))));",
    "});"
  ].join("\n"));
});

app.get("/api/debug/db", async function (req, res) {
  const info = await store.pgInfo();
  res.json({ storage: storage.mode, pg: info, memory: { users: db.users.length, series: db.series.length, episodes: db.episodes.length } });
});

app.get("/api/debug/latest", async function (req, res) {
  const eps = db.episodes.slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  const ep = eps[0];
  if (!ep) return res.json({ storage: storage.mode, bucket: storage.BUCKET || "(none)", episodes: 0, error: "koi episode nahi" });
  const sr = db.series.find(function (x) { return x.id === ep.seriesId; });
  const out = { storage: storage.mode, bucket: storage.BUCKET || "(none)",
    episode: { id: ep.id, title: ep.title, series: sr ? sr.title : "?", demo: !!ep.demo },
    key: ep.key || "(none)", hasFile: !!ep.hasFile };
  if (storage.mode === "s3" && ep.key) {
    try { const h = await storage.headObject(ep.key); out.r2 = { exists: true, size: h.ContentLength, type: h.ContentType }; }
    catch (e) { out.r2 = { exists: false, error: (e && e.name ? e.name + ": " : "") + (e && e.message ? e.message : String(e)) }; }
  }
  res.json(out);
});

app.get("/api/debug/media/:id", async function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "episode nahi mila", id: req.params.id });
  const out = { storage: storage.mode, bucket: storage.BUCKET || "(none)", key: ep.key || "(none)", hasFile: !!ep.hasFile };
  if (storage.mode === "s3" && ep.key) {
    try { const h = await storage.headObject(ep.key); out.r2 = { exists: true, size: h.ContentLength, type: h.ContentType }; }
    catch (e) { out.r2 = { exists: false, error: (e && e.name ? e.name + ": " : "") + (e && e.message ? e.message : String(e)) }; }
  }
  res.json(out);
});

app.get("/media/:id", async function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep || !ep.key) return res.status(404).send("Not found");
  const sr = db.series.find(function (x) { return x.id === ep.seriesId; });
  if (sr && (sr.status || "approved") !== "approved") return res.status(404).send("Not found");

  if (storage.mode === "s3") {
    try {
      const obj = await storage.getStream(ep.key, req.headers.range);
      res.set("Content-Type", obj.ContentType || ep.mime || "audio/mpeg");
      res.set("Accept-Ranges", "bytes");
      if (obj.ContentRange) { res.status(206); res.set("Content-Range", obj.ContentRange); }
      if (obj.ContentLength) res.set("Content-Length", String(obj.ContentLength));
      const body = obj.Body;
      if (!body) return res.status(502).send("Storage stream error");
      body.on("error", function () { try { res.end(); } catch (e) {} });
      if (typeof body.pipe === "function") return body.pipe(res);
      if (typeof body.transformToWebStream === "function") {
        const { Readable } = require("stream");
        return Readable.fromWeb(body.transformToWebStream()).pipe(res);
      }
      return res.status(502).send("Storage stream error");
    } catch (e) {
      return res.status(502).json({ error: "Storage error: " + (e && e.message ? e.message : String(e)) });
    }
  }

  const file = path.join(storage.MEDIA_DIR, ep.key);
  if (!fs.existsSync(file)) return res.status(404).send("Audio file nahi mili");

  const stat = fs.statSync(file);
  const range = req.headers.range;
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m && m[1] ? parseInt(m[1], 10) : 0;
    const end = m && m[2] ? parseInt(m[2], 10) : stat.size - 1;
    res.writeHead(206, {
      "Content-Range": "bytes " + start + "-" + end + "/" + stat.size,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": ep.mime || "audio/mpeg"
    });
    fs.createReadStream(file, { start: start, end: end }).pipe(res);
  } else {
    res.writeHead(200, {
      "Content-Length": stat.size, "Accept-Ranges": "bytes",
      "Content-Type": ep.mime || "audio/mpeg"
    });
    fs.createReadStream(file).pipe(res);
  }
});

/* ---------- promotions (free) ---------- */
function applyPromotion(s, days, by) {
  const d = Math.max(0, Math.min(90, Number(days) || 0));
  if (d === 0) {
    s.promoted = false;
    s.promotedUntil = 0;
    s.promotedBy = "";
  } else {
    s.promoted = true;
    s.promotedUntil = Date.now() + d * 86400000;
    s.promotedBy = by || "creator";
    s.promotedAt = Date.now();
  }
  store.save();
  return s;
}

app.post("/api/creator/promote", requireUser, function (req, res) {
  const b = req.body || {};
  const s = db.series.find(function (x) { return x.id === b.seriesId; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  if (s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapki series nahi hai" });
  applyPromotion(s, b.days, "creator");
  res.json({ ok: true, series: seriesView(s, req.user) });
});

app.post("/api/admin/promote", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const b = req.body || {};
  const s = db.series.find(function (x) { return x.id === b.seriesId; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  applyPromotion(s, b.days, "admin");
  if (!b.days || Number(b.days) === 0) {
    if (s.promoBanner || s.hasPromoBanner) { delete s.promoBanner; s.hasPromoBanner = false; store.save(); }
  }
  res.json({ ok: true, series: seriesView(s, null), bannerCleared: !s.promoBanner });
});

app.post("/api/admin/notify", async function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const b = req.body || {};
  const title = String(b.title || "").trim().slice(0, 80);
  const body = String(b.body || "").trim().slice(0, 300);
  if (!title) return res.status(400).json({ error: "Title likhiye" });
  let img = String(b.img || "").trim();
  if (img && img.length > 900000) return res.status(413).json({ error: "Banner bahut bada hai (max ~600KB)" });
  if (img && img.indexOf("data:image/") === 0) {
    try {
      const b64 = img.split(",")[1] || "";
      const buf = Buffer.from(b64, "base64");
      const mime = img.slice(5, img.indexOf(";"));
      const key = "notifimg/" + store.id("ni");
      await storage.putBuffer(key, buf, mime);
      img = "/notifimg/" + key.split("/")[1];
    } catch (e) { img = ""; }
  }
  const targets = Array.isArray(b.targets) ? b.targets.filter(function (x) { return typeof x === "string"; }).slice(0, 5000) : [];
  const now = Date.now();
  if (!targets.length) {
    const n = { id: store.id("n"), title: title, body: body, at: now };
    if (img) n.img = img;
    db.notifications.push(n);
    if (db.notifications.length > 200) db.notifications = db.notifications.slice(-150);
    store.save();
    pushNotification(n);
    return res.json({ ok: true, notification: n, users: db.users.length, sentTo: db.users.length });
  }
  const valid = targets.filter(function (id) { return db.users.some(function (u) { return u.id === id; }); });
  if (!valid.length) return res.status(400).json({ error: "Koi valid user nahi chuna" });
  const batch = store.id("b");
  const made = valid.map(function (uid) {
    const n = { id: store.id("n"), title: title, body: body, at: now, to: uid, batch: batch };
    if (img) n.img = img;
    return n;
  });
  db.notifications = db.notifications.concat(made);
  if (db.notifications.length > 400) db.notifications = db.notifications.slice(-300);
  store.save();
  made.forEach(function (n) { pushNotification(n); });
  res.json({ ok: true, count: made.length, sentTo: made.length, batch: batch });
});

app.delete("/api/admin/notify/:id", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const before = db.notifications.length;
  db.notifications = db.notifications.filter(function (n) { return n.id !== req.params.id; });
  if (db.notifications.length === before) return res.status(404).json({ error: "Notification nahi mili" });
  store.save();
  res.json({ ok: true });
});

app.get("/api/admin/notify", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  res.json({ notifications: db.notifications.slice(-30).reverse(), users: db.users.length });
});

app.get("/api/streak", requireUser, function (req, res) {
  res.json({ streak: streakState(req.user) });
});

app.post("/api/streak/claim", requireUser, function (req, res) {
  const u = req.user;
  const st = streakState(u);
  if (st.claimedToday) return res.status(409).json({ error: "Aaj ka reward le liya — kal aayein" });
  const day = st.day;
  const coins = STREAK_REWARDS[day - 1] || 0;
  u.coins += coins;
  u.streakCount = day;
  u.streakLast = dayStr(0);
  u.streakLastCoins = coins;
  db.ledger.push({
    id: store.id("l"), userId: u.id, episodeId: null,
    coins: coins, inr: 0, kind: "streak", at: Date.now(), day: day
  });
  store.save();
  res.json({ ok: true, day: day, coins: coins, user: publicUser(u), streak: streakState(u) });
});

const sseClients = new Set();
const playSessions = new Map();

function pushNotification(n) {
  sseClients.forEach(function (c) {
    if (n.to && n.to !== c.userId) return;
    try { c.res.write("data: " + JSON.stringify(n) + "\n\n"); }
    catch (e) { sseClients.delete(c); }
  });
}

app.get("/api/notifications/stream", function (req, res) {
  const tok = String(req.query.token || "");
  const u = db.users.find(function (x) { return x.token === tok; });
  if (!u) return res.status(401).json({ error: "Login karein" });
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    "Connection": "keep-alive",
    "X-Accel-Buffering": "no",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Authorization, Content-Type"
  });
  res.write(": connected\n\n");
  try { touchUser(u); } catch (e) {}
  const client = { res: res, userId: u.id };
  sseClients.add(client);
  const hb = setInterval(function () {
    try { res.write(": ping\n\n"); } catch (e) {}
  }, 25000);
  if (hb.unref) hb.unref();
  req.on("close", function () { clearInterval(hb); sseClients.delete(client); });
});

app.get("/api/notifications", requireUser, function (req, res) {
  const list = db.notifications.filter(function (n) {
    return !n.to || n.to === req.user.id;
  });
  res.json({ notifications: list.slice(-20).reverse() });
});

app.get("/api/admin/backup", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  res.setHeader("Content-Disposition", "attachment; filename=pocketpro-backup.json");
  res.json({ at: Date.now(), data: db });
});

app.post("/api/admin/restore", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const b = req.body || {};
  const d = b.data || b;
  const keys = ["users", "series", "episodes", "unlocks", "ledger"];
  if (!d || keys.some(function (k) { return !Array.isArray(d[k]); })) {
    return res.status(400).json({ error: "Galat backup file" });
  }
  Object.keys(d).forEach(function (k) { db[k] = d[k]; });
  store.save();
  res.json({ ok: true, users: db.users.length, series: db.series.length, episodes: db.episodes.length });
});

app.post("/api/like", requireUser, function (req, res) {
  const b = req.body || {};
  const type = b.type === "episode" ? "episode" : "series";
  const id = String(b.id || "");
  if (!id) return res.status(400).json({ error: "id chahiye" });
  const exists = type === "series"
    ? db.series.some(function (x) { return x.id === id; })
    : db.episodes.some(function (x) { return x.id === id; });
  if (!exists) return res.status(404).json({ error: "Nahi mila" });
  const i = db.likes.findIndex(function (l) { return l.userId === req.user.id && l.type === type && l.id === id; });
  let liked;
  if (i > -1) { db.likes.splice(i, 1); liked = false; }
  else { db.likes.push({ userId: req.user.id, type: type, id: id, at: Date.now() }); liked = true; }
  store.save();
  const count = db.likes.filter(function (l) { return l.type === type && l.id === id; }).length;
  res.json({ ok: true, liked: liked, count: count });
});

app.post("/api/episodes/:id/listen", requireUser, function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  let sec = Math.round(Number((req.body || {}).sec) || 0);
  if (sec < 1) return res.json({ ok: true });
  if (sec > 600) sec = 600;
  ep.listenSec = (ep.listenSec || 0) + sec;
  try {
    const sk = req.user.id + ":" + ep.id;
    let sess = playSessions.get(sk);
    if (!sess) { sess = { at: Date.now(), sec: 0, counted: false }; playSessions.set(sk, sess); }
    sess.sec = (sess.sec || 0) + sec;
    if (!sess.counted && sess.sec >= PLAY_COUNT_SEC) {
      sess.counted = true;
      ep.plays = (ep.plays || 0) + 1;
      logEvent({ type: "play", episodeId: ep.id, seriesId: ep.seriesId, userId: req.user.id });
    }
  } catch (e) {}
  req.user.listenSec = (req.user.listenSec || 0) + sec;
  const day = new Date().toISOString().slice(0, 10);
  const e = db.events.find(function (x) { return x.type === "listen" && x.day === day && x.episodeId === ep.id; });
  if (e) e.sec = (e.sec || 0) + sec;
  else db.events.push({ id: store.id("e"), type: "listen", day: day, episodeId: ep.id, seriesId: ep.seriesId, sec: sec, at: Date.now() });
  store.save();
  res.json({ ok: true, total: ep.listenSec });
});

async function backfillStorage(force) {
  if (storage.mode !== "s3") return 0;
  if (!force && db.storageBackfillAt && Date.now() - db.storageBackfillAt < 6 * 3600 * 1000) return 0;
  let n = 0;
  for (const ep of db.episodes) {
    if (ep.bytes && ep.bytes > 0) continue;
    if (!ep.key) continue;
    try {
      const h = await storage.headObject(ep.key);
      if (h && h.ContentLength) { ep.bytes = h.ContentLength; n++; }
    } catch (e) {}
  }
  for (const sr of db.series) {
    if (sr.hasBanner && !sr.bannerBytes) {
      try { const h = await storage.headObject("banners/" + sr.id); if (h && h.ContentLength) { sr.bannerBytes = h.ContentLength; n++; } } catch (e) {}
    }
    if (sr.hasPromoBanner && !sr.promoBannerBytes) {
      try { const h = await storage.headObject("promobanners/" + sr.id); if (h && h.ContentLength) { sr.promoBannerBytes = h.ContentLength; n++; } } catch (e) {}
    }
  }
  db.storageBackfillAt = Date.now();
  if (n > 0) store.save();
  console.log("[storage] size backfill:", n, "items");
  return n;
}

app.post("/api/admin/storage/backfill", async function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  try {
    const n = await backfillStorage(true);
    res.json({ ok: true, updated: n });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/storage", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const audioBytes = db.episodes.reduce(function (a, e) { return a + (e.bytes || 0); }, 0);
  const bannerBytes = db.series.reduce(function (a, x) { return a + (x.bannerBytes || 0); }, 0);
  const promoBytes = db.series.reduce(function (a, x) { return a + (x.promoBannerBytes || 0); }, 0);
  const notifBytes = 0;
  const total = audioBytes + bannerBytes + promoBytes + notifBytes;
  const episodesWithSize = db.episodes.filter(function (e) { return (e.bytes || 0) > 0; }).length;
  res.json({
    totalBytes: total,
    audioBytes: audioBytes,
    bannerBytes: bannerBytes,
    promoBytes: promoBytes,
    episodes: db.episodes.length,
    episodesWithSize: episodesWithSize,
    avgEpisodeBytes: episodesWithSize ? Math.round(audioBytes / episodesWithSize) : 0
  });
});

app.get("/api/admin/active", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const now = Date.now();
  const active5 = db.users.filter(function (u) { return (u.lastSeenAt || 0) >= now - 5 * 60 * 1000; }).length;
  const active60 = db.users.filter(function (u) { return (u.lastSeenAt || 0) >= now - 60 * 60 * 1000; }).length;

  const hours = [];
  for (let i = 23; i >= 0; i--) {
    const st = new Date(now - i * 3600 * 1000);
    st.setMinutes(0, 0, 0);
    const from = st.getTime(), to = from + 3600 * 1000;
    const set = {};
    db.events.forEach(function (e) {
      if (e.type === "seen" && e.at >= from && e.at < to && e.userId) set[e.userId] = 1;
    });
    hours.push({ label: String(st.getHours()).padStart(2, "0"), users: Object.keys(set).length });
  }

  const dayAgo = now - 24 * 3600 * 1000;
  const seen24 = {};
  db.events.forEach(function (e) {
    if (e.type === "seen" && e.at >= dayAgo && e.userId) seen24[e.userId] = 1;
  });

  res.json({
    activeNow: active5,
    active60m: active60,
    liveConnections: sseClients.size,
    active24h: Object.keys(seen24).length,
    totalUsers: db.users.length,
    hours: hours
  });
});

app.get("/api/admin/growth", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const now = Date.now();
  const weekAgo = now - 7 * 86400000;
  const plays = db.events.filter(function (e) { return e.type === "play"; });
  const plays7 = plays.filter(function (e) { return e.at >= weekAgo; });

  const perSeries = db.series.map(function (s) {
    const eps = db.episodes.filter(function (e) { return e.seriesId === s.id; });
    const epIds = eps.map(function (e) { return e.id; });
    const owner = db.users.find(function (u) { return u.id === s.userId; });
    const coinsUnlocks = db.ledger.filter(function (l) {
      return l.kind === "coins" && l.episodeId && epIds.indexOf(l.episodeId) > -1;
    });
    const adUnlocks = db.ledger.filter(function (l) {
      return l.kind === "ad_unlock" && l.episodeId && epIds.indexOf(l.episodeId) > -1;
    });
    const listenerSet = {};
    plays.forEach(function (e) {
      if (e.userId && epIds.indexOf(e.episodeId) > -1) listenerSet[e.userId] = 1;
    });
    return {
      id: s.id, title: s.title, genre: s.genre,
      creator: s.creatorName || (owner ? owner.name : "PocketPro Originals"),
      status: s.status || "approved",
      episodes: eps.length,
      plays: eps.reduce(function (a, e) { return a + (e.plays || 0); }, 0),
      plays7d: plays7.filter(function (e) { return epIds.indexOf(e.episodeId) > -1; }).length,
      listeners: Object.keys(listenerSet).length,
      paidUnlocks: coinsUnlocks.length,
      adUnlocks: adUnlocks.length,
      revenueInr: Math.round(coinsUnlocks.reduce(function (a, l) { return a + (l.coins || 0); }, 0) * COIN_VALUE_INR)
    };
  }).sort(function (a, b) { return b.plays - a.plays; });

  const creatorMap = {};
  perSeries.forEach(function (s) {
    const c = creatorMap[s.creator] || (creatorMap[s.creator] = {
      creator: s.creator, series: 0, plays: 0, plays7d: 0,
      revenueInr: 0, paidUnlocks: 0, adUnlocks: 0, listenerSet: {}
    });
    c.series++;
    c.plays += s.plays;
    c.plays7d += s.plays7d;
    c.revenueInr += s.revenueInr;
    c.paidUnlocks += s.paidUnlocks;
    c.adUnlocks += s.adUnlocks;
  });
  const seriesById = {};
  perSeries.forEach(function (s) { seriesById[s.id] = s; });
  plays.forEach(function (e) {
    const s = seriesById[e.seriesId];
    if (!s || !e.userId) return;
    const c = creatorMap[s.creator];
    if (c) c.listenerSet[e.userId] = 1;
  });
  const listenTotal = db.episodes.reduce(function (a, e) { return a + (e.listenSec || 0); }, 0);
  const listenWeek = db.events.filter(function (e) {
    return e.type === "listen" && e.at >= weekAgo;
  }).reduce(function (a, e) { return a + (e.sec || 0); }, 0);
  const topEpisodes = db.episodes.map(function (e) {
    const sr = db.series.find(function (x) { return x.id === e.seriesId; });
    return {
      id: e.id, title: e.title, series: sr ? sr.title : "?",
      plays: e.plays || 0, listenSec: e.listenSec || 0,
      avgSec: (e.plays || 0) > 0 ? Math.round((e.listenSec || 0) / e.plays) : 0
    };
  }).sort(function (a, b) { return b.listenSec - a.listenSec; }).slice(0, 10);
  const catMap = {};
  perSeries.forEach(function (sr) {
    const full = db.series.find(function (x) { return x.id === sr.id; });
    const cat = (full && full.cat) || catForGenre(sr.genre);
    const sec = db.episodes.filter(function (e) { return e.seriesId === sr.id; })
      .reduce(function (a, e) { return a + (e.listenSec || 0); }, 0);
    const c = catMap[cat] || (catMap[cat] = { cat: cat, sec: 0, plays: 0 });
    c.sec += sec; c.plays += sr.plays;
  });
  const byCategory = Object.keys(catMap).map(function (k) {
    const c = catMap[k];
    return { cat: c.cat, name: catById(c.cat).name, sec: c.sec, plays: c.plays };
  }).sort(function (a, b) { return b.sec - a.sec; });
  const perUserTime = db.users.map(function (u) {
    return { id: u.id, name: u.name || (u.phone ? "+91 " + u.phone : "User"), sec: u.listenSec || 0 };
  }).sort(function (a, b) { return b.sec - a.sec; }).slice(0, 10);

  const creators = Object.keys(creatorMap).map(function (k) {
    const c = creatorMap[k];
    return {
      creator: c.creator, series: c.series, plays: c.plays, plays7d: c.plays7d,
      listeners: Object.keys(c.listenerSet).length,
      paidUnlocks: c.paidUnlocks, adUnlocks: c.adUnlocks, revenueInr: c.revenueInr
    };
  }).sort(function (a, b) { return b.listeners - a.listeners; });

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const st = new Date(); st.setHours(0, 0, 0, 0); st.setDate(st.getDate() - i);
    const from = st.getTime(), to = from + 86400000;
    days.push({
      label: String(st.getDate()),
      plays: plays.filter(function (e) { return e.at >= from && e.at < to; }).length
    });
  }

  const topLikedSeries = db.series.map(function (x) {
    return {
      title: x.title,
      likes: db.likes.filter(function (l) { return l.type === "series" && l.id === x.id; }).length
    };
  }).sort(function (a, b) { return b.likes - a.likes; }).slice(0, 8);

  const topLikedEpisodes = db.episodes.map(function (e) {
    const sr = db.series.find(function (x) { return x.id === e.seriesId; });
    return {
      title: e.title, series: sr ? sr.title : "?",
      likes: db.likes.filter(function (l) { return l.type === "episode" && l.id === e.id; }).length
    };
  }).sort(function (a, b) { return b.likes - a.likes; }).slice(0, 8);

  const listenerSet7 = {};
  plays7.forEach(function (e) { if (e.userId) listenerSet7[e.userId] = 1; });

  res.json({
    totals: {
      users: db.users.length,
      newUsers7d: db.users.filter(function (u) { return (u.createdAt || 0) >= weekAgo; }).length,
      series: db.series.length,
      episodes: db.episodes.length,
      plays: perSeries.reduce(function (a, s) { return a + s.plays; }, 0),
      plays7d: plays7.length,
      listeners7d: Object.keys(listenerSet7).length,
      paidUnlocks: perSeries.reduce(function (a, s) { return a + s.paidUnlocks; }, 0),
      adUnlocks: perSeries.reduce(function (a, s) { return a + s.adUnlocks; }, 0),
      revenueInr: perSeries.reduce(function (a, s) { return a + s.revenueInr; }, 0),
      listenSec: listenTotal,
      listenSec7d: listenWeek,
      avgListenPerUser: db.users.length ? Math.round(listenTotal / db.users.length) : 0
    },
    days: days,
    series: perSeries.slice(0, 15),
    creators: creators.slice(0, 15),
    topEpisodes: topEpisodes,
    byCategory: byCategory,
    totalLikes: db.likes.length,
    topLikedSeries: topLikedSeries,
    topLikedEpisodes: topLikedEpisodes,
    perUserTime: perUserTime
  });
});

app.get("/api/studio/series/:id", requireUser, function (req, res) {
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  if (s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapki series nahi hai" });
  const base = seriesView(s, req.user);
  base.episodes = db.episodes
    .filter(function (e) { return e.seriesId === s.id; })
    .sort(function (a, b) { return a.createdAt - b.createdAt; })
    .map(function (e) {
      return {
        id: e.id, title: e.title, free: !!e.free, price: e.price,
        dur: e.dur || 0, demo: !!e.demo, plays: e.plays || 0,
        status: e.status || "draft",
        audioUrl: e.demo ? null : mediaUrl(e),
        unlocked: true
      };
    });
  res.json({ series: base });
});

app.get("/api/admin/queue", function (req, res) {
  if (!ADMIN_KEY) return res.status(503).json({ error: "ADMIN_KEY set nahi hai" });
  if (!isAdmin(req)) return res.status(401).json({ error: "Galat admin key" });
  const pendingSeries = db.series.filter(function (s) { return (s.status || "approved") === "pending"; })
    .map(function (s) {
      const u = db.users.find(function (x) { return x.id === s.userId; });
      return {
        id: s.id, title: s.title, genre: s.genre, desc: s.desc,
        creator: u ? u.name : (s.creatorName || "?"),
        coverUrl: s.hasCover ? ("/cover/" + s.id) : "",
    bannerUrl: s.hasBanner ? ("/banner/" + s.id) : "",
    sliderBanner: s.hasPromoBanner ? ("/promobanner/" + s.id) : "",
        episodes: db.episodes.filter(function (e) { return e.seriesId === s.id; }).length,
        createdAt: s.createdAt
      };
    });
  const pendingEpisodes = db.episodes.filter(function (e) { return e.status === "pending"; })
    .map(function (e) {
      const s = db.series.find(function (x) { return x.id === e.seriesId; }) || {};
      const u = db.users.find(function (x) { return x.id === s.userId; });
      return {
        id: e.id, title: e.title, seriesTitle: s.title || "", seriesId: s.id,
        creator: u ? u.name : (s.creatorName || "?"),
        free: !!e.free, price: e.price, dur: e.dur, createdAt: e.createdAt
      };
    });
  res.json({ series: pendingSeries, episodes: pendingEpisodes, total: pendingSeries.length + pendingEpisodes.length });
});

app.get("/api/admin/series", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const out = db.series.map(function (s) {
    const u = db.users.find(function (x) { return x.id === s.userId; });
    return {
      id: s.id, title: s.title, genre: s.genre,
      creator: s.creatorName || (u ? u.name : "?"),
      status: s.status || "approved",
      episodes: db.episodes.filter(function (e) { return e.seriesId === s.id; }).length,
      plays: db.episodes.filter(function (e) { return e.seriesId === s.id; })
        .reduce(function (a, e) { return a + (e.plays || 0); }, 0),
      promoted: !!(s.promoted && (!s.promotedUntil || s.promotedUntil > Date.now())),
      promotedUntil: s.promotedUntil || 0,
      createdAt: s.createdAt || 0
    };
  }).sort(function (a, b) { return a.episodes - b.episodes || b.createdAt - a.createdAt; });
  res.json({ series: out });
});

app.delete("/api/admin/series/:id", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  db.series = db.series.filter(function (x) { return x.id !== s.id; });
  db.episodes = db.episodes.filter(function (e) { return e.seriesId !== s.id; });
  store.save();
  res.json({ ok: true, deleted: s.title });
});

app.get("/notifimg/:id", async function (req, res) {
  const key = "notifimg/" + String(req.params.id || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (storage.mode === "s3") {
    try { return res.redirect(302, await storage.presignGet(key)); }
    catch (e) { return res.status(404).send("Nahi mila"); }
  }
  const file = path.join(storage.MEDIA_DIR, key);
  if (!fs.existsSync(file)) return res.status(404).send("Nahi mila");
  return fs.createReadStream(file).pipe(res);
});

app.get("/promobanner/:id", async function (req, res) {
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s || !s.hasPromoBanner) return res.status(404).send("No banner");
  const key = "promobanners/" + s.id;
  if (storage.mode === "s3") {
    try { return res.redirect(302, await storage.presignGet(key)); }
    catch (e) { return res.status(502).send("Storage error"); }
  }
  const file = path.join(storage.MEDIA_DIR, key);
  if (!fs.existsSync(file)) return res.status(404).send("Nahi mila");
  res.set("Content-Type", s.promoBannerMime || "image/jpeg");
  return fs.createReadStream(file).pipe(res);
});

app.post("/api/admin/series/:id/promo-banner", async function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  const img = String((req.body || {}).img || "").trim();
  if (img && !/^data:image\/(jpeg|jpg|png);base64,/.test(img)) return res.status(400).json({ error: "Sirf JPG/PNG banner" });
  if (img.length > 1100000) return res.status(413).json({ error: "Banner bahut bada hai (max ~800KB)" });
  if (img) {
    try {
      const b64 = img.split(",")[1] || "";
      const buf = Buffer.from(b64, "base64");
      if (buf.length > 900 * 1024) return res.status(413).json({ error: "Banner 800KB se chhota rakhein" });
      const mime = img.slice(5, img.indexOf(";"));
      await storage.putBuffer("promobanners/" + s.id, buf, mime);
      s.hasPromoBanner = true;
      s.promoBannerMime = mime;
      s.promoBannerBytes = buf.length;
      delete s.promoBanner;
    } catch (e) {
      return res.status(500).json({ error: "Banner save nahi hua: " + e.message });
    }
  } else {
    delete s.promoBanner;
    s.hasPromoBanner = false;
  }
  store.save();
  res.json({ ok: true, hasCustomBanner: !!s.hasPromoBanner });
});

app.post("/api/admin/series/:id/notify", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  const b = req.body || {};
  const n = {
    id: store.id("n"),
    title: String(b.title || "Series me episode add karein").slice(0, 80),
    body: String(b.body || ("\u201c" + s.title + "\u201d me abhi koi episode nahi hai. Kripya content upload karein ya series delete kar dein.")).slice(0, 300),
    to: s.userId,
    at: Date.now()
  };
  db.notifications.push(n);
  store.save();
  res.json({ ok: true, notification: n });
});

app.post("/api/admin/series/:id/review", function (req, res) {
  if (!ADMIN_KEY) return res.status(503).json({ error: "ADMIN_KEY set nahi hai" });
  if (!isAdmin(req)) return res.status(401).json({ error: "Galat admin key" });
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  const action = (req.body || {}).action;
  if (action === "approve") s.status = "approved";
  else if (action === "reject") s.status = "rejected";
  else return res.status(400).json({ error: "action approve ya reject" });
  s.reviewedAt = Date.now();
  store.save();
  res.json({ ok: true, status: s.status });
});

app.post("/api/admin/episodes/:id/review", function (req, res) {
  if (!ADMIN_KEY) return res.status(503).json({ error: "ADMIN_KEY set nahi hai" });
  if (!isAdmin(req)) return res.status(401).json({ error: "Galat admin key" });
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  const action = (req.body || {}).action;
  if (action === "approve") ep.status = "published";
  else if (action === "reject") ep.status = "rejected";
  else return res.status(400).json({ error: "action approve ya reject" });
  ep.reviewedAt = Date.now();
  store.save();
  res.json({ ok: true, status: ep.status });
});

app.post("/api/admin/placement", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const b = req.body || {};
  const s = db.series.find(function (x) { return x.id === b.seriesId; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  const pl = String(b.placement || "both");
  if (["slider", "home", "both", "none"].indexOf(pl) < 0) {
    return res.status(400).json({ error: "placement slider / home / both / none" });
  }
  s.placement = pl;
  s.inSlider = (pl === "slider" || pl === "both");
  store.save();
  res.json({ ok: true, placement: s.placement, inSlider: s.inSlider });
});

app.get("/api/admin/series", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const rows = db.series.map(function (s) {
    const owner = db.users.find(function (x) { return x.id === s.userId; });
    const eps = db.episodes.filter(function (e) { return e.seriesId === s.id && e.status === "published"; });
    return {
      id: s.id, title: s.title, genre: s.genre,
      creator: s.creatorName || (owner ? owner.name : "PocketPro Originals"),
      episodes: eps.length,
      plays: eps.reduce(function (a, e) { return a + (e.plays || 0); }, 0),
      promoted: !!(s.promoted && (!s.promotedUntil || s.promotedUntil > Date.now())),
      placement: s.placement || "both",
      inSlider: (s.placement || "both") === "slider" || (s.placement || "both") === "both",
      promotedUntil: s.promotedUntil || 0,
      promotedBy: s.promotedBy || "",
      freeCount: Number.isFinite(s.freeCount) ? s.freeCount : 0,
      price: Number(s.price) || 20
    };
  });
  res.json({ total: rows.length, series: rows });
});

app.post("/api/admin/series/:id/pricing", function (req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin access nahi hai" });
  const s = db.series.find(function (x) { return x.id === req.params.id; });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  const b = req.body || {};
  const freeCount = Math.max(0, Math.min(999, Math.round(Number(b.freeCount) || 0)));
  const price = Math.max(1, Math.min(500, Math.round(Number(b.price) || 20)));
  s.freeCount = freeCount;
  s.price = price;
  const eps = db.episodes.filter(function (e) { return e.seriesId === s.id; })
    .sort(function (a, c) { return (a.createdAt || 0) - (c.createdAt || 0); });
  eps.forEach(function (e, i) {
    if (i < freeCount) { e.free = true; e.price = 0; }
    else { e.free = false; e.price = price; }
  });
  store.save();
  res.json({ ok: true, freeCount: freeCount, price: price, episodes: eps.length });
});

/* ---------- ad se episode unlock (24 ghante, din me 1) ---------- */
app.post("/api/episodes/:id/ad/start", requireUser, function (req, res) {
  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep || ep.status !== "published") return res.status(404).json({ error: "Episode nahi mila" });
  if (ep.free) return res.status(400).json({ error: "Yeh episode free hai" });
  if (isUnlocked(req.user, ep)) return res.status(400).json({ error: "Yeh episode pehle se unlocked hai" });
  const sr = db.series.find(function (x) { return x.id === ep.seriesId; });
  if (sr && (sr.status || "approved") !== "approved") return res.status(403).json({ error: "Series abhi live nahi hai" });

  const st = adUnlockState(req.user);
  if (st.unlockLeft <= 0) return res.status(429).json({ error: "Aaj ka ad-unlock use ho gaya — kal aayein ya coins se kholo" });

  const token = store.id("au");
  db.adTokens.push({ token: token, userId: req.user.id, at: Date.now(), used: false, kind: "episode", episodeId: ep.id });
  if (db.adTokens.length > 5000) db.adTokens = db.adTokens.slice(-3000);
  store.save();
  res.json({ token: token, seconds: AD_SECONDS, hours: AD_UNLOCK_HOURS, left: st.unlockLeft });
});

app.post("/api/episodes/:id/ad/reward", requireUser, function (req, res) {
  const b = req.body || {};
  const row = db.adTokens.find(function (x) {
    return x.token === b.token && x.userId === req.user.id && x.kind === "episode";
  });
  if (!row) return res.status(400).json({ error: "Ad token galat hai" });
  if (row.used) return res.status(409).json({ error: "Yeh ad pehle hi count ho chuka hai" });
  if (Date.now() - row.at > 15 * 60 * 1000) return res.status(410).json({ error: "Token purana — dobara ad dekhein" });
  if (row.episodeId !== req.params.id) return res.status(400).json({ error: "Episode match nahi hua" });

  const ep = db.episodes.find(function (x) { return x.id === req.params.id; });
  if (!ep) return res.status(404).json({ error: "Episode nahi mila" });
  const st = adUnlockState(req.user);
  if (st.unlockLeft <= 0) return res.status(429).json({ error: "Aaj ka ad-unlock use ho gaya" });

  row.used = true;
  row.usedAt = Date.now();
  req.user.adUnlockCount = (req.user.adUnlockCount || 0) + 1;
  db.unlocks.push({
    userId: req.user.id, episodeId: ep.id,
    exp: Date.now() + AD_UNLOCK_HOURS * 3600000,
    createdAt: Date.now(), via: "ad"
  });
  db.ledger.push({
    id: store.id("l"), userId: req.user.id, episodeId: ep.id,
    coins: 0, inr: 0, kind: "ad_unlock", at: Date.now()
  });
  store.save();
  res.json({ ok: true, user: publicUser(req.user), ads: adUnlockState(req.user), hours: AD_UNLOCK_HOURS });
});

/* ---------- payments (Razorpay) ---------- */
function creditOrder(order, paymentId, via) {
  if (order.status === "paid") return false;
  order.status = "paid";
  order.paymentId = paymentId || "";
  order.paidAt = Date.now();
  order.via = via || "";

  if (order.kind === "promo") {
    const s = db.series.find(function (x) { return x.id === order.seriesId; });
    if (s) applyPromotion(s, order.days, "paid");
    db.ledger.push({
      id: store.id("l"), userId: order.userId, episodeId: null,
      coins: 0, inr: order.amount, kind: "promo",
      at: Date.now(), paymentId: order.paymentId, orderId: order.id,
      seriesId: order.seriesId || null
    });
    store.save();
    return true;
  }

  const u = db.users.find(function (x) { return x.id === order.userId; });
  if (u) {
    u.coins += order.coins;
    db.ledger.push({
      id: store.id("l"), userId: u.id, episodeId: null,
      coins: order.coins, inr: order.amount, kind: "topup",
      at: Date.now(), paymentId: order.paymentId, orderId: order.id
    });
  }
  store.save();
  return true;
}

app.get("/api/pay/config", function (req, res) {
  res.json({ enabled: paymentsOn, keyId: paymentsOn ? RZP_ID : "" });
});

app.post("/api/pay/order", requireUser, async function (req, res) {
  if (!paymentsOn) return res.status(503).json({ error: "Payment gateway configure nahi hai" });
  const p = PACKS.find(function (x) { return x.id === (req.body || {}).packId; });
  if (!p) return res.status(400).json({ error: "Pack nahi mila" });
  const amountPaise = Math.round(p.price * 100);
  try {
    const auth = Buffer.from(RZP_ID + ":" + RZP_SECRET).toString("base64");
    const r = await fetch(RZP_BASE + "/orders", {
      method: "POST",
      headers: { Authorization: "Basic " + auth, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: amountPaise, currency: "INR",
        receipt: "rc_" + Date.now(),
        notes: { userId: req.user.id, packId: p.id, coins: String(p.coins) }
      })
    });
    const data = await r.json();
    if (!r.ok) {
      const msg = (data && data.error && data.error.description) || ("HTTP " + r.status);
      return res.status(502).json({ error: "Razorpay: " + msg });
    }
    const order = {
      id: store.id("ord"), rzpOrderId: data.id, userId: req.user.id,
      kind: "coins", packId: p.id, coins: p.coins, amount: p.price,
      status: "created", createdAt: Date.now()
    };
    db.orders.push(order);
    store.save();
    res.json({
      orderId: order.id, rzpOrderId: data.id, amount: p.price,
      coins: p.coins, keyId: RZP_ID
    });
  } catch (e) {
    res.status(502).json({ error: "Razorpay se connect nahi hua: " + e.message });
  }
});

app.post("/api/pay/verify", requireUser, function (req, res) {
  const b = req.body || {};
  const order = db.orders.find(function (o) { return o.id === b.orderId && o.userId === req.user.id; });
  if (!order) return res.status(404).json({ error: "Order nahi mila" });
  if (order.status === "paid") return res.json({ ok: true, already: true, user: publicUser(req.user) });
  if (!b.paymentId || !b.signature) return res.status(400).json({ error: "paymentId aur signature chahiye" });

  const expected = crypto.createHmac("sha256", RZP_SECRET)
    .update(order.rzpOrderId + "|" + b.paymentId).digest("hex");
  if (expected !== b.signature) {
    return res.status(400).json({ error: "Payment verify nahi hua (signature galat)" });
  }
  creditOrder(order, b.paymentId, "checkout");
  res.json({ ok: true, added: order.coins, user: publicUser(req.user) });
});

app.post("/api/promo/order", requireUser, async function (req, res) {
  if (!paymentsOn) return res.status(503).json({ error: "Payment gateway configure nahi hai" });
  const b = req.body || {};
  const plan = PROMO_PLANS.find(function (x) { return x.id === b.planId; });
  const s = db.series.find(function (x) { return x.id === b.seriesId; });
  if (!plan) return res.status(400).json({ error: "Plan nahi mila" });
  if (!s) return res.status(404).json({ error: "Series nahi mili" });
  if (s.userId !== req.user.id) return res.status(403).json({ error: "Yeh aapki series nahi hai" });

  try {
    const auth = Buffer.from(RZP_ID + ":" + RZP_SECRET).toString("base64");
    const r = await fetch(RZP_BASE + "/orders", {
      method: "POST",
      headers: { Authorization: "Basic " + auth, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: plan.price * 100, currency: "INR",
        receipt: "promo_" + Date.now(),
        notes: { userId: req.user.id, seriesId: s.id, planId: plan.id, days: String(plan.days) }
      })
    });
    const data = await r.json();
    if (!r.ok) {
      const msg = (data && data.error && data.error.description) || ("HTTP " + r.status);
      return res.status(502).json({ error: "Razorpay: " + msg });
    }
    const order = {
      id: store.id("ord"), rzpOrderId: data.id, userId: req.user.id,
      kind: "promo", seriesId: s.id, planId: plan.id, days: plan.days,
      coins: 0, amount: plan.price, status: "created", createdAt: Date.now()
    };
    db.orders.push(order);
    store.save();
    res.json({
      orderId: order.id, rzpOrderId: data.id, amount: plan.price,
      days: plan.days, title: s.title, keyId: RZP_ID
    });
  } catch (e) {
    res.status(502).json({ error: "Razorpay se connect nahi hua: " + e.message });
  }
});

app.post("/api/promo/verify", requireUser, function (req, res) {
  const b = req.body || {};
  const order = db.orders.find(function (o) {
    return o.id === b.orderId && o.userId === req.user.id && o.kind === "promo";
  });
  if (!order) return res.status(404).json({ error: "Promotion order nahi mila" });
  if (order.status === "paid") return res.json({ ok: true, already: true });
  if (!b.paymentId || !b.signature) return res.status(400).json({ error: "paymentId aur signature chahiye" });

  const expected = crypto.createHmac("sha256", RZP_SECRET)
    .update(order.rzpOrderId + "|" + b.paymentId).digest("hex");
  if (expected !== b.signature) return res.status(400).json({ error: "Payment verify nahi hua" });

  creditOrder(order, b.paymentId, "checkout");
  const s = db.series.find(function (x) { return x.id === order.seriesId; });
  res.json({ ok: true, days: order.days, series: s ? seriesView(s, req.user) : null });
});

app.post("/api/pay/webhook", function (req, res) {
  if (!RZP_WEBHOOK_SECRET) return res.status(503).json({ error: "RAZORPAY_WEBHOOK_SECRET set nahi hai" });
  const sig = req.headers["x-razorpay-signature"];
  const body = req.rawBody || Buffer.from("");
  const expected = crypto.createHmac("sha256", RZP_WEBHOOK_SECRET).update(body).digest("hex");
  if (!sig || sig !== expected) return res.status(400).json({ error: "Invalid webhook signature" });

  let ev = null;
  try { ev = JSON.parse(body.toString("utf8")); } catch (e) { return res.status(400).json({ error: "Bad JSON" }); }

  if (ev && ev.event === "payment.captured") {
    const pay = ev.payload && ev.payload.payment && ev.payload.payment.entity;
    if (pay && pay.order_id) {
      const order = db.orders.find(function (o) { return o.rzpOrderId === pay.order_id; });
      if (order) creditOrder(order, pay.id, "webhook");
    }
  }
  res.json({ ok: true });
});

/* ---------- creator: stats, UPI, payout ---------- */
app.get("/api/creator/stats", requireUser, function (req, res) {
  res.json(creatorStats(req.user));
});

app.post("/api/creator/upi", requireUser, function (req, res) {
  const upi = String((req.body || {}).upi || "").trim().toLowerCase();
  if (!/^[a-z0-9._-]{2,}@[a-z]{2,}$/.test(upi)) {
    return res.status(400).json({ error: "UPI ID sahi nahi lag rahi (jaise naam@okhdfcbank)" });
  }
  req.user.upi = upi;
  store.save();
  res.json({ ok: true, upi: upi });
});

app.post("/api/creator/payout", requireUser, function (req, res) {
  const st = creatorStats(req.user);
  if (!req.user.upi) return res.status(400).json({ error: "Pehle UPI ID save karein" });
  if (st.wallet.pendingCoins > 0) {
    return res.status(409).json({ error: "Ek payout already pending hai — approve hone ka wait karein" });
  }
  if (st.wallet.availableInr < MIN_PAYOUT_INR) {
    return res.status(400).json({
      error: "Minimum payout ₹" + MIN_PAYOUT_INR + " hai — abhi ₹" + st.wallet.availableInr + " available hai"
    });
  }
  const p = {
    id: store.id("po"), userId: req.user.id, upi: req.user.upi,
    coins: st.wallet.availableCoins, inr: st.wallet.availableInr,
    status: "requested", at: Date.now(), paidAt: 0
  };
  db.payouts.push(p);
  store.save();
  res.json({ payout: p, stats: creatorStats(req.user) });
});

/* ---------- admin (manual payout approval) ---------- */
const ADMIN_HTML = `<!doctype html>
<html lang="hi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>PocketPro Admin</title>
<style>
  .card{background:#141018;border:1px solid #2a2130;border-radius:14px;padding:14px;margin:10px 0 18px;display:flex;flex-direction:column;gap:10px}
  .nrow{display:flex;gap:12px;align-items:center;background:#141018;border:1px solid #2a2130;border-radius:14px;padding:12px;margin-bottom:10px}
  .nthumb{width:64px;height:64px;border-radius:10px;object-fit:cover;flex:none}
  .nprev{width:100%;max-height:180px;object-fit:cover;border-radius:12px;margin-top:8px}
  .no.del{padding:6px 12px;border-radius:10px;flex:none}
  .pane h2{letter-spacing:.2px}
  .shell{display:flex;gap:16px;max-width:1180px;margin:6px auto 0;align-items:flex-start}
  .side{width:210px;flex:none;position:sticky;top:14px;background:#0f0c14;border:1px solid #241c2e;border-radius:18px;padding:10px;display:flex;flex-direction:column;gap:4px;max-height:calc(100vh - 28px);overflow:auto}
  .navlbl{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#7d7189;padding:6px 10px 8px}
  .gchart{background:#12101a;border:1px solid #241c2e;border-radius:14px;padding:10px;margin-bottom:10px}
  .gchart svg{width:100%;height:150px;display:block}
  .gsec{background:#12101a;border:1px solid #241c2e;border-radius:14px;margin:0 0 10px;overflow:hidden}
  .gsec > summary{list-style:none;cursor:pointer;padding:13px 14px;font-weight:800;font-size:13.5px;
    display:flex;align-items:center;justify-content:space-between;color:#f7f3f9}
  .gsec > summary::-webkit-details-marker{display:none}
  .gsec > summary::after{content:"\\203A";color:#9a90a6;font-size:16px;transform:rotate(90deg);transition:transform .18s ease}
  .gsec[open] > summary::after{transform:rotate(-90deg)}
  .gsec[open] > summary{border-bottom:1px solid #241c2e}
  .gsec > div{padding:10px 12px}
  .gsec > .cards{padding:12px}
  .side .tab{width:100%;text-align:left;background:transparent;border:0;color:#a99cb5;padding:11px 12px;border-radius:12px;font-weight:700;font-size:13px;margin:0;cursor:pointer}
  .side .tab:hover{background:#1a1421;color:#fff}
  .side .tab.on{background:#ff2d78;color:#fff;box-shadow:0 8px 20px rgba(255,45,120,.28)}
  .main{flex:1;min-width:0}
  .pane .row{background:#12101a;border:1px solid #241c2e;border-radius:16px;padding:14px;margin-bottom:12px}
  .pane h2{font-size:15px;margin:18px 0 10px}
  .pane h2:first-child{margin-top:4px}
  .pane .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
  .pane .cards > div{background:#12101a;border:1px solid #241c2e;border-radius:16px;padding:14px}
  /* --- animations --- */
  @keyframes ppFadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
  @keyframes ppPop{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
  @keyframes ppSlide{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
  .pane.on{animation:ppFadeUp .3s cubic-bezier(.22,.7,.3,1) both}
  .pane .row{transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}
  .pane .row:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(0,0,0,.35);border-color:#332741}
  .pane .cards > div{animation:ppPop .32s cubic-bezier(.22,.7,.3,1) both;transition:transform .18s ease,box-shadow .18s ease}
  .pane .cards > div:nth-child(2){animation-delay:.04s}
  .pane .cards > div:nth-child(3){animation-delay:.08s}
  .pane .cards > div:nth-child(4){animation-delay:.12s}
  .pane .cards > div:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(0,0,0,.4)}
  .side .tab{transition:background .18s ease,color .18s ease,padding-left .18s ease,box-shadow .18s ease}
  .side .tab:hover{padding-left:16px}
  .side .tab.on{animation:ppSlide .24s ease both}
  button{transition:transform .12s ease,filter .18s ease,box-shadow .18s ease}
  button:hover{filter:brightness(1.08)}
  button:active{transform:scale(.97)}
  .nrow{animation:ppFadeUp .28s ease both;transition:transform .18s ease,box-shadow .18s ease}
  .nrow:hover{transform:translateY(-2px);box-shadow:0 10px 22px rgba(0,0,0,.35)}
  .urow{transition:background .16s ease,transform .16s ease}
  .urow:active{transform:scale(.995)}
  @media(prefers-reduced-motion:reduce){
    .pane.on,.pane .cards > div,.side .tab.on,.nrow{animation:none}
    .pane .row,.pane .cards > div,.nrow,.side .tab,button{transition:none}
  }
  @media(max-width:820px){
    .shell{flex-direction:column;gap:12px}
    .side{width:100%;position:static;flex-direction:row;overflow-x:auto;max-height:none;gap:6px;padding:8px}
    .side .tab{width:auto;white-space:nowrap;padding:9px 12px}
    .navlbl{display:none}
  }
  .nseg{display:flex;gap:8px;background:#0f0c14;border:1px solid #2a2130;border-radius:12px;padding:4px}
  .seg{flex:1;background:transparent;border:0;color:#9a90a6;padding:9px 10px;border-radius:9px;font-weight:700;font-size:13px}
  .seg.on{background:#ff2d78;color:#fff}
  .nusers{max-height:240px;overflow:auto;border:1px solid #2a2130;border-radius:12px;padding:6px;margin-top:8px;background:#0f0c14}
  .urow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 12px;border-radius:10px;cursor:pointer;border-bottom:1px solid #221a29}
  .urow:last-child{border-bottom:0}
  .urow.on{background:rgba(255,45,120,.12)}
  .utext{display:flex;flex-direction:column;min-width:0;gap:2px}
  .uname{font-size:14px;font-weight:800;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .umeta{font-size:12px;color:#9a90a6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .ucb{width:22px;height:22px;flex:none;accent-color:#ff2d78}

body{font-family:system-ui,-apple-system,sans-serif;background:#08070b;color:#f7f3f9;margin:0;padding:16px 14px 40px}
h1{font-size:19px;margin:0 0 2px}h2{font-size:15px;margin:18px 0 8px}
.mut{color:#9d92a8;font-size:12.5px}
.tabs{display:flex;gap:6px;overflow-x:auto;margin:14px 0 10px;padding-bottom:4px;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tab{white-space:nowrap;padding:8px 14px;border-radius:999px;background:#14111a;border:1px solid #2c2436;color:#9d92a8;font-weight:700;font-size:13px;cursor:pointer}
.tab.on{background:#f7f3f9;color:#08070b;border-color:#f7f3f9}
.pane{display:none}.pane.on{display:block}
.cards{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}
.card{flex:1 1 46%;background:#14111a;border:1px solid #2c2436;border-radius:12px;padding:12px}
.card .v{font-size:19px;font-weight:800;margin-top:4px}
.row{background:#14111a;border:1px solid #2c2436;border-radius:12px;padding:12px;margin-bottom:8px}
.top{display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.nm{font-weight:800;font-size:14px}
.grid{display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;font-size:12px;color:#9d92a8}
.grid b{color:#f7f3f9}
.st{font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:6px;margin-left:4px}
.req{background:rgba(255,45,120,.18);color:#ff2d78}.paid{background:rgba(34,197,94,.18);color:#4ade80}
.rej{background:rgba(239,68,68,.18);color:#f87171}.sl{background:rgba(124,92,255,.2);color:#a78bfa}
button{font:inherit;padding:8px 13px;border-radius:8px;border:0;font-weight:700;cursor:pointer;margin-right:6px;margin-top:8px}
.ok{background:#22c55e;color:#08140b}.no{background:#ef4444;color:#fff}
.gh{background:#1d1826;color:#f7f3f9;border:1px solid #2c2436}
.gh.on{background:#ff2d78;color:#16040a;border-color:#ff2d78}
.acc{color:#ff2d78}.empty{color:#9d92a8;font-size:13px;padding:10px 0}
input#q,#pane-notify input,#pane-notify textarea,#pane-upload input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid #2c2436;background:#14111a;color:#f7f3f9;font:inherit;margin-bottom:10px}
</style></head><body>
<div style="display:flex;align-items:center;gap:10px"><img src="data:image/png;base64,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" style="width:36px;height:36px;border-radius:10px"><h1 style="margin:0">PocketPro Admin</h1></div>
<div class="mut" id="sub">Loading...</div>

<div class="shell">
  <aside class="side">
    <div class="navlbl">Menu</div>
    <button class="tab on" data-tab="overview">Overview</button>
    <button class="tab" data-tab="growth">Growth</button>
    <button class="tab" data-tab="notify">Notify</button>
    <button class="tab" data-tab="upload">Upload</button>
    <button class="tab" data-tab="promote">Promote</button>
    <button class="tab" data-tab="queue">Approval</button>
    <button class="tab" data-tab="users">Users</button>
    <button class="tab" data-tab="payouts">Payouts</button>
  </aside>
  <main class="main">

<div class="pane on" id="pane-overview">
  <div class="cards" id="cards"></div>
  <h2>Abhi active users</h2>
  <div class="cards" id="acards"></div>
  <h2>Last 24 ghante ki activity</h2>
  <div id="achart"></div>
  <h2>Uploaded data</h2>
  <div class="cards" id="scards"></div>
  <div class="mut small" id="snote" style="margin-bottom:14px"></div>
  <h2>Backup / Restore</h2>
  <div class="row">
    <div class="mut">Server restart par data ud jata hai — yahan se backup lo, restore karo.</div>
    <div style="margin-top:8px">
      <button class="ok" id="bkpBtn">Backup download</button>
      <label class="gh" style="display:inline-block;padding:8px 13px;border-radius:8px;cursor:pointer">Restore<input type="file" accept="application/json,.json" id="rstFile" style="display:none"></label>
    </div>
    <p class="mut" id="bkpMsg"></p>
  </div>
  <h2>Creators ko dena baaki</h2>
  <div id="creators"></div>
</div>

<div class="pane" id="pane-growth">
  <div class="cards" id="gcards"></div>

  <details class="gsec" open>
    <summary>Sunne ka time</summary>
    <div class="cards" id="gtime"></div>
  </details>

  <details class="gsec">
    <summary>Sabse zyada pasand (likes)</summary>
    <div class="cards" id="glikes"></div>
    <div id="glikelist"></div>
  </details>

  <details class="gsec">
    <summary>Pichhle 7 din ke plays</summary>
    <div id="gdays"></div>
  </details>

  <details class="gsec">
    <summary>Sabse zyada sune gaye episodes</summary>
    <div id="gepisodes"></div>
  </details>

  <details class="gsec">
    <summary>Category ke hisaab se</summary>
    <div id="gcats"></div>
  </details>

  <details class="gsec">
    <summary>Top users (sunne ka time)</summary>
    <div id="gusers"></div>
  </details>

  <details class="gsec">
    <summary>Top series</summary>
    <div id="gseries"></div>
  </details>

  <details class="gsec">
    <summary>Top creators (audience)</summary>
    <div id="gcreators"></div>
  </details>
</div>

<div class="pane" id="pane-upload">
  <div id="ulogin">
    <h2>Admin login (upload ke liye)</h2>
    <p class="mut">Jo mobile number ADMIN_PHONES me hai, usse login karo. Uske baad series seedha LIVE jayegi.</p>
    <input id="uphone" placeholder="Admin mobile number" inputmode="numeric">
    <button class="ok" id="uloginBtn">Login</button>
    <p class="mut" id="ustatus"></p>
  </div>
  <div id="uforms" style="display:none">
    <h2>Nayi series</h2>
    <input id="stitle" placeholder="Series ka naam">
    <select id="scat">${CATS.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join("")}</select>
    <select id="ssub">${CATS[0].subs.map(function (g) { return '<option value="' + g + '">' + g + '</option>'; }).join("")}</select>
    <input id="sdesc" placeholder="Chhoti description">
    <button class="ok" id="screate">Series banao</button>
    <p class="mut" id="smsg"></p>
    <h2>Meri series</h2>
    <div id="slist"></div>
  </div>
</div>

<div class="pane" id="pane-notify">
  <h2>Push notification (sabhi users ko)</h2>
  <div class="card">
    <input id="ntitle" placeholder="Title (jaise: Naya episode aa gaya)">
    <textarea id="nbody" rows="3" placeholder="Message (jaise: Raat ki Aakhri Train ka naya episode live hai)"></textarea>
    <div class="nseg">
      <button class="seg on" id="segAll" data-seg="all">Sabhi users</button>
      <button class="seg" id="segPick" data-seg="pick">Chune hue users</button>
    </div>
    <div id="npick" style="display:none">
      <input id="nsearch" placeholder="Naam, number ya username se search karein">
      <div id="nusers" class="nusers"></div>
      <div class="mut small" id="nselinfo">0 chune hue</div>
    </div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
      <label class="ok ghost" for="nimg" style="cursor:pointer;margin:0">+ Banner image (optional)</label>
      <input type="file" id="nimg" accept="image/jpeg,image/png" style="display:none">
      <button class="no ghost" id="nimgclear" style="display:none">Hatayein</button>
      <span class="mut" id="ninfo"></span>
    </div>
    <div id="nprev"></div>
    <button class="ok" id="nsend" style="margin-top:10px">Sabhi ko bhejo</button>
  </div>
  <h2>Bheji hui notifications</h2>
  <div id="nlist"></div>
</div>

<div class="pane" id="pane-promote">
  <p class="mut">Pehle <b>Promote 7 din / 15 din / 30 din</b> dabao, phir jagah chuno: <b>Slider</b> (sirf upar wala slider), <b>Home tab</b> (sirf Sponsored row), ya <b>Both</b> (dono jagah). <b>Band</b> dabane par promotion poori khatam.</p>
  <div id="series"></div>
</div>

<div class="pane" id="pane-queue">
  <h2>Approval queue <span class="mut" id="qcount"></span></h2>
  <div id="queue"></div>
  <h2 style="margin-top:22px">Episode ke bina series <span class="mut" id="ecount"></span></h2>
  <div id="emptyseries"></div>
</div>

<div class="pane" id="pane-users">
  <h2>Users <span class="mut" id="ucount"></span></h2>
  <button class="ok" id="uexport" style="margin-bottom:10px">Excel sheet me export karein (CSV)</button>
  <input id="q" placeholder="Naam ya mobile se search karo">
  <div id="users"></div>
</div>

<div class="pane" id="pane-payouts">
  <h2>Payout requests</h2>
  <div id="payouts"></div>
</div>
  </main>
</div>

<script>
var key = new URLSearchParams(location.search).get('key') || '';

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
  });
}
function money(n) { return '\u20b9' + Number(n || 0).toLocaleString('en-IN'); }
function card(label, value, color) {
  return '<div class="card"><div class="mut">' + label + '</div>' +
    '<div class="v" style="color:' + (color || '#f7f3f9') + '">' + value + '</div></div>';
}

/* tabs */
document.querySelectorAll('.tab').forEach(function (t) {
  t.addEventListener('click', function () {
    document.querySelectorAll('.tab').forEach(function (x) { x.classList.remove('on'); });
    document.querySelectorAll('.pane').forEach(function (x) { x.classList.remove('on'); });
    t.classList.add('on');
    var pane = document.getElementById('pane-' + t.getAttribute('data-tab'));
    if (pane) pane.classList.add('on');
    if (t.getAttribute('data-tab') === 'upload') showUpload();
  });
});

async function loadOverview() {
  var r = await fetch('/api/admin/overview?key=' + encodeURIComponent(key));
  var d = await r.json();
  if (!r.ok) { document.getElementById('sub').textContent = d.error || 'Error'; return; }
  var m = d.money;
  document.getElementById('sub').textContent = m.sharePct + '% creator share \u00b7 1 coin = ' +
    money(m.coinValueInr) + ' \u00b7 ab tak ' + m.coinsSold + ' coins bike';
  document.getElementById('cards').innerHTML =
    card('Cash aaya (coins sale)', money(m.inrCollected), '#4ade80') +
    card('Creator ko dena baaki', money(m.creatorDueInr), '#ff2d78') +
    card('Platform kamai', money(m.platformInr)) +
    card('Promotion revenue', money(m.promoInr) + ' <span class="mut">' + m.promoCount + ' promos</span>', '#4ade80') +
    card('Wallet me coins (liability)', money(m.walletInr) + ' <span class="mut">' + m.walletCoins + ' coins</span>') +
    card('Creator ko diya ja chuka', money(m.creatorPaidInr)) +
    card('Payout pending', money(m.creatorPendingInr), '#ff2d78');

  document.getElementById('creators').innerHTML = d.creators.length ? d.creators.map(function (c) {
    return '<div class="row"><div class="top"><div>' +
      '<div class="nm">' + esc(c.name) + '</div>' +
      '<div class="mut">' + esc(c.upi || 'UPI nahi di') + ' \u00b7 ' + c.series + ' series \u00b7 ' +
      c.plays + ' plays \u00b7 ' + c.unlocks + ' unlocks</div></div>' +
      '<div class="acc" style="font-weight:800;font-size:16px">' + money(c.dueInr) + '</div></div>' +
      '<div class="grid"><span>Kamai <b>' + money(c.earnedInr) + '</b></span>' +
      '<span>Diya <b>' + money(c.paidInr) + '</b></span>' +
      '<span>Pending request <b>' + money(c.pendingInr) + '</b></span>' +
      '<span>Request kar sakta hai <b class="acc">' + money(c.availableInr) + '</b></span></div></div>';
  }).join('') : '<div class="empty">Abhi koi creator nahi.</div>';
}

function hrs(sec) {
  var s = Math.round(Number(sec) || 0);
  if (s < 60) return s + 's';
  var m = Math.floor(s / 60);
  if (m < 60) return m + 'm';
  var h = Math.floor(m / 60), rm = m % 60;
  return h + 'h' + (rm ? ' ' + rm + 'm' : '');
}

function chartSVG(days) {
  var max = 1;
  days.forEach(function (d) { if (d.plays > max) max = d.plays; });
  var W = 320, H = 130, n = days.length, left = 12, right = W - 12;
  var step = n > 1 ? (right - left) / (n - 1) : 0;
  var base = H - 18, top = 18;
  var pts = days.map(function (d, i) {
    var x = left + i * step;
    var y = base - (d.plays / max) * (base - top);
    return { x: x, y: y, v: d.plays, l: d.label };
  });
  var line = pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
  var area = left + ',' + base + ' ' + line + ' ' + (left + (n - 1) * step).toFixed(1) + ',' + base;
  var g = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:150px">';
  g += '<line x1="' + left + '" y1="' + base + '" x2="' + right + '" y2="' + base + '" stroke="#2c2436" stroke-width="1"/>';
  g += '<polygon points="' + area + '" fill="rgba(255,45,120,0.16)"/>';
  g += '<polyline points="' + line + '" fill="none" stroke="#ff2d78" stroke-width="2.2"/>';
  pts.forEach(function (p) {
    g += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.2" fill="#ff2d78"/>';
    g += '<text x="' + p.x.toFixed(1) + '" y="' + (p.y - 9).toFixed(1) + '" font-size="9" fill="#f7f3f9" text-anchor="middle">' + p.v + '</text>';
    g += '<text x="' + p.x.toFixed(1) + '" y="' + (H - 4) + '" font-size="9" fill="#9d92a8" text-anchor="middle">' + p.l + '</text>';
  });
  g += '</svg>';
  return g;
}

function gb(bytes) {
  var b = Number(bytes) || 0;
  if (b < 1024 * 1024) return (b / 1024).toFixed(0) + ' KB';
  if (b < 1024 * 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + ' MB';
  return (b / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

async function loadStorage() {
  try {
    var r = await fetch('/api/admin/storage?key=' + encodeURIComponent(key));
    var d = await r.json();
    if (!r.ok) { document.getElementById('scards').innerHTML = '<div class="empty">' + esc(d.error || 'Error') + '</div>'; return; }
    document.getElementById('scards').innerHTML =
      card('Total data', gb(d.totalBytes), '#ff2d78') +
      card('Audio', gb(d.audioBytes), '#4ade80') +
      card('Banners', gb(d.bannerBytes), '#a78bfa') +
      card('Promo banners', gb(d.promoBytes), '#fbbf24') +
      card('Avg episode', gb(d.avgEpisodeBytes));
    document.getElementById('snote').textContent =
      d.episodes + ' episodes · ' + d.episodesWithSize + ' ka size record hua' +
      (d.episodesWithSize < d.episodes ? ' (purane episodes ka size track nahi hua)' : '');
  } catch (e) {}
}

async function loadActive() {
  try {
    var r = await fetch('/api/admin/active?key=' + encodeURIComponent(key));
    var d = await r.json();
    if (!r.ok) { document.getElementById('acards').innerHTML = '<div class="empty">' + esc(d.error || 'Error') + '</div>'; return; }
    document.getElementById('acards').innerHTML =
      card('Active now (5 min)', d.activeNow, '#4ade80') +
      card('Pichhle 60 min', d.active60m, '#a78bfa') +
      card('Live connections', d.liveConnections, '#ff2d78') +
      card('Last 24h active', d.active24h, '#fbbf24') +
      card('Total users', d.totalUsers);
    document.getElementById('achart').innerHTML = activeChart(d.hours || []);
  } catch (e) {}
}

function activeChart(hours) {
  if (!hours.length) return '<div class="empty">Data nahi.</div>';
  var max = Math.max.apply(null, hours.map(function (h) { return h.users; }).concat([1]));
  var w = 620, h = 150, pad = 8;
  var bw = (w - pad * 2) / hours.length;
  var bars = hours.map(function (x, i) {
    var bh = Math.round((x.users / max) * (h - 34));
    var x0 = pad + i * bw + 2;
    var y0 = h - 22 - bh;
    return '<rect x="' + x0 + '" y="' + y0 + '" width="' + Math.max(2, bw - 4) + '" height="' + Math.max(1, bh) +
      '" rx="3" fill="' + (x.users > 0 ? '#ff2d78' : '#2a2130') + '"/>' +
      (i % 3 === 0 ? '<text x="' + (x0 + (bw - 4) / 2) + '" y="' + (h - 6) + '" font-size="8.5" fill="#7d7189" text-anchor="middle">' + esc(x.label) + '</text>' : '');
  }).join("");
  return '<div class="gchart"><svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + bars + '</svg></div>' +
    '<div class="mut small" style="margin-top:4px">Ghante ke hisaab se active users (0-23) \u00b7 max ' + max + '</div>';
}

async function loadGrowth() {
  var r = await fetch('/api/admin/growth?key=' + encodeURIComponent(key));
  var d = await r.json();
  if (!r.ok) { document.getElementById('gcards').innerHTML = '<div class="empty">' + esc(d.error || 'Error') + '</div>'; return; }
  var t = d.totals;
  document.getElementById('gcards').innerHTML =
    card('Total plays', t.plays) +
    card('Plays (7 din)', t.plays7d, '#4ade80') +
    card('Sunne wale (7 din)', t.listeners7d, '#a78bfa') +
    card('Revenue', money(t.revenueInr), '#4ade80') +
    card('Paid unlocks', t.paidUnlocks) +
    card('Ad unlocks', t.adUnlocks, '#ff2d78') +
    card('Users', t.users) +
    card('Naye users (7 din)', t.newUsers7d, '#4ade80');

  var sec = t.listenSec || 0, sec7 = t.listenSec7d || 0, avg = t.avgListenPerUser || 0;
  document.getElementById('gtime').innerHTML =
    card('Total sunne ka time', hrs(sec), '#ff2d78') +
    card('Is hafte', hrs(sec7), '#4ade80') +
    card('Per user average', hrs(avg), '#a78bfa');

  document.getElementById('gepisodes').innerHTML = (d.topEpisodes || []).filter(function (x) { return x.listenSec > 0; }).length
    ? d.topEpisodes.filter(function (x) { return x.listenSec > 0; }).map(function (x) {
        return '<div class="row"><div class="top"><div>' +
          '<div class="nm">' + esc(x.title) + '</div>' +
          '<div class="mut">' + esc(x.series) + ' \u00b7 ' + x.plays + ' plays \u00b7 avg ' + hrs(x.avgSec) + '</div></div>' +
          '<div class="acc" style="font-weight:800">' + hrs(x.listenSec) + '</div></div></div>';
      }).join('') : '<div class="empty">Abhi koi listen time record nahi hua.</div>';

  document.getElementById('gcats').innerHTML = (d.byCategory || []).length
    ? d.byCategory.map(function (c) {
        return '<div class="row"><div class="top"><div>' +
          '<div class="nm">' + esc(c.name) + '</div>' +
          '<div class="mut">' + c.plays + ' plays</div></div>' +
          '<div class="acc" style="font-weight:800">' + hrs(c.sec) + '</div></div></div>';
      }).join('') : '<div class="empty">Data nahi.</div>';

  document.getElementById('gusers').innerHTML = (d.perUserTime || []).filter(function (u) { return u.sec > 0; }).length
    ? d.perUserTime.filter(function (u) { return u.sec > 0; }).map(function (u) {
        return '<div class="row"><div class="top"><div><div class="nm">' + esc(u.name) + '</div></div>' +
          '<div class="acc" style="font-weight:800">' + hrs(u.sec) + '</div></div></div>';
      }).join('') : '<div class="empty">Abhi koi user time nahi.</div>';

  document.getElementById('glikes').innerHTML =
    card('Total likes', d.totalLikes || 0, '#ff2d78');

  var lk = (d.topLikedSeries || []).filter(function (x) { return x.likes > 0; });
  var le = (d.topLikedEpisodes || []).filter(function (x) { return x.likes > 0; });
  document.getElementById('glikelist').innerHTML = (lk.length || le.length)
    ? (lk.length ? '<div class="mut" style="margin:6px 0 4px">Series</div>' + lk.map(function (x) {
        return '<div class="row"><div class="top"><div><div class="nm">' + esc(x.title) + '</div></div>' +
          '<div class="acc" style="font-weight:800">' + x.likes + ' likes</div></div></div>';
      }).join('') : '') +
      (le.length ? '<div class="mut" style="margin:10px 0 4px">Episodes</div>' + le.map(function (x) {
        return '<div class="row"><div class="top"><div><div class="nm">' + esc(x.title) + '</div>' +
          '<div class="mut">' + esc(x.series) + '</div></div>' +
          '<div class="acc" style="font-weight:800">' + x.likes + ' likes</div></div></div>';
      }).join('') : '')
    : '<div class="empty">Abhi koi like nahi.</div>';

  document.getElementById('gdays').innerHTML = chartSVG(d.days);

  document.getElementById('gseries').innerHTML = d.series.length ? d.series.map(function (x) {
    return '<div class="row"><div class="top"><div>' +
      '<div class="nm">' + esc(x.title) + (x.status !== 'approved' ? '<span class="st req">' + x.status + '</span>' : '') + '</div>' +
      '<div class="mut">' + esc(x.creator) + ' \u00b7 ' + esc(x.genre) + ' \u00b7 ' + x.episodes + ' eps</div></div>' +
      '<div class="acc" style="font-weight:800">' + x.plays + ' plays</div></div>' +
      '<div class="grid"><span>7 din: <b>' + x.plays7d + '</b></span>' +
      '<span>Sunne wale: <b>' + x.listeners + '</b></span>' +
      '<span>Paid: <b>' + x.paidUnlocks + '</b></span>' +
      '<span>Ad: <b>' + x.adUnlocks + '</b></span>' +
      '<span>Revenue: <b>' + money(x.revenueInr) + '</b></span></div></div>';
  }).join('') : '<div class="empty">Abhi koi data nahi.</div>';

  document.getElementById('gcreators').innerHTML = d.creators.length ? d.creators.map(function (c) {
    return '<div class="row"><div class="top"><div>' +
      '<div class="nm">' + esc(c.creator) + '</div>' +
      '<div class="mut">' + c.series + ' series \u00b7 ' + c.plays + ' plays \u00b7 ' + c.plays7d + ' (7 din)</div></div>' +
      '<div class="acc" style="font-weight:800">' + c.listeners + ' listeners</div></div>' +
      '<div class="grid"><span>Paid unlocks: <b>' + c.paidUnlocks + '</b></span>' +
      '<span>Ad unlocks: <b>' + c.adUnlocks + '</b></span>' +
      '<span>Revenue: <b>' + money(c.revenueInr) + '</b></span></div></div>';
  }).join('') : '<div class="empty">Abhi koi creator nahi.</div>';
}

async function loadSeries() {
  var r = await fetch('/api/admin/series?key=' + encodeURIComponent(key));
  var d = await r.json();
  if (!r.ok) { document.getElementById('series').innerHTML = '<div class="empty">' + esc(d.error || 'Error') + '</div>'; return; }
  document.getElementById('series').innerHTML = d.series.length ? d.series.map(function (s) {
    var until = s.promoted && s.promotedUntil ? new Date(s.promotedUntil).toLocaleDateString('en-IN') : '';
    return '<div class="row"><div class="top"><div>' +
      '<div class="nm">' + esc(s.title) +
        (s.promoted ? '<span class="st req">SPONSORED</span>' : '') +
        (s.inSlider ? '<span class="st sl">SLIDER</span>' : '') + '</div>' +
      '<div class="mut">' + esc(s.creator) + ' \u00b7 ' + esc(s.genre) + ' \u00b7 ' + s.episodes + ' eps \u00b7 ' + s.plays + ' plays' +
      (until ? ' \u00b7 ' + until + ' tak' : '') + '</div></div></div>' +
      '<div><button class="ok ghost" data-pbanner="' + s.id + '">Banner</button>' +
      '<input type="file" accept="image/jpeg,image/png" data-pfile="' + s.id + '" style="display:none">' +
      (s.promoBanner ? '<button class="no ghost" data-pdel="' + s.id + '">Banner hatayein</button>' : '') +
      '<button class="ok" data-act="promo" data-id="' + s.id + '" data-days="7">Promote 7 din</button>' +
      '<button class="ok" data-act="promo" data-id="' + s.id + '" data-days="15">15 din</button>' +
      '<button class="ok" data-act="promo" data-id="' + s.id + '" data-days="30">30 din</button>' +
      (s.promoted ? '<button class="no" data-act="promo" data-id="' + s.id + '" data-days="0">Band</button>' : '') +
      '<div style="display:flex;gap:6px;margin-top:8px">' +
        '<button class="gh' + ((s.placement || 'both') === 'slider' ? ' on' : '') + '" data-act="place" data-id="' + s.id + '" data-place="slider">Slider</button>' +
        '<button class="gh' + ((s.placement || 'both') === 'home' ? ' on' : '') + '" data-act="place" data-id="' + s.id + '" data-place="home">Home tab</button>' +
        '<button class="gh' + ((s.placement || 'both') === 'both' ? ' on' : '') + '" data-act="place" data-id="' + s.id + '" data-place="both">Both</button>' +
      '</div>' +
      '<div style="display:flex;gap:6px;margin-top:8px;align-items:center;flex-wrap:wrap">' +
        '<span class="mut" style="font-size:11px">Free eps</span>' +
        '<input type="number" min="0" max="999" value="' + (s.freeCount || 0) + '" data-free="' + s.id + '" style="width:64px;padding:5px 7px;border-radius:8px;background:#17131f;border:1px solid #2a2233;color:#e8e2ee">' +
        '<span class="mut" style="font-size:11px">Price</span>' +
        '<input type="number" min="1" max="500" value="' + (s.price || 20) + '" data-price="' + s.id + '" style="width:64px;padding:5px 7px;border-radius:8px;background:#17131f;border:1px solid #2a2233;color:#e8e2ee">' +
        '<button class="ok" data-act="pricing" data-id="' + s.id + '">Free/Paid save</button>' +
      '</div>' +
      '</div></div>';
  }).join('') : '<div class="empty">Abhi koi series nahi.</div>';
}

async function loadEmptySeries() {
  var box = document.getElementById('emptyseries');
  if (!box) return;
  var r = await fetch('/api/admin/series?key=' + encodeURIComponent(key));
  var d = await r.json();
  if (!r.ok) { box.innerHTML = '<div class="empty">' + esc(d.error || 'Error') + '</div>'; return; }
  var empty = (d.series || []).filter(function (x) { return x.episodes === 0; });
  document.getElementById('ecount').textContent = '(' + empty.length + ')';
  box.innerHTML = empty.length ? empty.map(function (s) {
    return '<div class="row"><div class="top"><div>' +
      '<div class="nm">' + esc(s.title) + '<span class="st req">' + esc(s.status) + '</span></div>' +
      '<div class="mut">' + esc(s.creator) + ' \u00b7 ' + esc(s.genre) + ' \u00b7 0 eps</div></div></div>' +
      '<div style="display:flex;gap:8px;margin-top:8px">' +
        '<button class="ok" data-ser="' + s.id + '" data-do="notify">Notify creator</button>' +
        '<button class="no" data-ser="' + s.id + '" data-do="del">Delete</button>' +
      '</div></div>';
  }).join("") : '<div class="empty">Sab series me episode hain.</div>';
}

document.addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('[data-ser]') : null;
  if (!b) return;
  var id = b.getAttribute('data-ser');
  if (b.getAttribute('data-do') === 'notify') adminNotifySeries(id);
  else adminDeleteSeries(id);
});

async function adminNotifySeries(id) {
  if (!confirm('Creator ko notify karein ki is series me content upload kare ya delete kare?')) return;
  var r = await fetch('/api/admin/series/' + id + '/notify?key=' + encodeURIComponent(key), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  var d = await r.json();
  alert(r.ok ? 'Creator ko notification bhej diya' : (d.error || 'Error'));
  loadEmptySeries();
}

async function adminDeleteSeries(id) {
  if (!confirm('Is series ko delete karein? Ye wapas nahi aayegi.')) return;
  var r = await fetch('/api/admin/series/' + id + '?key=' + encodeURIComponent(key), { method: 'DELETE' });
  var d = await r.json();
  alert(r.ok ? 'Series delete ho gayi' : (d.error || 'Error'));
  loadEmptySeries();
}

async function loadQueue() {
  var r = await fetch('/api/admin/queue?key=' + encodeURIComponent(key));
  var d = await r.json();
  if (!r.ok) { document.getElementById('queue').innerHTML = '<div class="empty">' + esc(d.error || 'Error') + '</div>'; return; }
  document.getElementById('qcount').textContent = '(' + d.total + ' pending)';
  var html = '';
  if (d.series.length) {
    html += d.series.map(function (s) {
      return '<div class="row"><div class="top"><div>' +
        '<div class="nm">' + esc(s.title) + '<span class="st req">series</span></div>' +
        '<div class="mut">' + esc(s.creator) + ' \u00b7 ' + esc(s.genre) + ' \u00b7 ' + s.episodes + ' eps' +
        (s.coverUrl ? ' \u00b7 cover hai' : '') + '</div>' +
        '<div class="mut">' + esc((s.desc || '').slice(0, 90)) + '</div></div></div>' +
        '<div><button class="ok" data-act="s-approve" data-id="' + s.id + '">Approve</button>' +
        '<button class="no" data-act="s-reject" data-id="' + s.id + '">Reject</button></div></div>';
    }).join('');
  }
  if (d.episodes.length) {
    html += d.episodes.map(function (e) {
      return '<div class="row"><div class="top"><div>' +
        '<div class="nm">' + esc(e.title) + '<span class="st req">episode</span></div>' +
        '<div class="mut">' + esc(e.seriesTitle) + ' \u00b7 ' + esc(e.creator) + ' \u00b7 ' +
        (e.free ? 'FREE' : e.price + ' coins') + '</div></div></div>' +
        '<div><button class="ok" data-act="e-approve" data-id="' + e.id + '">Approve</button>' +
        '<button class="no" data-act="e-reject" data-id="' + e.id + '">Reject</button></div></div>';
    }).join('');
  }
  document.getElementById('queue').innerHTML = html || '<div class="empty">Sab clear hai \u2014 koi pending approval nahi.</div>';
}

var allUsers = [];
function renderUsers() {
  var q = (document.getElementById('q').value || '').trim().toLowerCase();
  var list = allUsers.filter(function (u) {
    if (!q) return true;
    return (u.name || '').toLowerCase().indexOf(q) > -1 || (u.phone || '').indexOf(q) > -1;
  });
  document.getElementById('ucount').textContent = '(' + allUsers.length + ' total)';
  document.getElementById('users').innerHTML = list.length ? list.map(function (u) {
    var when = u.joinedAt ? new Date(u.joinedAt).toLocaleDateString('en-IN') : '-';
    return '<div class="row" data-uid="' + u.id + '" style="cursor:pointer"><div class="top"><div>' +
      '<div class="nm">' + esc(u.name || 'User') + (u.isCreator ? '<span class="st paid">creator</span>' : '') + '</div>' +
      '<div class="mut">' + (u.phone ? '+91 ' + esc(u.phone) : 'mobile nahi diya') + ' \u00b7 joined ' + when + '</div></div>' +
      '<div class="acc" style="font-weight:800">' + u.coins + ' coins</div></div>' +
      '<div class="grid"><span>Unlocks <b>' + u.unlocks + '</b></span>' +
      '<span>Series <b>' + u.series + '</b></span></div></div>';
  }).join('') : '<div class="empty">Koi user nahi mila.</div>';
}
function userModal(u) {
  var old = document.getElementById('umodal');
  if (old) old.remove();
  var wa = u.phone ? ('https://wa.me/91' + u.phone + '?text=' + encodeURIComponent('Namaste ' + (u.name || '') + ', PocketPro se...')) : '';
  var m = document.createElement('div');
  m.id = 'umodal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);display:flex;align-items:flex-end;z-index:99';
  m.innerHTML = '<div style="width:100%;max-width:520px;margin:0 auto;background:#141018;border:1px solid #2a2130;border-radius:18px 18px 0 0;padding:16px">' +
    '<div style="font-size:16px;font-weight:800;color:#fff">' + esc(u.name || 'User') + '</div>' +
    '<div style="font-size:12.5px;color:#b9aec4;margin:4px 0 14px">' + (u.phone ? '+91 ' + esc(u.phone) : 'mobile nahi hai') + '</div>' +
    (u.phone ? '<button class="ok" id="uwa" style="width:100%;margin-bottom:8px">WhatsApp message bhejein</button>' : '') +
    '<button class="ok" id="unotif" style="width:100%;margin-bottom:8px;background:#2a2130">Is user ko notification bhejein</button>' +
    (u.phone ? '<button class="ok" id="ucopy" style="width:100%;margin-bottom:8px;background:#2a2130">Number copy karein</button>' : '') +
    '<button class="no" id="uclose" style="width:100%">Band karein</button>' +
  '</div>';
  document.body.appendChild(m);
  m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
  document.getElementById('uclose').onclick = function () { m.remove(); };
  var waBtn = document.getElementById('uwa');
  if (waBtn) waBtn.onclick = function () { window.open(wa, '_blank'); m.remove(); };
  var cp = document.getElementById('ucopy');
  if (cp) cp.onclick = function () {
    try { navigator.clipboard.writeText(u.phone); cp.textContent = 'Copy ho gaya'; } catch (e) { alert(u.phone); }
  };
  document.getElementById('unotif').onclick = function () {
    m.remove();
    var tab = [...document.querySelectorAll('.tab')].find(function (x) { return x.textContent.indexOf('Notify') > -1; });
    if (tab) tab.click();
    setTimeout(function () {
      document.getElementById('segPick').click();
      notifSel = {}; notifSel[u.id] = true;
      loadNotifUsers();
    }, 300);
  };
}

document.getElementById('users').addEventListener('click', function (e) {
  var row = e.target.closest ? e.target.closest('[data-uid]') : null;
  if (!row) return;
  var id = row.getAttribute('data-uid');
  var u = allUsers.filter(function (x) { return x.id === id; })[0];
  if (u) userModal(u);
});

document.addEventListener('click', function (e) {
  var pick = e.target.closest ? e.target.closest('[data-pbanner]') : null;
  if (pick) {
    var id = pick.getAttribute('data-pbanner');
    var inp = document.querySelector('[data-pfile="' + id + '"]');
    if (inp) inp.click();
    return;
  }
  var del = e.target.closest ? e.target.closest('[data-pdel]') : null;
  if (del) {
    var sid = del.getAttribute('data-pdel');
    if (!confirm('Custom banner hatayein?')) return;
    fetch('/api/admin/series/' + sid + '/promo-banner?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ img: '' })
    }).then(function () { loadSeries(); });
  }
});

document.addEventListener('change', function (e) {
  var inp = e.target;
  if (!inp || !inp.getAttribute || !inp.getAttribute('data-pfile')) return;
  var sid = inp.getAttribute('data-pfile');
  var f = inp.files && inp.files[0];
  if (!f) return;
  if (f.size > 800 * 1024) { alert('Banner 800KB se chhota rakhein'); inp.value = ''; return; }
  var fr = new FileReader();
  fr.onload = function () {
    fetch('/api/admin/series/' + sid + '/promo-banner?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ img: String(fr.result || '') })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.error) { alert(d.error); return; }
      alert('Custom banner lag gaya');
      loadSeries();
    });
  };
  fr.readAsDataURL(f);
});

document.getElementById('uexport').addEventListener('click', function () {
  window.open('/api/admin/users.csv?key=' + encodeURIComponent(key), '_blank');
});

async function loadUsers() {
  var r = await fetch('/api/admin/users?key=' + encodeURIComponent(key));
  var d = await r.json();
  if (!r.ok) { document.getElementById('users').innerHTML = '<div class="empty">' + esc(d.error || 'Error') + '</div>'; return; }
  allUsers = d.users || [];
  renderUsers();
}
document.getElementById('q').addEventListener('input', renderUsers);

async function loadPayouts() {
  var r = await fetch('/api/admin/payouts?key=' + encodeURIComponent(key));
  var d = await r.json();
  if (!r.ok) {
    document.getElementById('payouts').innerHTML = '<div class="empty">' + esc(d.error || 'Error') + '</div>';
    return;
  }
  document.getElementById('payouts').innerHTML = d.payouts.length ? d.payouts.map(function (p) {
    var cls = p.status === 'paid' ? 'paid' : (p.status === 'rejected' ? 'rej' : 'req');
    return '<div class="row"><div class="top"><div class="nm">' + esc(p.userName) + '</div>' +
      '<span class="st ' + cls + '">' + p.status + '</span></div>' +
      '<div class="mut">' + esc(p.upi) + ' \u00b7 ' + p.coins + ' coins \u00b7 ' + money(p.inr) + '</div>' +
      (p.status === 'requested'
        ? '<div><button class="ok" data-act="paid" data-id="' + p.id + '">Mark paid</button>' +
          '<button class="no" data-act="reject" data-id="' + p.id + '">Reject</button></div>'
        : '') + '</div>';
  }).join('') : '<div class="empty">Abhi koi payout request nahi.</div>';
}

document.addEventListener('click', async function (e) {
  var b = e.target.closest('[data-act]');
  if (!b) return;
  var action = b.getAttribute('data-act');
  var id = b.getAttribute('data-id');

  if (action === 'u-logout') { uploadSeriesId = null; uLogout('Logout ho gaya — dobara login karein'); return; }
  if (action === 'us-open') { uploadSeriesId = id; renderSeriesDetail(); return; }
  if (action === 'us-back') { uploadSeriesId = null; renderSeriesList(); return; }

  if (action === 'place') {
    var place = b.getAttribute('data-place');
    var sr = await fetch('/api/admin/placement?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seriesId: id, placement: place })
    });
    var sd = await sr.json();
    if (!sr.ok) { alert(sd.error || 'Error'); return; }
    loadSeries();
    return;
  }

  if (action === 'pricing') {
    var fi = document.querySelector('[data-free="' + id + '"]');
    var pi = document.querySelector('[data-price="' + id + '"]');
    var fc = fi ? parseInt(fi.value, 10) : 0;
    var pr2 = pi ? parseInt(pi.value, 10) : 20;
    var r2 = await fetch('/api/admin/series/' + id + '/pricing?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ freeCount: fc, price: pr2 })
    });
    var d2 = await r2.json();
    if (!r2.ok) { alert(d2.error || 'Error'); return; }
    alert('Save ho gaya — ' + d2.episodes + ' episodes me ' + d2.freeCount + ' free, baaki ' + d2.price + ' coins');
    loadSeries();
    return;
  }

  if (action === 'promo') {
    var days = parseInt(b.getAttribute('data-days'), 10) || 0;
    b.disabled = true;
    var pr = await fetch('/api/admin/promote?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seriesId: id, days: days })
    });
    var pd = await pr.json();
    if (!pr.ok) { alert(pd.error || 'Error'); b.disabled = false; return; }
    loadSeries(); loadOverview();
    return;
  }

  if (action === 's-approve' || action === 's-reject' || action === 'e-approve' || action === 'e-reject') {
    var isSeries = action.indexOf('s-') === 0;
    var act = (action.indexOf('approve') > -1) ? 'approve' : 'reject';
    var url = '/api/admin/' + (isSeries ? 'series' : 'episodes') + '/' + id + '/review?key=' + encodeURIComponent(key);
    b.disabled = true;
    var rr = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: act }) });
    var dd = await rr.json();
    if (!rr.ok) { alert(dd.error || 'Error'); b.disabled = false; return; }
    loadQueue();
  loadEmptySeries(); loadSeries(); loadOverview();
    return;
  }

  if (action === 'paid' && !confirm('Paisa bhej diya? Mark paid?')) return;
  b.disabled = true;
  var r = await fetch('/api/admin/payouts/' + id + '?key=' + encodeURIComponent(key), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: action })
  });
  var d = await r.json();
  if (!r.ok) { alert(d.error || 'Error'); b.disabled = false; return; }
  loadOverview(); loadPayouts();
});

var utoken = localStorage.getItem('pp_admin_token') || '';

function uauth() { return { 'Authorization': 'Bearer ' + utoken }; }
function ujson() { return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + utoken }; }

function showUpload() {
  if (utoken) {
    document.getElementById('ustatus').textContent = 'Logged in';
    document.getElementById('ulogin').style.display = 'none';
    document.getElementById('uforms').style.display = 'block';
    loadMySeries();
  } else {
    document.getElementById('ulogin').style.display = 'block';
    document.getElementById('uforms').style.display = 'none';
  }
}

document.getElementById('uloginBtn').addEventListener('click', async function () {
  var phone = document.getElementById('uphone').value.trim();
  if (!phone) { alert('Mobile number daalein'); return; }
  var r = await fetch('/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'PocketPro Team', phone: phone })
  });
  var d = await r.json();
  if (!r.ok) { alert(d.error || 'Login fail'); return; }
  utoken = d.token;
  localStorage.setItem('pp_admin_token', utoken);
  document.getElementById('ustatus').textContent = d.user.isAdmin
    ? 'Logged in (admin) — series seedha live jayegi'
    : 'Logged in, par ye number ADMIN_PHONES me nahi hai — series approval me jayegi';
  showUpload();
});

var _adminCats = ${JSON.stringify(CATS)};
document.getElementById('scat').addEventListener('change', function () {
  var c = _adminCats.find(function (x) { return x.id === this.value; }, this);
  var sub = document.getElementById('ssub');
  sub.innerHTML = (c ? c.subs : []).map(function (g) { return '<option value="' + g + '">' + g + '</option>'; }).join('');
});

document.getElementById('screate').addEventListener('click', async function () {
  var title = document.getElementById('stitle').value.trim();
  if (!title) { alert('Series ka naam likhiye'); return; }
  var r = await fetch('/api/series', {
    method: 'POST', headers: ujson(),
    body: JSON.stringify({
      title: title,
      cat: document.getElementById('scat').value,
      genre: document.getElementById('ssub').value,
      desc: document.getElementById('sdesc').value.trim()
    })
  });
  var d = await r.json();
  if (!r.ok) { alert(d.error || 'Error'); return; }
  document.getElementById('stitle').value = '';
  document.getElementById('sdesc').value = '';
  document.getElementById('smsg').textContent = 'Series ban gayi — status: ' + (d.series.status || 'approved');
  loadMySeries();
});

var uploadSeriesId = null;

function uLogout(msg) {
  utoken = '';
  localStorage.removeItem('pp_admin_token');
  document.getElementById('ulogin').style.display = 'block';
  document.getElementById('uforms').style.display = 'none';
  document.getElementById('ustatus').textContent = msg || 'Login karein';
}

async function fetchMine() {
  var r = await fetch('/api/bootstrap', { headers: uauth() });
  if (r.status === 401) { uLogout('Session khatam ho gaya — dobara login karein'); return null; }
  if (!r.ok) return null;
  var d = await r.json();
  if (!d.user) { uLogout('Session khatam - dobara login karein'); return null; }
  return (d.series || []).filter(function (s) { return s.mine; });
}

async function loadMySeries() {
  if (uploadSeriesId) return renderSeriesDetail();
  return renderSeriesList();
}

async function renderSeriesList() {
  var box = document.getElementById('slist');
  var mine = await fetchMine();
  if (!mine) { box.innerHTML = '<div class="empty">Login dobara karein</div>'; return; }
  var head = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
    '<div class="mut">Logged in as admin</div>' +
    '<button class="gh" data-act="u-logout" style="margin:0;padding:6px 10px;font-size:12px">Logout</button></div>';
  box.innerHTML = head + (mine.length ? mine.map(function (s) {
    return '<div class="row" data-act="us-open" data-id="' + s.id + '" style="cursor:pointer">' +
      '<div class="top"><div>' +
        '<div class="nm">' + esc(s.title) + ' <span class="st ' + ((s.status || 'approved') === 'approved' ? 'paid' : 'req') + '">' + (s.status || 'approved') + '</span></div>' +
        '<div class="mut">' + s.episodes.length + ' episodes \u00b7 ' + esc(s.genre) + '</div>' +
      '</div><div class="mut" style="font-size:18px">\u203a</div></div></div>';
  }).join('') : '<div class="empty">Abhi koi series nahi \u2014 upar se banao.</div>');
}

async function renderSeriesDetail() {
  var box = document.getElementById('slist');
  var mine = await fetchMine();
  if (!mine) { box.innerHTML = '<div class="empty">Login dobara karein</div>'; return; }
  var s = mine.filter(function (x) { return x.id === uploadSeriesId; })[0];
  if (!s) { uploadSeriesId = null; return renderSeriesList(); }

  var eps = s.episodes.map(function (e) {
    return '<div class="row" style="padding:8px 10px;margin-bottom:6px"><div class="top"><div>' +
      '<div class="nm" style="font-size:13px">' + esc(e.title) + '</div>' +
      '<div class="mut">' + (e.free ? 'FREE' : (e.price + ' coins')) + ' \u00b7 ' + (e.status || 'published') + ' \u00b7 ' + (e.plays || 0) + ' plays</div>' +
    '</div></div></div>';
  }).join('');

  box.innerHTML = '<div class="row">' +
    '<div style="display:flex;gap:8px;margin-bottom:12px">' +
      '<button class="gh" data-act="us-back" style="margin:0">\u2039 Wapas</button>' +
      '<button class="gh" data-act="u-logout" style="margin:0">Logout</button>' +
    '</div>' +
    '<div class="nm" style="font-size:16px">' + esc(s.title) +
      ' <span class="st ' + ((s.status || 'approved') === 'approved' ? 'paid' : 'req') + '">' + (s.status || 'approved') + '</span></div>' +
    '<div class="mut">' + s.episodes.length + ' episodes \u00b7 ' + esc(s.genre) + '</div>' +
    '<div style="margin-top:12px"><label class="gh" style="display:inline-block;padding:9px 13px;border-radius:8px;cursor:pointer;margin:0">' +
      'Cover (JPG/PNG)<input type="file" accept="image/jpeg,image/png" style="display:none" data-cover="' + s.id + '"></label></div>' +
    '<h2 style="margin:18px 0 8px;font-size:14px">Episodes (' + s.episodes.length + ')</h2>' +
    (eps || '<div class="empty">Abhi koi episode nahi \u2014 neeche se add karo.</div>') +
    '<h2 style="margin:18px 0 8px;font-size:14px">Bulk episode upload</h2>' +
    '<p class="mut" style="margin:0 0 8px">Ek saath kai audio files chuno \u2014 EP NO: 1, 2, 3... khud lag jayega (file ke naam se).</p>' +
    '<label class="gh" style="display:block;padding:11px 13px;border-radius:8px;cursor:pointer;margin:0;text-align:center">' +
      'Audio files chuno + upload<input type="file" accept="audio/*" multiple style="display:none" data-epbulk="' + s.id + '"></label>' +
    '<div id="bulklog-' + s.id + '" class="mut" style="margin-top:8px;white-space:pre-line;font-size:12px"></div>' +
  '</div>';
}

function probeDur(file) {
  return new Promise(function (resolve) {
    try {
      var url = URL.createObjectURL(file);
      var a = new Audio();
      a.preload = 'metadata';
      a.onloadedmetadata = function () { resolve(Math.round(a.duration || 0)); URL.revokeObjectURL(url); };
      a.onerror = function () { resolve(0); URL.revokeObjectURL(url); };
      a.src = url;
    } catch (e) { resolve(0); }
  });
}

document.addEventListener('change', async function (e) {
  var t = e.target;
  if (!t || !t.dataset) return;

  if (t.dataset.banner) {
    var fb = t.files && t.files[0];
    if (!fb) return;
    if (['image/jpeg', 'image/jpg', 'image/png'].indexOf(String(fb.type).toLowerCase()) < 0) { alert('Sirf JPG ya PNG'); return; }
    var rb = await fetch('/api/series/' + t.dataset.banner + '/banner', {
      method: 'PUT', headers: { 'Content-Type': fb.type, 'Authorization': 'Bearer ' + utoken }, body: fb
    });
    var db2 = await rb.json();
    if (!rb.ok) { alert(db2.error || 'Banner fail'); return; }
    alert('Banner lag gaya');
    loadMySeries();
    return;
  }

  if (t.dataset.cover) {
    var f = t.files && t.files[0];
    if (!f) return;
    if (['image/jpeg', 'image/jpg', 'image/png'].indexOf(String(f.type).toLowerCase()) < 0) { alert('Sirf JPG ya PNG'); return; }
    var rc = await fetch('/api/series/' + t.dataset.cover + '/cover', {
      method: 'PUT', headers: { 'Content-Type': f.type, 'Authorization': 'Bearer ' + utoken }, body: f
    });
    var dc = await rc.json();
    if (!rc.ok) { alert(dc.error || 'Cover fail'); return; }
    alert('Cover lag gaya');
    loadMySeries();
    return;
  }

  if (t.dataset.epbulk) {
    var bsid = t.dataset.epbulk;
    var files = Array.prototype.slice.call(t.files || []);
    if (!files.length) return;
    var log = document.getElementById('bulklog-' + bsid);
    var setLog = function (msg) { if (log) log.textContent = msg; };
    var sObj = null;
    try { sObj = (await (await fetch('/api/bootstrap')).json()).series.find(function (x) { return x.id === bsid; }); } catch (e0) {}
    var base = (sObj && sObj.episodes ? sObj.episodes.length : 0);
    setLog('0/' + files.length + ' upload ho raha hai...');
    var okCount = 0, failCount = 0;
    for (var bi = 0; bi < files.length; bi++) {
      var bf2 = files[bi];
      var nm = (bf2.name || ('Episode ' + (bi + 1))).replace(/\.[a-z0-9]+$/i, '').trim().slice(0, 70);
      var title = 'EP NO: ' + (base + bi + 1) + ' \u2014 ' + nm;
      setLog('(' + (bi + 1) + '/' + files.length + ') ' + nm + ' \u2014 upload ho raha hai...');
      try {
        var bdur = await probeDur(bf2);
        var cr = await fetch('/api/episodes', {
          method: 'POST', headers: ujson(),
          body: JSON.stringify({ seriesId: bsid, title: title, dur: bdur, mime: bf2.type || 'audio/mpeg', size: bf2.size })
        });
        var cd = await cr.json();
        if (!cr.ok) throw new Error(cd.error || 'create fail');
        var eid = cd.episode.id;
        var up2 = cd.upload || {};
        var done = false;
        if (up2.mode === 's3' && up2.url) {
          try {
            var hd2 = Object.assign({}, up2.headers || {});
            var ru2 = await fetch(up2.url, { method: up2.method || 'PUT', headers: hd2, body: bf2 });
            if (ru2.ok) done = true;
          } catch (e1) { done = false; }
        }
        if (!done) {
          // server ke through upload (R2 direct fail hone par bhi chalega)
          var srvUp = await fetch('/api/episodes/' + eid + '/file', {
            method: 'PUT', headers: { 'Content-Type': bf2.type || 'audio/mpeg', 'Authorization': 'Bearer ' + utoken }, body: bf2
          });
          if (!srvUp.ok) {
            var se = await srvUp.json().catch(function () { return {}; });
            throw new Error(se.error || 'upload fail');
          }
        }
        var pr2 = await fetch('/api/episodes/' + eid + '/publish', { method: 'POST', headers: ujson(), body: '{}' });
        var pd2 = await pr2.json();
        if (!pr2.ok) throw new Error(pd2.error || 'publish fail');
        okCount++;
      } catch (e2) {
        failCount++;
        setLog('(' + (bi + 1) + '/' + files.length + ') ' + nm + ' \u2014 FAIL: ' + (e2.message || ''));
        await new Promise(function (r) { setTimeout(r, 700); });
      }
    }
    setLog('Ho gaya: ' + okCount + ' live, ' + failCount + ' fail');
    alert('Bulk upload khatam \u2014 ' + okCount + ' episodes live' + (failCount ? ', ' + failCount + ' fail' : ''));
    loadMySeries();
    return;
  }

  if (t.dataset.epaudio) {
    var sid = t.dataset.epaudio;
    var file = t.files && t.files[0];
    if (!file) return;
    var titleEl = document.querySelector('[data-eptitle="' + sid + '"]');
    var priceEl = document.querySelector('[data-epprice="' + sid + '"]');
    var title = (titleEl && titleEl.value.trim()) || 'Episode';
    var price = parseInt((priceEl && priceEl.value) || '0', 10) || 0;
    var dur = await probeDur(file);
    var rm = await fetch('/api/episodes', {
      method: 'POST', headers: ujson(),
      body: JSON.stringify({ seriesId: sid, title: title, free: price <= 0, price: price, dur: dur, mime: file.type || 'audio/mpeg', size: file.size })
    });
    var dm = await rm.json();
    if (!rm.ok) { alert(dm.error || 'Episode create fail'); return; }
    var up = dm.upload;
    var hd = Object.assign({}, up.headers || {});
    if (up.mode === 'local') hd['Authorization'] = 'Bearer ' + utoken;
    var ru = await fetch(up.url, { method: up.method || 'PUT', headers: hd, body: file });
    if (!ru.ok) { alert('Audio upload fail (' + ru.status + ')'); return; }
    var rp = await fetch('/api/episodes/' + dm.episode.id + '/publish', { method: 'POST', headers: ujson(), body: '{}' });
    var dp = await rp.json();
    if (!rp.ok) { alert(dp.error || 'Publish fail'); return; }
    alert(dp.pending ? 'Episode approval ke liye bheja gaya' : 'Episode LIVE ho gaya');
    loadMySeries();
  }
});

async function loadNotifs() {
  var r = await fetch('/api/admin/notify?key=' + encodeURIComponent(key));
  var d = await r.json();
  if (!r.ok) { document.getElementById('nlist').innerHTML = '<div class="empty">' + esc(d.error || 'Error') + '</div>'; return; }
  document.getElementById('ninfo').textContent = 'Total users: ' + d.users;
  document.getElementById('nlist').innerHTML = d.notifications.length ? d.notifications.map(function (n) {
    var when = new Date(n.at).toLocaleString('en-IN');
    return '<div class="nrow">' +
      (n.img ? '<img class="nthumb" src="' + n.img + '" alt="">' : '') +
      '<div style="flex:1;min-width:0">' +
        '<div class="nm">' + esc(n.title) + '</div>' +
        '<div class="mut">' + esc(n.body || '') + '</div>' +
        '<div class="mut small">' + when + (n.to ? ' \u00b7 sirf ek user' : ' \u00b7 sabhi users') + '</div>' +
      '</div>' +
      '<button class="no del" data-delnotif="' + n.id + '">Delete</button>' +
    '</div>';
  }).join('') : '<div class="empty">Abhi koi notification nahi bheji.</div>';
}

var notifImg = "";
var notifMode = "all";
var notifSel = {};
var notifUsers = [];

async function loadNotifUsers() {
  var r = await fetch('/api/admin/users?key=' + encodeURIComponent(key));
  var d = await r.json().catch(function () { return {}; });
  notifUsers = (d.users || []).map(function (u) {
    return { id: u.id, name: u.name || "(no name)", phone: u.phone || "", username: u.username || "" };
  });
  renderNotifUsers();
}

function renderNotifUsers() {
  var q = (document.getElementById('nsearch').value || '').toLowerCase().trim();
  var list = notifUsers.filter(function (u) {
    if (!q) return true;
    return (u.name || '').toLowerCase().indexOf(q) > -1 ||
      (u.phone || '').indexOf(q) > -1 ||
      (u.username || '').toLowerCase().indexOf(q) > -1;
  }).slice(0, 200);
  document.getElementById('nusers').innerHTML = list.length ? list.map(function (u) {
    var on = !!notifSel[u.id];
    var nm = (u.name && String(u.name).trim()) ? String(u.name).trim() : (u.phone || 'User');
    var meta = (u.phone || 'no number') + (u.username ? ' \u00b7 @' + u.username : '');
    return '<label class="urow" style="display:flex;align-items:center;justify-content:space-between;gap:12px;' +
        'padding:12px;border-bottom:1px solid #221a29;cursor:pointer;' + (on ? 'background:rgba(255,45,120,.14);' : '') + '">' +
      '<span style="display:block;flex:1;min-width:0;text-align:left">' +
        '<span style="display:block;font-size:15px;font-weight:800;line-height:1.25;color:#ffffff">' + esc(nm) + '</span>' +
        '<span style="display:block;font-size:12.5px;line-height:1.3;margin-top:3px;color:#b9aec4">' + esc(meta) + '</span>' +
      '</span>' +
      '<input type="checkbox" data-uid="' + u.id + '"' + (on ? ' checked' : '') + ' style="width:24px;height:24px;flex:none;accent-color:#ff2d78">' +
    '</label>';
  }).join('') : '<div class="empty">Koi user nahi mila.</div>';
  var n = Object.keys(notifSel).filter(function (k) { return notifSel[k]; }).length;
  document.getElementById('nselinfo').textContent = n + ' chune hue';
}

document.getElementById('nsearch').addEventListener('input', renderNotifUsers);

document.getElementById('nusers').addEventListener('change', function (e) {
  var cb = e.target;
  if (!cb || !cb.getAttribute) return;
  var id = cb.getAttribute('data-uid');
  if (!id) return;
  notifSel[id] = cb.checked;
  renderNotifUsers();
});

document.querySelectorAll('.seg').forEach(function (b) {
  b.addEventListener('click', function () {
    notifMode = b.getAttribute('data-seg');
    document.querySelectorAll('.seg').forEach(function (x) { x.classList.toggle('on', x === b); });
    document.getElementById('npick').style.display = notifMode === 'pick' ? '' : 'none';
    if (notifMode === 'pick' && !notifUsers.length) loadNotifUsers();
  });
});

document.getElementById('nimg').addEventListener('change', function (e) {
  var f = e.target.files && e.target.files[0];
  if (!f) return;
  if (f.size > 600 * 1024) { alert('Banner 600KB se chhota rakhein'); e.target.value = ''; return; }
  var fr = new FileReader();
  fr.onload = function () {
    notifImg = String(fr.result || '');
    document.getElementById('nprev').innerHTML = '<img class="nprev" src="' + notifImg + '" alt="">';
    document.getElementById('nimgclear').style.display = '';
  };
  fr.readAsDataURL(f);
});

document.getElementById('nimgclear').addEventListener('click', function () {
  notifImg = '';
  document.getElementById('nimg').value = '';
  document.getElementById('nprev').innerHTML = '';
  this.style.display = 'none';
});

document.getElementById('nlist').addEventListener('click', async function (e) {
  var b = e.target.closest ? e.target.closest('[data-delnotif]') : null;
  if (!b) return;
  if (!confirm('Ye notification delete karein?')) return;
  var r = await fetch('/api/admin/notify/' + b.getAttribute('data-delnotif') + '?key=' + encodeURIComponent(key), { method: 'DELETE' });
  var d = await r.json().catch(function () { return {}; });
  if (!r.ok) { alert(d.error || 'Delete fail'); return; }
  loadNotifs();
});

document.getElementById('nsend').addEventListener('click', async function () {
  var title = document.getElementById('ntitle').value.trim();
  var body = document.getElementById('nbody').value.trim();
  if (!title) { alert('Title likhiye'); return; }
  var targets = notifMode === 'pick' ? Object.keys(notifSel).filter(function (k) { return notifSel[k]; }) : [];
  if (notifMode === 'pick' && !targets.length) { alert('Kam se kam ek user chunein'); return; }
  var r = await fetch('/api/admin/notify?key=' + encodeURIComponent(key), {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: title, body: body, img: notifImg, targets: targets })
  });
  var d = await r.json();
  if (!r.ok) { alert(d.error || 'Error'); return; }
  if (notifMode === 'pick') { notifSel = {}; renderNotifUsers(); }
  document.getElementById('ntitle').value = '';
  document.getElementById('nbody').value = '';
  notifImg = '';
  document.getElementById('nprev').innerHTML = '';
  document.getElementById('nimg').value = '';
  document.getElementById('nimgclear').style.display = 'none';
  loadNotifs();
});

document.getElementById('bkpBtn').addEventListener('click', async function () {
  var r = await fetch('/api/admin/backup?key=' + encodeURIComponent(key));
  if (!r.ok) { alert('Backup fail'); return; }
  var blob = await r.blob();
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'pocketpro-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  document.getElementById('bkpMsg').textContent = 'Backup download ho gaya';
});

document.getElementById('rstFile').addEventListener('change', async function (e) {
  var f = e.target.files && e.target.files[0];
  if (!f) return;
  if (!confirm('Restore karne se abhi ka data replace ho jayega. Aage badhein?')) return;
  var text = await f.text();
  var payload;
  try { payload = JSON.parse(text); } catch (err) { alert('JSON galat hai'); return; }
  var r = await fetch('/api/admin/restore?key=' + encodeURIComponent(key), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
  });
  var d = await r.json();
  if (!r.ok) { alert(d.error || 'Restore fail'); return; }
  document.getElementById('bkpMsg').textContent = 'Restore ho gaya: ' + d.users + ' users, ' + d.series + ' series, ' + d.episodes + ' episodes';
  loadAll();
});

function loadAll() { loadOverview(); loadActive(); loadStorage(); loadPayouts(); loadUsers(); loadSeries(); loadQueue(); loadEmptySeries(); loadGrowth(); loadNotifs(); }
loadAll(); setInterval(loadAll, 30000);
</script></body></html>`;


function isAdmin(req) {
  const k = String(req.query.key || req.headers["x-admin-key"] || "");
  if (ADMIN_KEY && k === ADMIN_KEY) return true;
  return isAdminUser(authUser(req));
}
function priceForCoins(coins) {
  const p = PACKS.find(function (x) { return x.coins === coins; });
  return p ? p.price : Math.round(coins * COIN_VALUE_INR);
}

function adminOverview() {
  const topups = db.ledger.filter(function (l) { return l.kind === "topup"; });
  const coinsSold = topups.reduce(function (a, l) { return a + (l.coins || 0); }, 0);
  const inrCollected = topups.reduce(function (a, l) {
    return a + (l.inr || priceForCoins(l.coins || 0));
  }, 0);

  const promoRows = db.ledger.filter(function (l) { return l.kind === "promo"; });
  const promoInr = promoRows.reduce(function (a, l) { return a + (l.inr || 0); }, 0);

  const spends = db.ledger.filter(function (l) { return l.kind === "coins"; });
  const coinsSpent = spends.reduce(function (a, l) { return a + (l.coins || 0); }, 0);

  const creators = [];
  db.users.forEach(function (u) {
    const hasSeries = db.series.some(function (x) { return x.userId === u.id; });
    if (!hasSeries) return;
    const st = creatorStats(u);
    creators.push({
      id: u.id, name: u.name, upi: u.upi || "",
      series: db.series.filter(function (x) { return x.userId === u.id; }).length,
      plays: st.totals.plays, unlocks: st.totals.unlocks,
      earnedCoins: st.wallet.earnedCoins, earnedInr: st.wallet.earnedInr,
      paidInr: Math.round(st.wallet.paidCoins * COIN_VALUE_INR),
      pendingInr: Math.round(st.wallet.pendingCoins * COIN_VALUE_INR),
      availableInr: st.wallet.availableInr,
      dueInr: Math.max(0, st.wallet.earnedInr - Math.round(st.wallet.paidCoins * COIN_VALUE_INR))
    });
  });
  creators.sort(function (a, b) { return b.dueInr - a.dueInr; });

  const creatorEarnedCoins = creators.reduce(function (a, c) { return a + c.earnedCoins; }, 0);
  const walletCoins = db.users.reduce(function (a, u) { return a + (u.coins || 0); }, 0);

  return {
    money: {
      coinsSold: coinsSold,
      inrCollected: inrCollected,
      coinsSpent: coinsSpent,
      creatorEarnedCoins: creatorEarnedCoins,
      creatorEarnedInr: Math.round(creatorEarnedCoins * COIN_VALUE_INR),
      creatorPaidInr: creators.reduce(function (a, c) { return a + c.paidInr; }, 0),
      creatorPendingInr: creators.reduce(function (a, c) { return a + c.pendingInr; }, 0),
      creatorAvailableInr: creators.reduce(function (a, c) { return a + c.availableInr; }, 0),
      creatorDueInr: creators.reduce(function (a, c) { return a + c.dueInr; }, 0),
      platformCoins: Math.max(0, coinsSpent - creatorEarnedCoins),
      platformInr: Math.round(Math.max(0, coinsSpent - creatorEarnedCoins) * COIN_VALUE_INR),
      walletCoins: walletCoins,
      walletInr: Math.round(walletCoins * COIN_VALUE_INR),
      promoInr: promoInr,
      promoCount: promoRows.length,
      sharePct: Math.round(CREATOR_SHARE * 100),
      coinValueInr: COIN_VALUE_INR
    },
    creators: creators
  };
}

app.get("/api/admin/users.csv", function (req, res) {
  if (!isAdmin(req)) return res.status(401).send("Admin access nahi hai");
  const rows = db.users.map(function (u) {
    const series = db.series.filter(function (x) { return x.userId === u.id; }).length;
    const unlocks = db.unlocks.filter(function (x) { return x.userId === u.id; }).length;
    return [
      u.name || "", u.phone || "", u.username || "", u.email || "",
      u.coins || 0, unlocks, series,
      u.createdAt ? new Date(u.createdAt).toISOString().slice(0, 19).replace("T", " ") : ""
    ];
  });
  const head = ["Name", "Mobile", "Username", "Email", "Coins", "Unlocks", "Series", "Joined"];
  const esc = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
  const csv = "\ufeff" + [head.map(esc).join(",")].concat(rows.map(function (r) { return r.map(esc).join(","); })).join("\r\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", "attachment; filename=pocketpro-users-" + new Date().toISOString().slice(0, 10) + ".csv");
  res.send(csv);
});

app.get("/api/admin/users", function (req, res) {
  if (!ADMIN_KEY) return res.status(503).json({ error: "ADMIN_KEY set nahi hai" });
  if (!isAdmin(req)) return res.status(401).json({ error: "Galat admin key" });
  const rows = db.users.map(function (u) {
    const series = db.series.filter(function (x) { return x.userId === u.id; }).length;
    const unlocks = db.unlocks.filter(function (x) { return x.userId === u.id; }).length;
    return {
      id: u.id, name: u.name, phone: u.phone || "",
      coins: u.coins || 0, series: series, unlocks: unlocks,
      isCreator: series > 0,
      joinedAt: u.createdAt || 0, lastLoginAt: u.lastLoginAt || u.createdAt || 0
    };
  }).sort(function (a, b) { return b.joinedAt - a.joinedAt; });
  res.json({ total: rows.length, users: rows });
});

app.get("/api/admin/overview", function (req, res) {
  if (!ADMIN_KEY) return res.status(503).json({ error: "ADMIN_KEY set nahi hai" });
  if (!isAdmin(req)) return res.status(401).json({ error: "Galat admin key" });
  res.json(adminOverview());
});

app.get("/api/admin/payouts", function (req, res) {
  if (!ADMIN_KEY) return res.status(503).json({ error: "ADMIN_KEY set nahi hai (Render env me daalein)" });
  if (!isAdmin(req)) return res.status(401).json({ error: "Galat admin key" });
  const rows = db.payouts.slice().reverse().map(function (p) {
    const u = db.users.find(function (x) { return x.id === p.userId; }) || {};
    return {
      id: p.id, userName: u.name || "?", upi: p.upi, coins: p.coins, inr: p.inr,
      status: p.status, at: p.at, paidAt: p.paidAt || 0
    };
  });
  res.json({ payouts: rows, summary: {
    requested: rows.filter(function (r) { return r.status === "requested"; }).length,
    totalInr: rows.filter(function (r) { return r.status === "requested"; })
      .reduce(function (a, r) { return a + r.inr; }, 0)
  } });
});
app.post("/api/admin/payouts/:id", function (req, res) {
  if (!ADMIN_KEY) return res.status(503).json({ error: "ADMIN_KEY set nahi hai" });
  if (!isAdmin(req)) return res.status(401).json({ error: "Galat admin key" });
  const p = db.payouts.find(function (x) { return x.id === req.params.id; });
  if (!p) return res.status(404).json({ error: "Payout nahi mila" });
  const action = (req.body || {}).action;
  if (action === "paid") { p.status = "paid"; p.paidAt = Date.now(); }
  else if (action === "reject") { p.status = "rejected"; p.paidAt = Date.now(); }
  else return res.status(400).json({ error: "action paid ya reject hona chahiye" });
  store.save();
  res.json({ ok: true, payout: p });
});

app.get("/admin", function (req, res) {
  res.set("Content-Type", "text/html; charset=utf-8");
  res.send(ADMIN_HTML);
});

app.get("/api/app/latest", function (req, res) {
  res.set("Access-Control-Allow-Origin", "*");
  res.json({
    versionCode: Number(process.env.APP_VERSION_CODE || 94),
    versionName: String(process.env.APP_VERSION_NAME || "11.0"),
    apkUrl: String(process.env.APK_URL || (BASE_URL + "/pocketpro.apk")),
    notes: String(process.env.APP_NOTES || "Naya update — behtar player aur fixes"),
    minSupported: Number(process.env.APP_MIN_VERSION || 1)
  });
});

app.get("/api/health", function (req, res) {
  res.json({ ok: true, storage: storage.mode, db: (store.pg ? "postgres" : "file"), dbConnected: !!(store.pgState && store.pgState.connected), dbError: (store.pgState && store.pgState.lastError) || null, lastSaveAt: (store.pgState && store.pgState.lastSaveAt) || 0, series: db.series.length, episodes: db.episodes.length, uptime: process.uptime() });
});

store.init().then(function () {
  seed.ensure(db, store);
  try { backfillStorage(false).catch(function () {}); } catch (e0) {}
  app.listen(PORT, function () {
    console.log("PocketPro API on http://localhost:" + PORT + "  (storage: " + storage.mode + ", db: " + (store.pg ? "postgres" : "file") + ")");
  });
}).catch(function (e) {
  console.error("Boot fail:", e.message);
  try { seed.ensure(db, store); } catch (e2) {}
  app.listen(PORT, function () { console.log("PocketPro API (db init fail) on " + PORT); });
});
