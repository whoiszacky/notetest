let currentSelection = '';

chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "openNoteModal") {
    currentSelection = message.text;
    showNoteModal(message.text);
  }
});

function showNoteModal(text) {
  const modal = document.createElement('div');
  modal.id = 'smart-notes-modal';
  modal.innerHTML = `
    <div class="smart-notes-overlay">
      <div class="smart-notes-modal-content">
        <h2>Save Note</h2>
        <textarea id="smart-notes-text" rows="4">${text}</textarea>
        <select id="smart-notes-subject">
          <option value="General">General</option>
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
        </select>
        <div class="smart-notes-actions">
          <button id="smart-notes-save">Save</button>
          <button id="smart-notes-cancel">Cancel</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById('smart-notes-save').addEventListener('click', saveNote);
  document.getElementById('smart-notes-cancel').addEventListener('click', closeModal);
}

function saveNote() {
  const text = document.getElementById('smart-notes-text').value;
  const subject = document.getElementById('smart-notes-subject').value;
  const noteData = {
    text: text,
    subject: subject,
    url: window.location.href,
    timestamp: new Date().toISOString()
  };

  chrome.runtime.sendMessage({
    action: 'syncNote',
    noteData: noteData,
    token: 'user_authentication_token'
  }, (response) => {
    if (response.status === 'success') {
      alert('Note saved successfully!');
      closeModal();
    } else {
      alert('Failed to save note. Please try again.');
    }
  });
}

function closeModal() {
  const modal = document.getElementById('smart-notes-modal');
  if (modal) {
    document.body.removeChild(modal);
  }
}
