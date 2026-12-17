// iPhone 的時間／日期滾輪一轉就會觸發 input/change，app 會以為已經選好（例如轉到 6 就直接記成完成）。
// 改成：欄位還在選的時候先攔住，選完（按完成、離開欄位）才把最後的值送出去。只在 iPhone/iPad 上作用。
(function () {
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!ios) return;
  var pend = new WeakSet(), pass = false;
  function isT(e) { var t = e.target; return t && t.tagName === "INPUT" && (t.type === "time" || t.type === "date") }
  function hold(e) { if (pass || !isT(e)) return; if (document.activeElement === e.target) { e.stopImmediatePropagation(); pend.add(e.target) } }
  document.addEventListener("input", hold, true);
  document.addEventListener("change", hold, true);
  document.addEventListener("focusout", function (e) {
    var t = e.target; if (!pend.has(t)) return; pend.delete(t); pass = true;
    try { t.dispatchEvent(new Event("input", { bubbles: true })); t.dispatchEvent(new Event("change", { bubbles: true })) } finally { pass = false }
  }, true);
})();
