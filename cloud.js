// ワードクラウドの集計と描画（表示ページ・回答ページ共通）
(function () {
  var U = window.WCUtil;
  // やわらかいパステル調。ただし後ろの席からも読めるよう、背景とのコントラスト比3以上の濃さにしている
  var COLORS = ["#5B8DB8", "#D06F86", "#5E9E7E", "#C77A40", "#8C79BD", "#3F9A9C", "#B98A2E", "#A774A8"];
  var BG = "#FFFDF8";
  // メイリオ優先。メイリオがない Mac・スマホでは近い角ゴシックで表示
  var FONT = '"Meiryo","メイリオ","Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP",sans-serif';

  // 英字の大文字・小文字は同じ語として数え、最初に来た書き方で表示
  function tally(list) {
    var m = {}, label = {};
    list.forEach(function (raw) {
      var w = U.normalize(raw);
      if (!w) return;
      var k = w.toLowerCase();
      if (!label[k]) label[k] = w;
      m[k] = (m[k] || 0) + 1;
    });
    return Object.keys(m).map(function (k) { return [label[k], m[k]]; })
      .sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); });
  }

  // box: 大きさの基準になる要素, canvas: 描画先, onCount(件数, 語の数), opts: 文字の大きさの比率
  function create(box, canvas, onCount, opts) {
    opts = opts || {};
    var answers = [], lastSig = "", timer = null, lastDraw = 0;
    function draw() {
      lastDraw = Date.now(); timer = null;
      var items = tally(answers);
      if (onCount) onCount(answers.length, items.length);
      var sig = JSON.stringify(items) + "|" + box.clientWidth + "x" + box.clientHeight;
      if (sig === lastSig) return;
      lastSig = sig;
      var c = canvas, dpr = window.devicePixelRatio || 1;
      c.width = Math.floor(box.clientWidth * dpr); c.height = Math.floor(box.clientHeight * dpr);
      if (!items.length || !c.width || !c.height) { var g = c.getContext("2d"); g.fillStyle = BG; g.fillRect(0, 0, c.width, c.height); return; }
      var max = items[0][1];
      var maxF = Math.min(c.height / (opts.maxH || 7), c.width / (opts.maxW || 10)), minF = Math.max(c.height / (opts.minH || 30), 11 * dpr);
      var colorOf = {};
      items.forEach(function (it, i) { colorOf[it[0]] = COLORS[i % COLORS.length]; });
      var list = items.slice(0, 150).map(function (it) {
        var size = minF + (maxF - minF) * Math.sqrt(it[1] / max);
        size = Math.min(size, (c.width * 0.9) / Math.max(1, it[0].length)); // 長い語ははみ出さない
        return [it[0], size];
      });
      var grid = Math.round(Math.max(5 * dpr, Math.min(c.width, c.height * 1.6) / 110));
      WordCloud(c, {
        list: list, weightFactor: 1, fontFamily: FONT, fontWeight: "bold",
        color: function (w) { return colorOf[w] || "#1f2933"; },
        backgroundColor: BG, rotateRatio: 0, gridSize: grid, wordPadding: opts.padding || 2, // 語と語の間のすき間（マス数）
        shuffle: false, shrinkToFit: true, drawOutOfBound: false, wait: 0
      });
    }
    // 回答が次々来ても1.5秒に1回だけ描き直す
    function schedule() {
      if (timer) return;
      timer = setTimeout(draw, Math.max(0, 1500 - (Date.now() - lastDraw)));
    }
    window.addEventListener("resize", function () { lastSig = ""; schedule(); });
    return {
      set: function (list) { answers = list || []; schedule(); },
      redraw: function () { lastSig = ""; schedule(); }
    };
  }
  window.WCCloud = { create: create, tally: tally };
})();
