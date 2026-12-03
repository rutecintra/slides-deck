// Keep the selected topic in sync with the projected audience window.
(() => {
  const frame = document.querySelector('.slide-frame');
  const params = new URLSearchParams(location.search);
  const speaker = params.get('mode') === 'speaker';
  const channel = 'BroadcastChannel' in window
    ? new BroadcastChannel('topics:' + location.pathname + ':' + (params.get('session') || 'default'))
    : null;
  let selected = '0';
  function render() {
    const page = frame.contentDocument;
    page?.querySelectorAll('[data-panel]').forEach(panel => {
      panel.hidden = panel.dataset.panel !== selected;
    });
    page?.querySelectorAll('[data-topic]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.topic === selected));
    });
  }
  frame.addEventListener('load', () => {
    render();
    frame.contentDocument.addEventListener('click', event => {
      const button = event.target.closest('[data-topic]');
      if (button) {
        selected = button.dataset.topic;
        render();
        channel?.postMessage({ selected });
      }
    });
  });
  if (channel) {
    channel.onmessage = ({ data }) => {
      if (data.request && speaker) channel.postMessage({ selected });
      if (/^[0-4]$/.test(data.selected)) {
        selected = data.selected;
        render();
      }
    };
    if (!speaker) channel.postMessage({ request: true });
  }
})();
