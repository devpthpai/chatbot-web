const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Array to store the conversation history
const conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to conversation and display it
  conversation.push({ role: 'user', text: userMessage });
  appendMessage('user', userMessage);
  input.value = '';

  // Show a temporary "Thinking..." message
  // const thinkingMsg = appendMessage('bot', 'Thinking...');
  const botMesssageElement = document.createElement('div');
  botMesssageElement.classList.add('message', 'bot');
  botMesssageElement.textContent = 'Thinking...';
  chatBox.appendChild(botMesssageElement);
  chatBox.scrollTop = chatBox.scrollHeight;
  
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to get response from server.');
    }

    const data = await response.json();
    const botMessage = data.result;

    if (botMessage) {
      // Update "Thinking..." message with the actual response
      botMesssageElement.textContent = botMessage;
      // Add AI response to conversation
      conversation.push({ role: 'model', text: botMessage });
    } else {
      botMesssageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    // Update "Thinking..." message with an error
    botMesssageElement.textContent = `Error: ${error.message}`;
  } finally {
    // Scroll to the bottom of the chat box
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

/**
 * Appends a message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message text.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
