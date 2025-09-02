const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

/**
 * Mengonversi string dengan Markdown dasar menjadi HTML, sekaligus membersihkannya.
 * Fungsi ini mencegah serangan XSS dengan melakukan escape karakter HTML terlebih dahulu,
 * baru kemudian menerapkan format yang aman.
 * Mendukung:
 * - Teks tebal (bold): **text**
 * - Baris baru (newline)
 * @param {string} markdownText Teks yang akan dikonversi.
 * @returns {string} String HTML yang telah dikonversi dan aman.
 */
function markdownToHtml(markdownText) {
  // 1. Escape karakter HTML untuk mencegah XSS.
  const escapedText = markdownText
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // 2. Konversi markdown ke tag HTML.
  // Konversi **teks tebal** menjadi <b>...</b> dan baris baru menjadi <br>.
  return escapedText.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI
  appendMessage('user', userMessage);
  input.value = '';

  // Create a placeholder for the bot's response and get a reference to it
  const botMessageElement = appendMessage('bot', 'Gemini is thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // The backend expects a `messages` array with the user's message
      body: JSON.stringify({ messages: [{ role: 'user', content: userMessage }] }),
    });

    if (!response.ok) {
      // Handle HTTP errors like 404 or 500
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();

    if (data && data.result) {
      // Konversi markdown ke HTML dan perbarui placeholder menggunakan innerHTML
      botMessageElement.innerHTML = markdownToHtml(data.result);
    } else {
      // Handle cases where the response is ok but doesn't contain the expected data
      botMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    // Handle network errors or errors from the fetch/json parsing
    console.error('Failed to get response:', error);
    botMessageElement.textContent = 'Failed to get response from server.';
  }
});

/**
 * Appends a message to the chat box and returns the message element.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The text content of the message.
 * @returns {HTMLElement} The newly created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box to show the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
