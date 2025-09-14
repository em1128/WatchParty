chrome.runtime.onInstalled.addListener(() => {
  // 액션(툴바 아이콘) 클릭 시 해당 탭에 사이드패널 열기
  // (Chrome 114+)
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

// 라프텔 탭에 들어갈 때만 우리 사이드패널을 보이도록 설정 (옵션)
chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  if (info.status !== "complete" || !tab.url) return;
  const isLaftel = /:\/\/([^/]*\.)?laftel\.net\//.test(tab.url);
  chrome.sidePanel.setOptions({
    tabId,
    path: "public/sidepanel.html",
    enabled: isLaftel
  });
});
