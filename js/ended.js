// 会期終了モード（config.js の EVENT_ENDED が true のときだけ動く）
// トップページ(index.html)とエリア選択(html/selectarea.html)の表示を終了版に切り替える
(function () {
    if (window.EVENT_ENDED !== true) return;

    var inHtmlDir = location.pathname.indexOf('/html/') !== -1;
    var base = inHtmlDir ? '' : 'html/';          // html/ 配下のページへの相対パス
    var home = inHtmlDir ? '../index.html' : 'index.html';
    var ARCHIVE_ALL = base + 'archive_all.html';
    var SELECT_AREA = base + 'selectarea.html';
    var CAN_PLAY = window.MOBILITES_OPEN === true;   // モビリテスで遊べる間は true（config.js）

    // エリア名 → アーカイブページ
    var AREA_PAGE = {
        '八王子駅エリア': 'archive_hachiojistation.html',
        '片倉エリア': 'archive_katakura.html',
        '西八王子エリア': 'archive_nishihachioji.html',
        '市役所エリア': 'archive_hachiojisiyakusyo.html',
        '北八王子エリア': 'archive_kitahachioji.html',
        '北野エリア': 'archive_kitano.html',
        '高尾エリア': 'archive_takao.html',
        '多摩センターエリア': 'archive_tamacenter.html',
        '南大沢エリア': 'archive_minamiosawa.html',
        'その他エリア': 'archive_others.html'
    };

    var css = document.createElement('style');
    css.textContent =
        '.ended-banner{margin:12px 12px 0;padding:18px 20px 20px;max-width:402px;text-align:center;' +
        'background:#fffdf7;border:2px solid #0D8B80;border-radius:16px;box-shadow:0 4px 14px rgba(0,0,0,.12);position:relative;z-index:5}' +
        '.ended-banner .eb-tag{display:inline-block;background:#0D8B80;color:#fff;font-weight:700;font-size:13px;letter-spacing:.12em;padding:3px 14px;border-radius:99px}' +
        '.ended-banner .eb-title{margin:10px 0 6px;font-size:20px;font-weight:700;color:#1a1a1a;line-height:1.5}' +
        '.ended-banner .eb-text{font-size:14px;line-height:1.8;color:#333}' +
        '.ended-banner .eb-btn{display:inline-block;margin-top:14px;padding:13px 26px;background:#000;color:#fff;border-radius:50px;font-weight:700;font-size:16px;text-decoration:none}' +
        '.ended-banner .eb-btn:hover{opacity:.85}' +
        '.en-overlay{position:fixed;inset:0;z-index:20000;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;pointer-events:none;transition:opacity .3s}' +
        '.en-overlay.show{opacity:1;pointer-events:auto}' +
        '.en-card{position:relative;width:min(100%,360px);max-height:92dvh;overflow-y:auto;text-align:center;background:#fffdf7;border:2px solid #0D8B80;border-radius:16px;padding:30px 22px 22px;box-shadow:0 10px 40px rgba(0,0,0,.4);transform:translateY(16px) scale(.96);transition:transform .35s cubic-bezier(.2,1.2,.35,1)}' +
        '.en-overlay.show .en-card{transform:none}' +
        '.en-x{position:absolute;top:8px;right:10px;width:34px;height:34px;border:0;border-radius:50%;background:#0D8B80;color:#fff;font-size:15px;cursor:pointer}' +
        '.en-later{display:block;margin:12px auto 0;background:none;border:0;color:#0D8B80;font:700 14px sans-serif;text-decoration:underline;cursor:pointer;padding:6px}' +
        '.en-fab{position:fixed;z-index:9000;bottom:18px;right:max(14px,calc(50% - 187px));display:none;align-items:center;justify-content:center;width:54px;height:54px;padding:0;border:2px solid #0D8B80;border-radius:50%;background:#fffdf7;color:#0D8B80;box-shadow:0 3px 10px rgba(0,0,0,.3);cursor:pointer}' +
        '.en-fab.show{display:inline-flex}.en-fab svg{width:26px;height:26px}.en-fab.is-read i{display:none}.en-fab i{position:absolute;top:3px;right:4px;width:12px;height:12px;border-radius:50%;background:#f24b4b;border:2px solid #fffdf7}' +
        '.en-fab:focus-visible{outline:3px solid #f5b800;outline-offset:2px}' +
        '.herotext p em.ht-year{display:block;font-style:normal;text-align:right;white-space:nowrap}.herotext p em.ht-year{font-size:34px;margin:8px 0 2px}.herotext p:nth-child(2){color:#fff;-webkit-text-stroke:1px #000;filter:drop-shadow(2px 3px 3px rgba(0,0,0,.4))}.herotext p.ht-end.ht-end{font-size:26px;letter-spacing:.14em;margin-top:8px;color:#fff;-webkit-text-stroke:3px #000;paint-order:stroke fill;text-shadow:none;filter:none}' +
        '@media (min-width:707px){.nav-menu{top:max(25%,260px)}}' +
        '@media screen and (max-width:706px){.nav-menu{overflow-y:auto;-webkit-overflow-scrolling:touch}.nav-menu ul{margin:auto 0;gap:12px !important;padding:70px 0 24px !important}.nav-menu ul li a{padding:13px 20px !important}}' +
        '.en-play{display:block;width:fit-content;margin:12px auto 0;padding:11px 24px;border:2px solid #0D8B80;border-radius:50px;background:#fff;color:#0b7a70;font-weight:700;font-size:15px;text-decoration:none}' +
        '.area-archive-link{display:block;width:fit-content;margin:14px auto 0;padding:6px 10px;font-size:15px;font-weight:700;color:#0b7a70;text-decoration:underline;text-underline-offset:4px}' +
        '.area-popup-content{max-height:100vh;max-height:100dvh;overflow-y:auto}' +
        '.ended-note{position:relative;z-index:5;margin:-20px auto 22px;padding:0 16px;font-size:14px;line-height:1.8;font-weight:700;color:#1a1a1a;text-align:center}.ended-note a{color:#0b7a70;text-decoration:underline;text-underline-offset:3px}';
    document.head.appendChild(css);


    // ---------- 会期終了のお知らせ（ポップアップ＋再表示ボタン） ----------
    function setupNoticePopup() {
        var SEEN = 'endedNoticeSeen';
        var overlay = document.createElement('div');
        overlay.className = 'en-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'enTitle');
        overlay.innerHTML =
            '<div class="en-card">' +
            '<button type="button" class="en-x" aria-label="閉じる">✕</button>' +
            '<span class="eb-tag" style="display:inline-block;background:#0D8B80;color:#fff;font-weight:700;font-size:13px;letter-spacing:.12em;padding:3px 14px;border-radius:99px">会期終了</span>' +
            '<p class="eb-title" id="enTitle" style="margin:12px 0 8px;font-size:20px;font-weight:700;color:#1a1a1a;line-height:1.5">八王子市彫刻巡り<br>スタンプラリーは<br>12月28日をもって終了しました</p>' +
            '<p class="eb-text" style="font-size:14px;line-height:1.8;color:#333">たくさんのご参加、ありがとうございました。<br>すべてのエリアと作品の物語を、<br>どなたでもご覧いただけます。' + (CAN_PLAY ? '<br>モビリテスでの彫刻巡りも、<br>引き続きお楽しみいただけます。' : '') + '</p>' +
            '<a class="eb-btn" href="' + ARCHIVE_ALL + '" style="display:inline-block;margin-top:14px;padding:13px 26px;background:#000;color:#fff;border-radius:50px;font-weight:700;font-size:16px;text-decoration:none">アーカイブを見る</a>' +
            (CAN_PLAY ? '<a class="en-play" href="' + SELECT_AREA + '">エリアを選んで遊ぶ</a>' : '') +
            '<button type="button" class="en-later">閉じてトップページを見る</button>' +
            '</div>';
        document.body.appendChild(overlay);

        var fab = document.createElement('button');
        fab.type = 'button';
        fab.className = 'en-fab';
        fab.setAttribute('aria-label', '会期終了のお知らせを開く');
        fab.title = '会期終了のお知らせ';
        fab.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a1.5 1.5 0 0 1 1.5 1.5v.6A6.5 6.5 0 0 1 18.5 10.5v3.2l1.9 2.9c.4.6 0 1.4-.8 1.4H4.4c-.8 0-1.2-.8-.8-1.4l1.9-2.9v-3.2A6.5 6.5 0 0 1 10.5 4.1v-.6A1.5 1.5 0 0 1 12 2zm-2.5 17h5a2.5 2.5 0 0 1-5 0z"/></svg><i></i>';
        document.body.appendChild(fab);

        var READ = 'endedNoticeRead';
        function markRead() {
            try { localStorage.setItem(READ, '1'); } catch (e) { }
            fab.classList.add('is-read');
        }
        try { if (localStorage.getItem(READ) === '1') fab.classList.add('is-read'); } catch (e) { }

        var lastFocus = null;
        function open(auto) {
            lastFocus = document.activeElement;
            overlay.classList.add('show');
            fab.classList.remove('show');
            markRead();
            overlay.querySelector('.en-x').focus();
        }
        function close() {
            overlay.classList.remove('show');
            fab.classList.add('show');
            try { sessionStorage.setItem(SEEN, '1'); } catch (e) { }
            if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
        }
        overlay.querySelector('.en-x').addEventListener('click', close);
        overlay.querySelector('.en-later').addEventListener('click', close);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.classList.contains('show')) close(); });
        fab.addEventListener('click', function () { open(false); });

        // ナビメニューにも「お知らせ」を追加
        var navUl = document.querySelector('#navMenu ul');
        if (navUl) {
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.href = '#'; a.textContent = 'NEWS';
            a.addEventListener('click', function (e) {
                e.preventDefault();
                open(false);
            });
            li.appendChild(a); navUl.insertBefore(li, navUl.firstChild);
        }

        // ローディング画面が終わってから表示する（そのタブで初回のみ自動表示）
        var seen = false;
        try { seen = sessionStorage.getItem(SEEN) === '1'; } catch (e) { }
        if (seen) { fab.classList.add('show'); return; }
        var tries = 0;
        (function wait() {
            var loading = document.body.classList.contains('is-loading') || document.getElementById('loading-screen') && !document.getElementById('loading-screen').classList.contains('is-hidden') && getComputedStyle(document.getElementById('loading-screen')).display !== 'none';
            if (loading && tries++ < 60) return setTimeout(wait, 150);
            setTimeout(function () { open(true); }, 250);
        })();
    }

    function ready(fn) {
        if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn);
    }

    ready(function () {
        // ---------- トップページ ----------
        var header0 = document.getElementById('header0');
        if (header0 && !inHtmlDir) {
            setupNoticePopup();

            // 開催期間の表示
            var ht = document.querySelector('.herotext p:last-child');
            if (ht) ht.innerHTML = '<em class="ht-year">2026年</em><span>9</span>月<span>28</span>日〜<br><span>12</span>月<span>28</span>日';
            var hw = document.querySelector('.herotext');
            if (hw && !hw.querySelector('.ht-end')) { var he = document.createElement('p'); he.className = 'ht-end'; he.textContent = '開催しました'; hw.appendChild(he); }

            // 「スタンプラリーをはじめる」ボタン → アーカイブへ
            document.querySelectorAll('.about-btn, .map-btn').forEach(function (b) {
                b.textContent = 'アーカイブを見る';
            });
            document.querySelectorAll('.about-btn-link, .map-btn').forEach(function (a) {
                a.setAttribute('href', ARCHIVE_ALL);
                a.removeAttribute('target');
            });

            // MAP のボタンは、モビリテスで遊べる間はエリア選択へ
            if (CAN_PLAY) {
                document.querySelectorAll('.map-btn').forEach(function (a) {
                    a.textContent = 'エリアを選んで遊ぶ';
                    a.setAttribute('href', SELECT_AREA);
                });
            }

            // ARCHIVE セクションの文言
            var note = document.querySelector('.archive-note');
            if (note) note.textContent = '※会期は終了しました。すべてのエリアをご覧いただけます。';
            var lead = document.querySelector('.archive-lead');
            if (lead) lead.innerHTML = '異界「捌王子」の記憶。<br>すべてのエリアの物語と彫刻アーカイブをご覧いただけます。';
        }

        // ---------- エリア選択ページ ----------
        var popupLink = document.getElementById('popupLink');
        var popupTitle = document.getElementById('popupTitle');
        if (popupLink && popupTitle) {
            var top = document.querySelector('.section-title-text');
            if (top && !CAN_PLAY) top.textContent = '見たいエリアを選ぼう！（会期終了）';

            // モビリテスで遊べる間は、アーカイブへのリンクをボタンの下に足す
            var archiveLink = null;
            if (CAN_PLAY) {
                archiveLink = document.createElement('a');
                archiveLink.className = 'area-archive-link';
                archiveLink.textContent = 'このエリアのアーカイブを見る';
                popupLink.insertAdjacentElement('afterend', archiveLink);
            }

            var update = function () {
                var page = AREA_PAGE[popupTitle.textContent.trim()];
                if (!page) return;
                if (CAN_PLAY) {
                    // リンク先（モビリテス）と「まずは○○駅へ！」は selectarea.js のまま使う
                    archiveLink.setAttribute('href', page);
                    var pt = popupLink.querySelector('.btn-top-text');
                    if (pt) pt.textContent = 'モビリテスで遊ぶ';
                    return;
                }
                popupLink.setAttribute('href', page);
                popupLink.removeAttribute('target');
                var t = popupLink.querySelector('.btn-top-text');
                var s = popupLink.querySelector('.btn-sub-text');
                if (t) t.textContent = 'このエリアのアーカイブを見る';
                if (s) s.textContent = 'スタンプラリーは終了しました';
            };
            new MutationObserver(update).observe(popupTitle, { childList: true, characterData: true, subtree: true });
            // 各ボタンのクリック直後にも反映
            document.querySelectorAll('.map-area').forEach(function (b) { b.addEventListener('click', function () { setTimeout(update, 0); }); });

            var main = document.querySelector('main');
            var wrap = document.querySelector('.section-title-wrapper');
            if (wrap) {
                var n = document.createElement('p');
                n.className = 'ended-note';
                n.innerHTML = (CAN_PLAY ? '会期は終了しましたが、モビリテスで遊べます。<br>' : '会期は終了しました。') + '<a href="' + ARCHIVE_ALL + '">すべてのアーカイブを見る</a>';
                wrap.insertAdjacentElement('afterend', n);
            }
        }
    });
})();
