// アーカイブ全体ページ：作品一覧・物語・マップ
(function () {
    'use strict';
    var AREAS = window.ARCHIVE_AREAS || [];
    var ERAS = ['創世編', '古代編', '中世・近世編', '近代編', 'エピローグ'];

    function $(id) { return document.getElementById(id); }
    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function norm(s) { return String(s || '').normalize('NFKC').toLowerCase().replace(/[\s\u3000・･\.．]/g, ''); }
    function shortArea(n) { return n.replace(/エリア$/, ''); }

    // 物語冒頭の「捌王子file.1」などの見出しと本文を分ける
    function splitStory(text) {
        var m = text.match(/^((?:捌王子|other\s?)?file\s?\.?\s?[0-9０-９]+)[\s\u3000]+([\s\S]*)$/i);
        if (!m) return { label: '', body: text };
        return { label: m[1].normalize('NFKC').replace(/\s/g, '').replace(/^other/i, 'other'), body: m[2] };
    }

    // ---- 会期中に開かれた場合は内容を出さない ----
    if (window.EVENT_ENDED !== true) {
        ['.aa-intro', '.aa-tabs', '.aa-panel'].forEach(function (sel) {
            document.querySelectorAll(sel).forEach(function (n) { n.hidden = true; });
        });
        var box = el('section', 'aa-locked');
        box.innerHTML = '<strong>アーカイブは会期終了後に公開します</strong>' +
            'スタンプラリーは12月28日まで開催中です。<br>まずは現地で、彫刻をめぐってみてください。<br>' +
            '<a href="selectarea.html" style="color:#0D8B80;font-weight:700">エリアを選ぶ</a>';
        document.querySelector('.area-banner').insertAdjacentElement('afterend', box);
        return;
    }

    // ---- データ整形 ----
    var WORKS = [];
    AREAS.forEach(function (a, ai) {
        a.items.forEach(function (it, ii) {
            WORKS.push({ area: a, ai: ai, item: it, key: norm(it.name + it.author + a.name + a.era) });
        });
    });
    $('totalCount').textContent = WORKS.length;

    // ---- タブ ----
    var tabs = ['works', 'story', 'map'];
    function showTab(name, pushHash) {
        tabs.forEach(function (t) {
            var on = t === name;
            var b = $('tab-' + t);
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
            $('panel-' + t).hidden = !on;
        });
        if (pushHash) history.replaceState(null, '', '#' + name);
    }
    tabs.forEach(function (t) {
        $('tab-' + t).addEventListener('click', function () { showTab(t, true); });
    });
    document.querySelector('.aa-tabs').addEventListener('keydown', function (e) {
        var i = tabs.indexOf((document.activeElement.id || '').replace('tab-', ''));
        if (i < 0) return;
        if (e.key === 'ArrowRight') i = (i + 1) % 3; else if (e.key === 'ArrowLeft') i = (i + 2) % 3; else return;
        e.preventDefault();
        showTab(tabs[i], true);
        $('tab-' + tabs[i]).focus();
    });

    // ---- 作品一覧 ----
    var state = { q: '', era: '', area: '' };
    var visible = [];

    function chip(label, pressed, onClick) {
        var b = el('button', null, label);
        b.type = 'button';
        b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
        b.addEventListener('click', onClick);
        return b;
    }
    function renderChips() {
        var ec = $('eraChips'); ec.textContent = '';
        ec.appendChild(chip('すべて', !state.era, function () { state.era = ''; state.area = ''; update(); }));
        ERAS.forEach(function (e) {
            ec.appendChild(chip(e, state.era === e, function () { state.era = e; state.area = ''; update(); }));
        });
        var ac = $('areaChips'); ac.textContent = '';
        AREAS.filter(function (a) { return !state.era || a.era === state.era; }).forEach(function (a) {
            ac.appendChild(chip(shortArea(a.name) + ' ' + a.count, state.area === a.key, function () {
                state.area = state.area === a.key ? '' : a.key; update();
            }));
        });
    }
    function renderGrid() {
        var q = norm(state.q);
        visible = WORKS.filter(function (w) {
            return (!state.era || w.area.era === state.era) && (!state.area || w.area.key === state.area) && (!q || w.key.indexOf(q) !== -1);
        });
        var g = $('worksGrid'); g.textContent = '';
        $('resultCount').textContent = visible.length + ' / ' + WORKS.length + ' 作品';
        if (!visible.length) { g.appendChild(el('p', 'aa-empty', '見つかりませんでした。条件を変えてお試しください。')); return; }
        visible.forEach(function (w, idx) {
            var b = el('button', 'aa-card');
            b.type = 'button';
            b.setAttribute('aria-label', w.area.name + ' No.' + w.item.id + ' ' + w.item.name + '（' + w.item.author + '）の詳細を開く');
            var th = el('span', 'aa-thumb');
            th.appendChild(el('span', 'aa-no', 'No.' + w.item.id));
            var img = document.createElement('img');
            img.src = '../' + w.item.image; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
            img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
            th.appendChild(img);
            b.appendChild(th);
            b.appendChild(el('span', 'aa-name', w.item.name));
            b.appendChild(el('span', 'aa-sub', shortArea(w.area.name) + '／' + w.item.author));
            b.addEventListener('click', function () { openDialog(idx, b); });
            g.appendChild(b);
        });
    }
    function update() { renderChips(); renderGrid(); }
    var qt;
    $('q').addEventListener('input', function (e) {
        clearTimeout(qt);
        var v = e.target.value;
        qt = setTimeout(function () { state.q = v; renderGrid(); }, 120);
    });

    // ---- 作品ダイアログ ----
    var cur = -1, lastFocus = null;
    function fillDialog() {
        var w = visible[cur]; if (!w) return;
        var s = splitStory(w.item.story);
        $('dNo').textContent = w.area.name + '　No.' + w.item.id;
        $('dTitle').textContent = w.item.name;
        $('dImg').src = '../' + w.item.image;
        $('dImg').alt = w.item.name;
        $('dArea').textContent = w.area.name + '（' + w.area.era + '）';
        $('dAuthor').textContent = w.item.author;
        $('dFile').textContent = s.label;
        $('dStory').textContent = s.body;
        var link = $('dLink'); link.href = w.item.link && w.item.link !== '#' ? w.item.link : '#';
        link.hidden = !(w.item.link && w.item.link !== '#');
        var au = $('dAudio');
        au.pause();
        if (w.item.audio) { au.src = '../' + w.item.audio; $('dAudioWrap').hidden = false; }
        else { au.removeAttribute('src'); $('dAudioWrap').hidden = true; }
        $('dPrev').disabled = cur <= 0; $('dNext').disabled = cur >= visible.length - 1;
        $('dialog').scrollTop = 0;
    }
    function openDialog(idx, opener) {
        cur = idx; lastFocus = opener || document.activeElement;
        fillDialog();
        $('overlay').hidden = false; $('dialog').hidden = false;
        document.body.style.overflow = 'hidden';
        $('dClose').focus();
    }
    function closeDialog() {
        $('dAudio').pause();
        $('overlay').hidden = true; $('dialog').hidden = true;
        document.body.style.overflow = '';
        if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    }
    $('dClose').addEventListener('click', closeDialog);
    $('overlay').addEventListener('click', closeDialog);
    $('dPrev').addEventListener('click', function () { if (cur > 0) { cur--; fillDialog(); } });
    $('dNext').addEventListener('click', function () { if (cur < visible.length - 1) { cur++; fillDialog(); } });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (!$('mapModal').hidden) closeMapModal();
            else if (!$('dialog').hidden) closeDialog();
        }
        if (!$('dialog').hidden) {
            if (e.key === 'ArrowLeft') $('dPrev').click();
            if (e.key === 'ArrowRight') $('dNext').click();
            if (e.key === 'Tab') { // フォーカスをダイアログ内に留める
                var f = Array.prototype.filter.call($('dialog').querySelectorAll('button,a[href],audio'), function (n) { return !n.disabled && !n.hidden && n.offsetParent !== null; });
                if (!f.length) return;
                var first = f[0], last = f[f.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        }
    });

    // ---- 物語：なめらかな開閉アニメーション ----
    function setupAccordion(d, sm, panel) {
        var anim = null;
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        function finish() { anim = null; panel.style.height = ''; panel.style.overflow = ''; }
        function open() {
            var wasOpen = d.open;
            var from = wasOpen ? panel.offsetHeight : 0; // 閉じかけからでも、その高さから開き直す
            if (anim) anim.cancel();
            d.classList.remove('is-closing');
            d.open = true;
            if (reduce || !panel.animate) return;
            panel.style.overflow = 'hidden';
            var to = panel.scrollHeight;
            anim = panel.animate({ height: [from + 'px', to + 'px'], opacity: [wasOpen ? 1 : 0, 1] },
                { duration: Math.min(700, 340 + to * 0.05), easing: 'cubic-bezier(.22,.8,.3,1)' });
            anim.onfinish = finish; anim.oncancel = function () { anim = null; };
        }
        function close() {
            if (reduce || !panel.animate) { d.open = false; return; }
            if (anim) anim.cancel();
            var from = panel.offsetHeight;
            panel.style.overflow = 'hidden';
            d.classList.add('is-closing');
            anim = panel.animate({ height: [from + 'px', '0px'], opacity: [1, 0] },
                { duration: Math.min(520, 260 + from * 0.04), easing: 'cubic-bezier(.4,0,.2,1)' });
            anim.onfinish = function () { d.open = false; d.classList.remove('is-closing'); finish(); };
            anim.oncancel = function () { anim = null; };
        }
        sm.addEventListener('click', function (e) {
            e.preventDefault();
            if (d.open && !d.classList.contains('is-closing')) close(); else open();
        });
    }

    // ---- 物語 ----
    (function () {
        var root = $('storyList');
        ERAS.forEach(function (era) {
            var list = AREAS.filter(function (a) { return a.era === era; });
            if (!list.length) return;
            root.appendChild(el('h3', 'aa-era', era));
            list.forEach(function (a) {
                var d = el('details', 'aa-detail');
                var sm = el('summary');
                sm.appendChild(el('span', null, a.name));
                sm.appendChild(el('span', 'aa-cnt', a.count + '作品'));
                sm.appendChild(el('span', 'aa-ico'));
                d.appendChild(sm);
                var panel = el('div', 'aa-panel');
                a.items.forEach(function (it) {
                    var s = splitStory(it.story);
                    var box = el('div', 'aa-story-item');
                    var h = el('h4');
                    var im = document.createElement('img');
                    im.src = '../' + it.image; im.alt = ''; im.loading = 'lazy';
                    h.appendChild(im);
                    var t = el('span');
                    t.appendChild(document.createTextNode('No.' + it.id + '　' + it.name));
                    t.appendChild(el('span', 'aa-by', '作者：' + it.author));
                    h.appendChild(t);
                    box.appendChild(h);
                    if (s.label) box.appendChild(el('p', 'aa-file', s.label));
                    box.appendChild(el('p', 'aa-body', s.body));
                    panel.appendChild(box);
                });
                d.appendChild(panel);
                setupAccordion(d, sm, panel);
                root.appendChild(d);
            });
        });
        root.appendChild(el('p', 'aa-fiction', '※物語はすべてフィクションです。'));
    })();

    // ---- マップ ----
    function openMapModal(src, alt) {
        $('mapModal').classList.remove('is-zoomed');
        $('mapModal').scrollTop = 0; $('mapModal').scrollLeft = 0;
        $('mapModalImg').src = src; $('mapModalImg').alt = alt;
        $('mapModal').hidden = false; document.body.style.overflow = 'hidden';
        $('mapModalClose').focus();
    }
    function closeMapModal() { $('mapModal').hidden = true; $('mapModal').classList.remove('is-zoomed'); document.body.style.overflow = ''; }
    $('mapModalClose').addEventListener('click', closeMapModal);
    $('mapModal').addEventListener('click', function (e) {
        if (e.target.id === 'mapModalImg') {
            var m = $('mapModal'); m.classList.toggle('is-zoomed');
            m.scrollTop = 0; m.scrollLeft = 0;
        } else if (e.target.id === 'mapModal') closeMapModal();
    });
    $('allMapBtn').addEventListener('click', function () { openMapModal('../images/areamap-highres.png', '八王子市全体のエリアマップ（拡大）'); });

    (function () {
        var root = $('mapList');
        AREAS.forEach(function (a) {
            var c = el('article', 'aa-map-card');
            var h = el('h4'); h.appendChild(el('span', null, a.name)); h.appendChild(el('small', null, a.era));
            c.appendChild(h);
            var im = document.createElement('img');
            im.src = '../' + a.map; im.alt = a.name + 'のマップ'; im.loading = 'lazy';
            im.addEventListener('click', function () { openMapModal(im.src, im.alt); });
            c.appendChild(im);
            var ul = el('ul');
            [['最寄り駅', a.station], ['彫刻の数', a.count + '作品'], ['難易度', a.level], ['目安', a.route]].forEach(function (r) {
                ul.appendChild(el('li', null, r[0] + '：' + r[1]));
            });
            c.appendChild(ul);
            var link = el('a', 'btn-outline'); link.href = a.page;
            link.appendChild(el('span', 'btn-main-text', 'このエリアのスタンプ帳を見る'));
            c.appendChild(link);
            root.appendChild(c);
        });
    })();

    // ---- 初期表示 ----
    update();
    var h = (location.hash || '').replace('#', '');
    if (tabs.indexOf(h) > 0) showTab(h, false);
})();
