/* 방문 통계 (GoatCounter, 무료·쿠키 없음)
   통계 보기: https://psb7.goatcounter.com
   사장님 휴대폰 방문 빼기: https://psb-7.com/#nocount 를 한 번 열기 (다시 세려면 #count) */
(function () {
  var CODE = "psb7"; // GoatCounter 가입 때 정한 코드
  try {
    if (location.hash === "#nocount") { localStorage.setItem("skipgc", "t"); alert("이 기기의 방문은 이제 통계에서 빠집니다."); }
    if (location.hash === "#count") { localStorage.removeItem("skipgc"); alert("이 기기의 방문도 다시 통계에 들어갑니다."); }
  } catch (e) {}
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "https://" + CODE + ".goatcounter.com/count");
  document.head.appendChild(s);

  // 전화·문자·블로그 버튼 누른 횟수 (어느 페이지에서 눌렀는지 함께 기록)
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="sms:"], a[href*="blog.naver.com"]');
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    var h = a.getAttribute("href") || "";
    var kind = h.indexOf("tel:") === 0 ? "전화" : h.indexOf("sms:") === 0 ? "문자" : "블로그";
    window.goatcounter.count({ path: kind + "-버튼", title: kind + " 버튼 클릭 (" + location.pathname + ")", event: true });
  }, true);
})();
