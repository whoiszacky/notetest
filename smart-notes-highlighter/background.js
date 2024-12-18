chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
      id: "smartNotes",
      title: "Save to Smart Notes",
      contexts: ["selection"]
    });
  });
  
  chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "smartNotes") {
      chrome.tabs.sendMessage(tab.id, {
        action: "openNoteModal",
        text: info.selectionText
      });
    }
  });
  
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "syncNote") {
      fetch('http://localhost:3000/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + message.token
        },
        body: JSON.stringify(message.noteData)
      })
      .then(response => response.json())
      .then(data => sendResponse({status: 'success', data: data}))
      .catch(error => sendResponse({status: 'error', error: error}));
      return true;
    }
  });
  