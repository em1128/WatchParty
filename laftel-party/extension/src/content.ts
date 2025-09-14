
const adapter = new window.LaftelAdapter();

adapter.attachObservers((e) => {
  chrome.runtime.sendMessage({
    type: 'video:event',
    event: e,
    t: adapter.getTime(),
    paused: adapter.isPaused()
  });
});

chrome.runtime.onMessage.addListener((msg) => {
  if (!msg || msg.type !== 'video:cmd') return;
  const { cmd, arg } = msg as { cmd: 'play' | 'pause' | 'seek' | 'seekTo'; arg?: number };

  if (cmd === 'play') adapter.play();
  if (cmd === 'pause') adapter.pause();
  if (cmd === 'seek' && typeof arg === 'number') adapter.setTime(adapter.getTime() + arg);
  if (cmd === 'seekTo' && typeof arg === 'number') adapter.setTime(arg);
});
