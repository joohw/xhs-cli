chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

// Keep Chromium's new-tab setting intact. Only navigate a fresh built-in tab.
chrome.tabs.onCreated.addListener(async tab => {
  const current = await chrome.tabs.get(tab.id);
  const url = current.pendingUrl || current.url;
  if (url === 'chrome://newtab/' || url === 'chrome://new-tab-page/') {
    await chrome.tabs.update(tab.id, { url: 'https://xhs-cli.com/skill' });
  }
});
