// Choice state belongs to a slide and follows the presenter's audience window.
(() => {
  const frame = document.querySelector('.slide-frame');
  const params = new URLSearchParams(location.search);
  const speaker = params.get('mode') === 'speaker';
  const states = new Map();
  const channel = typeof BroadcastChannel === 'function'
    ? new BroadcastChannel('seminar-choices:' + location.pathname + ':' + (params.get('session') || 'default'))
    : null;
  function render() {
    const page = frame.contentDocument?.querySelector('[data-page]');
    if (!page) return;
    const selected = states.get(page.dataset.page);
    for (const button of page.querySelectorAll('[data-pick]')) {
      button.setAttribute('aria-expanded', String(button.dataset.pick === selected));
    }
    for (const reply of page.querySelectorAll('[data-reply]')) {
      reply.hidden = reply.dataset.reply !== selected;
    }
  }
  frame.addEventListener('load', () => {
    const doc = frame.contentDocument;
    render();
    doc.addEventListener('click', event => {
      const button = event.target.closest('[data-pick]');
      if (!button) return;
      const page = button.closest('[data-page]').dataset.page;
      const selected = states.get(page) === button.dataset.pick ? null : button.dataset.pick;
      states.set(page, selected);
      render();
      channel?.postMessage({ type: 'choice', page, selected });
    });
    doc.addEventListener('keydown', event => {
      if (!event.target.closest('[data-pick]')) return;
      const action = { ArrowRight: '#next', ArrowLeft: '#previous' }[event.key];
      if (action) {
        event.preventDefault();
        document.querySelector(action).click();
      }
    });
  });
  if (!channel) return;
  channel.onmessage = ({ data }) => {
    if (data.type === 'request' && speaker) {
      for (const [page, selected] of states) channel.postMessage({ type: 'choice', page, selected });
    } else if (data.type === 'choice') {
      states.set(data.page, data.selected);
      render();
    }
  };
  if (!speaker) channel.postMessage({ type: 'request' });
})();
