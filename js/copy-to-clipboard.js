(function () {
    'use strict';

    // 把 .highlight 包成“卡片”：顶部工具条（左语言 / 右复制）+ 代码区
    function buildCard(highlightEl) {
        if (highlightEl.parentElement.classList.contains('code-block')) return;

        var codes = highlightEl.querySelectorAll('code');
        // 行号在第一个 code 里，正文在最后一个 code 里
        var codeEl = codes.length ? codes[codes.length - 1] : null;
        var lang = codeEl ? (codeEl.getAttribute('data-lang') || '') : '';

        var card = document.createElement('div');
        card.className = 'code-block';

        var toolbar = document.createElement('div');
        toolbar.className = 'code-toolbar';

        var langEl = document.createElement('span');
        langEl.className = 'code-lang';
        langEl.textContent = lang;

        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'code-copy';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', function () {
            copyText(codeEl ? codeEl.textContent : '')
                .then(function () { flash(copyBtn, 'Copied!'); })
                .catch(function () { flash(copyBtn, 'Failed'); });
        });

        toolbar.appendChild(langEl);
        toolbar.appendChild(copyBtn);

        highlightEl.parentNode.insertBefore(card, highlightEl);
        card.appendChild(toolbar);
        card.appendChild(highlightEl);
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            try {
                var ta = document.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', '');
                ta.style.position = 'fixed';
                ta.style.top = '-1000px';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                resolve();
            } catch (e) {
                reject(e);
            }
        });
    }

    function flash(btn, msg) {
        btn.textContent = msg;
        btn.classList.add('is-done');
        setTimeout(function () {
            btn.textContent = 'Copy';
            btn.classList.remove('is-done');
        }, 1200);
    }

    function init() {
        var blocks = document.querySelectorAll('.post-content .highlight');
        Array.prototype.forEach.call(blocks, buildCard);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
