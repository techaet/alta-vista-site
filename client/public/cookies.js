// Aviso de cookies (LGPD; pedido do Leonardo em 11/12/2026).
// Carrega ANTES do Google tag e do pixel da Meta: sem o "Aceitar", o Analytics conta a visita sem cookies
// e o pixel não envia nada (fbq consent revoke segura os eventos até o aceite).
// A escolha fica em localStorage "av-cookies" ("sim" | "nao"); a central das novelas lê a mesma chave.
(function () {
  var CHAVE = "av-cookies", escolha = null;
  try { escolha = localStorage.getItem(CHAVE); } catch (_) {}
  window.avConsent = escolha === "sim";
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  function estado(ok) { var v = ok ? "granted" : "denied"; return { ad_storage: v, analytics_storage: v, ad_user_data: v, ad_personalization: v }; }
  gtag("consent", "default", estado(window.avConsent));

  function decidir(ok) {
    try { localStorage.setItem(CHAVE, ok ? "sim" : "nao"); } catch (_) {}
    window.avConsent = ok;
    gtag("consent", "update", estado(ok));
    if (window.fbq) fbq("consent", ok ? "grant" : "revoke");
    var el = document.getElementById("av-cookies");
    if (el) el.remove();
  }

  function abrir() {
    if (document.getElementById("av-cookies")) return;
    var el = document.createElement("div");
    el.id = "av-cookies";
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Aviso de cookies");
    el.innerHTML =
      "<style>" +
      "#av-cookies{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#252624;color:#f7f5f0;font:400 15px/1.5 Manrope,Arial,sans-serif;" +
      "padding:16px max(16px,env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));" +
      "display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:center;box-shadow:0 -8px 30px rgba(0,0,0,.25)}" +
      "#av-cookies p{margin:0;max-width:60ch;flex:1 1 280px}" +
      "#av-cookies a{color:#d7b979;text-decoration:underline}" +
      "#av-cookies div{display:flex;gap:10px;flex:0 0 auto}" +
      "#av-cookies button{font:600 15px/1 Manrope,Arial,sans-serif;min-height:44px;min-width:112px;padding:0 20px;border-radius:999px;cursor:pointer;border:1px solid #d7b979}" +
      "#av-cookies button:focus-visible,#av-cookies a:focus-visible{outline:3px solid #fffefa;outline-offset:2px}" +
      "#av-nao{background:transparent;color:#f7f5f0}#av-sim{background:#d7b979;color:#20211f}" +
      "</style>" +
      '<p>Usamos cookies para medir as visitas e mostrar anúncios do Alta Vista. <a href="/privacidade">Política de privacidade</a></p>' +
      '<div><button type="button" id="av-nao">Recusar</button><button type="button" id="av-sim">Aceitar</button></div>';
    document.body.appendChild(el);
    document.getElementById("av-nao").onclick = function () { decidir(false); };
    document.getElementById("av-sim").onclick = function () { decidir(true); };
  }

  window.abrirAvisoCookies = abrir; // a página de privacidade reabre o aviso para trocar a escolha
  if (!escolha) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", abrir);
    else abrir();
  }
})();
