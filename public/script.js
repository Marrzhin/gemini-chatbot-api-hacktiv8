document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');
  const themeToggle = document.getElementById('theme-toggle');

  // Theme toggle logic
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
  });

  // Maintain conversation history in the expected format
  const conversation = [];

  // Helper function to append a message to the DOM
  function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', role);
    
    // Use marked to parse markdown for model responses if available
    if (role === 'model' && typeof marked !== 'undefined') {
      messageDiv.innerHTML = marked.parse(text);
    } else {
      messageDiv.textContent = text;
    }
    
    chatBox.appendChild(messageDiv);
    
    // Auto-scroll to the bottom
    chatBox.scrollTop = chatBox.scrollHeight;
    
    return messageDiv;
  }

  // Helper function to show a typing indicator
  function appendThinkingMessage() {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', 'model');
    messageDiv.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageDiv;
  }

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const text = userInput.value.trim();
    if (!text) return;

    // 1. Add the user's message to the chat box
    appendMessage('user', text);

    // Add to conversation history
    conversation.push({ role: 'user', text });

    // Clear the input field
    userInput.value = '';

    // 2. Show a typing indicator message
    const thinkingMessageDiv = appendThinkingMessage();

    try {
      // 3. Send the POST request to the backend
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // Send the complete conversation history array
        body: JSON.stringify({ conversation })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // 4. Replace the typing indicator with the AI's reply
      if (data && data.result) {
        if (typeof marked !== 'undefined') {
          thinkingMessageDiv.innerHTML = marked.parse(data.result);
        } else {
          thinkingMessageDiv.textContent = data.result;
        }
        
        // Add the AI's response to the conversation history
        conversation.push({ role: 'model', text: data.result });
      } else {
        throw new Error('Failed to get response from server.');
      }
    } catch (error) {
      console.error('Error in chat request:', error);
      // 5. Show error message if an error occurs
      thinkingMessageDiv.textContent = 'Sorry, no response received.';
      thinkingMessageDiv.classList.add('error');
    }
  });
});
