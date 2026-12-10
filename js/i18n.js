/* 天津滨海汽车工程职业学院 · 全站八语言切换引擎 */
(function () {
    'use strict';

    var LANGS = window.BINQI_LANGS || ['zh', 'en', 'ja', 'ko', 'fr', 'de', 'ru', 'es'];
    var DICT = window.BINQI_DICT || [];
    var STORE_KEY = 'binqi-lang';
    var HTML_LANG = {
        zh: 'zh-CN', en: 'en', ja: 'ja', ko: 'ko',
        fr: 'fr', de: 'de', ru: 'ru', es: 'es'
    };
    var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, OPTION: 1, SELECT: 1, TEXTAREA: 1, NOSCRIPT: 1 };
    var ATTRS = ['placeholder', 'title', 'alt', 'aria-label'];

    /* ---------- 词条表 ---------- */
    var MAPS = {};
    (function buildMaps() {
        for (var i = 1; i < LANGS.length; i++) {
            var map = Object.create(null);
            for (var k = 0; k < DICT.length; k++) {
                var row = DICT[k];
                if (row && row[0] && row[i]) { map[row[0]] = row[i]; }
            }
            MAPS[LANGS[i]] = map;
        }
    })();

    /* ---------- 原文快照 ---------- */
    var textNodes = [];   // { node, text }
    var attrNodes = [];   // { el, attr, text }
    var collected = false;

    function isSkippedEl(el) {
        if (!el || el.nodeType !== 1) { return false; }
        if (SKIP_TAGS[el.tagName]) { return true; }
        if (el.classList && el.classList.contains('no-i18n')) { return true; }
        if (el.closest && el.closest('.no-i18n')) { return true; }
        return false;
    }

    function collect() {
        if (collected || !document.body) { return; }
        collected = true;
        var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
        var node;
        while ((node = walker.nextNode())) {
            if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
            if (isSkippedEl(node.parentNode)) { continue; }
            textNodes.push({ node: node, text: node.nodeValue });
        }
        var list = document.querySelectorAll('[placeholder],[title],[alt],[aria-label]');
        for (var i = 0; i < list.length; i++) {
            var el = list[i];
            if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') { continue; }
            if (el.closest && el.closest('.no-i18n')) { continue; }
            for (var j = 0; j < ATTRS.length; j++) {
                var a = ATTRS[j];
                if (el.hasAttribute(a)) {
                    attrNodes.push({ el: el, attr: a, text: el.getAttribute(a) });
                }
            }
        }
    }

    /* ---------- 翻译 ---------- */
    function normalize(s) {
        return s.replace(/[\s\u00a0\u3000]+/g, ' ').trim();
    }

    function translate(raw, map) {
        var core = normalize(raw);
        if (!core) { return null; }
        var hit = map[core];
        if (!hit) {
            var pk = core.replace(/(\d+(?:\.\d+)?)/g, '{n}');
            if (pk !== core && map[pk]) {
                var nums = core.match(/(\d+(?:\.\d+)?)/g) || [];
                var i = 0;
                hit = map[pk].replace(/\{n\}/g, function () {
                    return nums[Math.min(i++, nums.length - 1)];
                });
            }
        }
        if (!hit) { return null; }
        var lead = (raw.match(/^[\s\u00a0\u3000]*/) || [''])[0];
        var tail = (raw.match(/[\s\u00a0\u3000]*$/) || [''])[0];
        return lead + hit + tail;
    }

    /* 动态文本翻译：供脚本生成的内容调用，支持 {n} 占位符与变量 */
    function t(text, vars) {
        if (!text) { return text; }
        var map = MAPS[currentLang()] || null;
        var hit = null;
        var core = normalize(text);
        if (map) {
            hit = map[core];
            if (!hit) {
                var pk = core.replace(/(\d+(?:\.\d+)?)/g, '{n}');
                if (pk !== core && map[pk]) { hit = map[pk]; }
            }
        }
        if (!hit) {
            /* 无词条（含中文环境）：只把占位符替换掉，文案保持原样 */
            if (vars) {
                return text.replace(/\{(\w+)\}/g, function (m0, k) {
                    return vars[k] != null ? vars[k] : m0;
                });
            }
            return text;
        }
        if (vars) {
            hit = hit.replace(/\{(\w+)\}/g, function (m0, k) {
                return vars[k] != null ? vars[k] : m0;
            });
        } else if (/\{n\}/.test(hit)) {
            var nums = core.match(/(\d+(?:\.\d+)?)/g) || [];
            var j = 0;
            hit = hit.replace(/\{n\}/g, function () { return nums[Math.min(j++, nums.length - 1)]; });
        }
        return hit;
    }

    function applyAll(lang) {
        collect();
        var map = MAPS[lang] || null;
        var i;

        for (i = 0; i < textNodes.length; i++) {
            var item = textNodes[i];
            if (!map) {
                item.node.nodeValue = item.text;
                continue;
            }
            var out = translate(item.text, map);
            item.node.nodeValue = out === null ? item.text : out;
        }

        for (i = 0; i < attrNodes.length; i++) {
            var it = attrNodes[i];
            var val = it.text;
            if (map) {
                var res = translate(val, map);
                if (res !== null) { val = res; }
            }
            if (it.el.getAttribute(it.attr) !== val) { it.el.setAttribute(it.attr, val); }
        }

        /* 页面标题 */
        var titleNode = null;
        if (document.head) {
            var titles = document.head.querySelectorAll('title');
            if (titles.length) {
                if (!window.__binqiTitle) { window.__binqiTitle = titles[0].textContent; }
                titleNode = titles[0];
                var t = map ? translate(window.__binqiTitle, map) : window.__binqiTitle;
                titleNode.textContent = t === null ? window.__binqiTitle : t;
            }
        }
        void titleNode;
    }

    function currentLang() {
        try {
            var q = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];
            var saved = q && LANGS.indexOf(q) >= 0 ? q : localStorage.getItem(STORE_KEY);
            if (saved && LANGS.indexOf(saved) >= 0) { return saved; }
        } catch (e) {}
        return 'zh';
    }

    function syncControls(lang) {
        var sels = document.querySelectorAll('.lang-switcher select, .hd-lang select, .mega-lang select, #langSelect');
        for (var i = 0; i < sels.length; i++) {
            if (sels[i].value !== lang) {
                try { sels[i].value = lang; } catch (e) {}
            }
        }
    }

    function setLang(lang, save) {
        if (LANGS.indexOf(lang) < 0) { lang = 'zh'; }
        applyAll(lang);
        document.documentElement.setAttribute('lang', HTML_LANG[lang] || lang);
        if (document.body) { document.body.setAttribute('data-lang', lang); }
        syncControls(lang);
        if (save !== false) {
            try { localStorage.setItem(STORE_KEY, lang); } catch (e) {}
        }
        document.dispatchEvent(new CustomEvent('binqi:langchange', { detail: { lang: lang } }));
    }

    /* ---------- 交互绑定 ---------- */
    function bind() {
        document.addEventListener('change', function (ev) {
            var el = ev.target;
            if (!el || el.tagName !== 'SELECT') { return; }
            if (!el.closest('.lang-switcher') && el.id !== 'langSelect') { return; }
            setLang(el.value, true);
        });
    }

    function init() {
        collect();
        bind();
        var lang = currentLang();
        setLang(lang, /[?&]lang=/.test(location.search));
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.BINQI_I18N = {
        setLang: function (lang) { setLang(lang, true); },
        getLang: currentLang,
        langs: LANGS,
        t: t,
        refresh: function () { collected = false; textNodes.length = 0; attrNodes.length = 0; setLang(currentLang(), false); }
    };
})();
