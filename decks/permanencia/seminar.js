(() => {
  const frame = document.querySelector('.slide-frame');
  const params = new URLSearchParams(location.search);
  const speaker = params.get('mode') === 'speaker';
  const channel = typeof BroadcastChannel === 'function'
    ? new BroadcastChannel('seminar-cases:' + location.pathname + ':' + (params.get('session') || 'default'))
    : null;
  let openPage = null;
  function render() {
    const page = frame.contentDocument?.querySelector('[data-page]');
    const dialog = page?.querySelector('dialog');
    if (!dialog) return;
    const show = openPage === page.dataset.page;
    if (show && !dialog.open) dialog.showModal();
    if (!show && dialog.open) dialog.close();
  }
  function setCase(page) {
    openPage = page;
    render();
    channel?.postMessage({ type: 'case', page });
  }
  frame.addEventListener('load', () => {
    const doc = frame.contentDocument;
    const page = doc.querySelector('[data-page]');
    if (!page) return;
    const dialog = page.querySelector('dialog');
    if (!dialog) return;
    page.querySelector('[data-open-case]').addEventListener('click', () => setCase(page.dataset.page));
    dialog.addEventListener('click', event => {
      event.stopPropagation();
      if (event.target.closest('[data-close-case]') || event.target === dialog) setCase(null);
    });
    dialog.addEventListener('cancel', event => { event.preventDefault(); setCase(null); });
    dialog.addEventListener('keydown', event => event.stopPropagation());
    render();
  });
  if (channel) {
    channel.onmessage = ({ data }) => {
      if (data.type === 'request' && speaker) channel.postMessage({ type: 'case', page: openPage });
      if (data.type === 'case') { openPage = data.page; render(); }
    };
    if (!speaker) channel.postMessage({ type: 'request' });
  }
})();
