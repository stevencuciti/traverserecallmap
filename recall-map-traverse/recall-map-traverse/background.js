/* Opens the dashboard from the toolbar icon or from the Traverse page panel. */
function openDashboard() { chrome.tabs.create({ url: chrome.runtime.getURL("dashboard.html") }); }
chrome.action.onClicked.addListener(openDashboard);
chrome.runtime.onMessage.addListener((m) => { if (m && m.type === "open-dashboard") openDashboard(); });
