chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "translateToDarija",
      title: "Translate \"%s\" to Darija",
      contexts: ["selection"]
    });
  });
});

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "translateToDarija" && info.selectionText) {

    await chrome.storage.local.set({
      selectedText: info.selectionText,
      timestamp: Date.now()
    });

    if (tab && tab.windowId) {
      chrome.sidePanel.open({ windowId: tab.windowId });
    }
  }
});