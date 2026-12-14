// 共通の小物
(function () {
  var cfg = window.WC_CONFIG || {};
  window.WCUtil = {
    param: function (name) { return new URLSearchParams(location.search).get(name) || ""; },
    baseUrl: function () {
      if (cfg.PUBLIC_BASE_URL) return cfg.PUBLIC_BASE_URL.replace(/\/?$/, "/");
      return location.href.replace(/[?#].*$/, "").replace(/[^\/]*$/, "");
    },
    // 回答の表記ゆれをそろえる（全角英数→半角、前後の空白・記号を除く）
    normalize: function (s) {
      s = String(s || "").normalize("NFKC").replace(/\s+/g, " ").trim();
      s = s.replace(/^[「『（(【\["'“”・\-ー〜~、。,.!?！？\s]+/, "").replace(/[」』）)】\]"'“”・、。,.!?！？\s]+$/, "");
      return s;
    },
    randomRoom: function () {
      var c = "abcdefghjkmnpqrstuvwxyz23456789", s = "";
      for (var i = 0; i < 6; i++) s += c[Math.floor(Math.random() * c.length)];
      return s;
    },
    qrSvg: function (text, cell) {
      var q = qrcode(0, "M"); q.addData(text); q.make();
      return q.createSvgTag({ cellSize: cell || 6, margin: 2, scalable: true });
    }
  };
})();
