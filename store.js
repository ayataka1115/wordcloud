// データの保存・購読（Firebase REST / お試しモード）
(function () {
  var cfg = window.WC_CONFIG || {};
  var DB = (cfg.FIREBASE_DB_URL || "").replace(/\/+$/, "");

  function cleanRoom(r) { return String(r || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40); }

  // ---------- Firebase (REST + EventSource、SDK不要) ----------
  function fbUrl(path) { return DB + "/rooms/" + path + ".json"; }
  function fbGet(path) { return fetch(fbUrl(path)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function fbSend(method, path, val) {
    return fetch(fbUrl(path), { method: method, body: JSON.stringify(val) })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
  }
  // path の値をライブで受け取る。cb(value)
  function fbWatch(path, cb) {
    var tree = null;
    function setAt(p, data) {
      if (p === "/" || p === "") { tree = data; return; }
      var keys = p.split("/").filter(Boolean);
      if (tree === null || typeof tree !== "object") tree = {};
      var o = tree;
      for (var i = 0; i < keys.length - 1; i++) {
        if (o[keys[i]] === null || typeof o[keys[i]] !== "object") o[keys[i]] = {};
        o = o[keys[i]];
      }
      if (data === null) delete o[keys[keys.length - 1]]; else o[keys[keys.length - 1]] = data;
    }
    var es = new EventSource(fbUrl(path));
    es.addEventListener("put", function (e) { var m = JSON.parse(e.data); setAt(m.path, m.data); cb(tree); });
    es.addEventListener("patch", function (e) {
      var m = JSON.parse(e.data);
      Object.keys(m.data || {}).forEach(function (k) { setAt((m.path === "/" ? "" : m.path) + "/" + k, m.data[k]); });
      cb(tree);
    });
    return function () { es.close(); };
  }

  // ---------- お試しモード（localStorage、同じブラウザのタブ間で共有） ----------
  var LS = "wcdemo:";
  function lsGet(path) { try { return JSON.parse(localStorage.getItem(LS + path)); } catch (e) { return null; } }
  function lsSet(path, v) { localStorage.setItem(LS + path, JSON.stringify(v)); window.dispatchEvent(new Event("wcdemo")); }
  function lsWatch(path, cb) {
    function fire() { cb(lsGet(path)); }
    function onStorage(e) { if (e.key === LS + path) fire(); }
    window.addEventListener("storage", onStorage);
    window.addEventListener("wcdemo", fire);
    fire();
    return function () { window.removeEventListener("storage", onStorage); window.removeEventListener("wcdemo", fire); };
  }

  var api = {
    mode: DB ? "firebase" : "demo",
    cleanRoom: cleanRoom,
    getRoom: function (room) {
      room = cleanRoom(room);
      if (DB) return fbGet(room + "/meta").then(function (m) { return m || {}; });
      return Promise.resolve(lsGet(room + "/meta") || {});
    },
    setMeta: function (room, meta) {
      room = cleanRoom(room);
      if (DB) return fbSend("PATCH", room + "/meta", meta);
      lsSet(room + "/meta", Object.assign(lsGet(room + "/meta") || {}, meta));
      return Promise.resolve();
    },
    watchMeta: function (room, cb) {
      room = cleanRoom(room);
      return DB ? fbWatch(room + "/meta", function (v) { cb(v || {}); }) : lsWatch(room + "/meta", function (v) { cb(v || {}); });
    },
    addAnswer: function (room, round, text) {
      room = cleanRoom(room);
      if (DB) return fbSend("POST", room + "/r/" + round, { t: text });
      var p = room + "/r/" + round, list = lsGet(p) || {};
      list["a" + Date.now() + Math.random().toString(36).slice(2, 6)] = { t: text };
      lsSet(p, list);
      return Promise.resolve();
    },
    // cb(配列: 回答文字列)
    watchAnswers: function (room, round, cb) {
      room = cleanRoom(room);
      function conv(v) { return Object.keys(v || {}).map(function (k) { return v[k] && v[k].t; }).filter(Boolean); }
      return DB ? fbWatch(room + "/r/" + round, function (v) { cb(conv(v)); }) : lsWatch(room + "/r/" + round, function (v) { cb(conv(v)); });
    }
  };
  window.WCStore = api;
})();
