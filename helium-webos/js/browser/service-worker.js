/* Browser controls for the Dynamic Island overlay. */
const HOME = () => chrome.runtime.getURL('newtab.html');

function tabInfo(tab) {
  return { id: tab.id, title: tab.title || 'Untitled tab', url: tab.url || '', favIconUrl: tab.favIconUrl || '', active: !!tab.active };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const currentWindowId = sender.tab && sender.tab.windowId;
  const windowId = Number.isInteger(currentWindowId) ? currentWindowId : undefined;
  const queryTabs = () => chrome.tabs.query(windowId === undefined ? { currentWindow: true } : { windowId });

  if (message.type === 'helium:list-tabs') {
    queryTabs().then((tabs) => sendResponse({ tabs: tabs.map(tabInfo) }));
    return true;
  }
  if (message.type === 'helium:activate-tab' && Number.isInteger(message.id)) {
    chrome.tabs.update(message.id, { active: true });
    return false;
  }
  if (message.type === 'helium:close-tab' && Number.isInteger(message.id)) {
    chrome.tabs.remove(message.id);
    return false;
  }
  if (message.type === 'helium:home' && sender.tab) {
    chrome.tabs.update(sender.tab.id, { url: HOME() });
    return false;
  }
  if (message.type === 'helium:new-tab') {
    chrome.tabs.create({ url: HOME() });
    return false;
  }
  if (message.type === 'helium:reload' && sender.tab) {
    chrome.tabs.reload(sender.tab.id);
    return false;
  }
  return false;
});

function notifyTabs() {
  chrome.tabs.query({}).then((tabs) => {
    tabs.filter((tab) => Number.isInteger(tab.id)).forEach((tab) => {
      chrome.tabs.sendMessage(tab.id, { type: 'helium:tabs-changed' }).catch(() => {});
    });
  }).catch(() => {});
}

chrome.tabs.onCreated.addListener(notifyTabs);
chrome.tabs.onRemoved.addListener(notifyTabs);
chrome.tabs.onUpdated.addListener(notifyTabs);
