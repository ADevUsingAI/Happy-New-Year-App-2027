'use strict';
(async () => {
  try {
    if (typeof DecompressionStream !== 'function') throw new Error('このブラウザーは圧縮データの展開に対応していません。');
    const response = await fetch('./app.bundle.gz');
    if (!response.ok) throw new Error('アプリデータを読み込めませんでした（' + response.status + '）。');
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    const bundle = JSON.parse(await new Response(stream).text());
    const style = document.createElement('style');
    style.dataset.mokofuku = 'theme';
    style.textContent = bundle.css;
    document.head.append(style);
    const script = document.createElement('script');
    script.textContent = bundle.js + '\n//# sourceURL=./app-source.js';
    document.body.append(script);
  } catch (error) {
    console.error('もこ福の起動に失敗しました:', error);
    const message = document.createElement('p');
    message.setAttribute('role', 'alert');
    message.textContent = 'アプリを読み込めませんでした。通信状態を確認して、ページを再読み込みしてください。';
    message.style.cssText = 'margin:24px;padding:18px;border-radius:18px;background:#fff;color:#333;text-align:center';
    document.body.prepend(message);
  }
})();
