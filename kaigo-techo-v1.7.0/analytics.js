// かいご手帳：利用状況の計測（Google アナリティクス 4）
//
// 送るもの（これだけです）
//   ・開いたページ（アドレスのうちページの部分だけ。例：/privacy.html）
//   ・広告をタップしたこと（どの広告か・どの場所の広告か）
//   ・Google アナリティクスが自動で集める一般的な情報（端末やブラウザの種類、おおまかな地域など）
//
// 送らないもの
//   ・手帳に入力した内容（お名前、電話番号、介護認定、病歴、お薬、メモ、PDFのファイル名など）
//     このファイルは入力欄や保存データ（ローカルストレージ "kaigo-techo-v1"）を一切読みません。
//
// 測定ID（G- から始まる）を GA_ID に入れると計測が始まります。空のあいだは何も読み込みません。
(function () {
  "use strict";

  var GA_ID = "G-6XS9EVVHX5"; // ← 例： "G-ABCDE12345"

  var OPTOUT_KEY = "kaigo-techo-analytics-optout"; // 「計測をオフ」にした印だけを保存（"1" か なし）
  var PAGE_TITLES = {
    "/": "かいご手帳", "/index.html": "かいご手帳",
    "/privacy.html": "プライバシーポリシー", "/privacy": "プライバシーポリシー",
    "/changelog.html": "更新履歴", "/changelog": "更新履歴"
  };
  // 計測してよい広告と場所の一覧（これ以外の値は送りません）
  var AD_NAMES = { mfs: 1, medimeal: 1, futon: 1, kaji: 1 };
  var AD_PLACES = { home_pdf: 1, home_bottom: 1, privacy: 1 };

  var validId = /^G-[A-Z0-9]{4,20}$/.test(GA_ID);

  function isOptedOut() {
    try { return localStorage.getItem(OPTOUT_KEY) === "1"; } catch (e) { return false; }
  }

  // プライバシーポリシーの「計測をオフにする」ボタンから使う
  window.kaigoAnalytics = {
    configured: validId,
    isOptedOut: isOptedOut,
    setOptOut: function (off) {
      try { if (off) localStorage.setItem(OPTOUT_KEY, "1"); else localStorage.removeItem(OPTOUT_KEY); } catch (e) {}
      if (validId) window["ga-disable-" + GA_ID] = !!off;
    }
  };

  // プライバシーポリシーのページにある「計測のオン・オフ」ボタン
  function setupOptOutButton() {
    var btn = document.getElementById("analyticsOptOut");
    var state = document.getElementById("analyticsState");
    if (!btn || !state) return;
    function show() {
      var off = isOptedOut();
      state.textContent = !validId ? "現在、計測は行っていません。"
        : off ? "この端末では、計測をオフにしています。"
        : "この端末では、計測がオンになっています。";
      btn.textContent = off ? "計測をオンにもどす" : "この端末で計測をオフにする";
      btn.hidden = !validId;
    }
    btn.addEventListener("click", function () {
      window.kaigoAnalytics.setOptOut(!isOptedOut());
      show();
    });
    show();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupOptOutButton);
  else setupOptOutButton();

  if (!validId || isOptedOut()) return;

  // 送るアドレスは「サイトのアドレス＋ページ部分」だけ（? や # 以降は付けない）
  var path = location.pathname;
  var pageLocation = location.origin + path;
  var pageTitle = PAGE_TITLES[path] || "かいご手帳";
  var referrer = "";
  try { if (document.referrer) { var r = new URL(document.referrer); referrer = r.origin + r.pathname; } } catch (e) {}

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  gtag("js", new Date());
  gtag("config", GA_ID, {
    send_page_view: false,                  // ページ表示は下で、決めた内容だけを送る
    allow_google_signals: false,            // Google アカウントとのひもづけをしない
    allow_ad_personalization_signals: false,// 広告のパーソナライズに使わせない
    page_location: pageLocation,
    page_title: pageTitle,
    page_referrer: referrer
  });
  gtag("event", "page_view", { page_location: pageLocation, page_title: pageTitle, page_referrer: referrer });

  // 広告のタップ：data-ad / data-ad-place が付いた広告リンクだけを数える
  document.addEventListener("click", function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest("a[data-ad]") : null;
    if (!a) return;
    var name = a.getAttribute("data-ad");
    var place = a.getAttribute("data-ad-place");
    if (!AD_NAMES.hasOwnProperty(name)) return;
    gtag("event", "ad_click", {
      ad_name: name,
      ad_place: AD_PLACES.hasOwnProperty(place) ? place : "other",
      page_location: pageLocation,
      page_title: pageTitle,
      transport_type: "beacon"
    });
  }, true);

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
  document.head.appendChild(s);
})();
