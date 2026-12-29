// ============================================================
//  会期の切り替えスイッチ
//  false : 開催中（キーワードで解放するスタンプラリーの動き）
//  true  : 会期終了（全エリア・全作品を誰でも閲覧できる）
//  12/28の会期終了後、下の行を true に書き換えて公開します。
// ============================================================
window.EVENT_ENDED = true;

// ============================================================
//  会期終了後も、モビリテスで各エリアを遊べるようにするか
//  true  : 遊べる（エリア選択に「モビリテスで遊ぶ」ボタンを出す）
//  false : 遊べない（アーカイブの閲覧だけにする）
//  モビリテス側の公開が終わったら、下の行を false に書き換えます。
// ============================================================
window.MOBILITES_OPEN = true;

// ------------------------------------------------------------
//  確認用プレビュー（公開前に「終了版」の見た目を自分で確かめる用）
//   ・どのページでも URL の最後に ?preview=ended を付けて開くと、
//     そのタブの中だけ「終了版」で表示されます（他の人・他のタブには影響しません）
//       例）index.html?preview=ended
//   ・解除: ?preview=off を付けて開く（お知らせの「既読」状態もリセットされます）
//   ・プレビュー中は画面の左下に「プレビュー中」と表示されます
// ------------------------------------------------------------
(function () {
    try {
        var p = new URLSearchParams(location.search).get('preview');
        if (p === 'ended') sessionStorage.setItem('previewEnded', '1');
        if (p === 'off') { sessionStorage.removeItem('previewEnded'); sessionStorage.removeItem('endedNoticeSeen'); localStorage.removeItem('endedNoticeRead'); }
        if (window.EVENT_ENDED !== true && sessionStorage.getItem('previewEnded') === '1') {
            window.EVENT_ENDED = true;
            window.EVENT_PREVIEW = true;
            document.addEventListener('DOMContentLoaded', function () {
                var b = document.createElement('div');
                b.textContent = 'プレビュー中（終了版）';
                b.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;background:#f24b4b;color:#fff;font:700 12px sans-serif;padding:5px 10px;border-radius:99px;pointer-events:none;opacity:.92';
                document.body.appendChild(b);
            });
        }
    } catch (e) { }
})();
