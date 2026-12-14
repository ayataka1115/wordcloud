// ===== 設定ファイル =====
// Firebase Realtime Database の URL を入れると、スマホからの回答がリアルタイムで集まります。
// 空のままだと「お試しモード」（同じパソコンの同じブラウザ内だけで動く）になります。
window.WC_CONFIG = {
  // 例: "https://wordcloud-xxxx-default-rtdb.asia-southeast1.firebasedatabase.app"
  FIREBASE_DB_URL: "https://word-cloud-ce3d5-default-rtdb.asia-southeast1.firebasedatabase.app",

  // 公開URL（例: "https://ayataka1115.github.io/wordcloud/"）。
  // 空ならページを開いているURLから自動で決めます。
  PUBLIC_BASE_URL: "https://ayataka1115.github.io/wordcloud/",

  // 1人が1回の問いで送れる回答の数（0 = 無制限）
  MAX_ANSWERS_PER_PERSON: 0,

  // 1つの回答の最大文字数
  MAX_LENGTH: 20
};
