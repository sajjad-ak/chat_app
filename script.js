document.addEventListener('DOMContentLoaded', () => {
    const chatBox = document.getElementById('chat-box');
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const clearBtn = document.getElementById('clear-btn');

    const LOCAL_STORAGE_KEY = 'chat_messages';

    // Predefined bot responses
    const botResponses = [
        "Hello! How can I help you today?",
        "That's interesting. Tell me more!",
        "I'm a simple AI bot built with HTML, CSS, and JS.",
        "Could you clarify that?",
        "I'm here to assist you.",
        "Wow, I didn't know that!",
        "Let me think about that for a moment...",
        "Have a great day!"
    ];

    // Keyword based responses (Regex patterns)
    const keywordResponses = [
        { pattern: /how are you/i, response: "I'm doing great! How about you?" },
        { pattern: /who are you|what are you/i, response: "I'm a simple AI chat bot built with HTML, CSS, and JS." },
        { pattern: /your name/i, response: "You can call me AI Assistant." },
        { pattern: /how old are you/i, response: "I was born just a moment ago in your browser!" },
        { pattern: /what can you do/i, response: "I can chat with you, tell you the time, do simple math, and answer basic questions." },
        { pattern: /time|what time is it/i, response: () => `The current time is ${new Date().toLocaleTimeString()}` },
        { pattern: /date|what day is it/i, response: () => `Today is ${new Date().toLocaleDateString()}` },
        { pattern: /\b(hello|hi|hey)\b/i, response: "Hello there! How can I help?" },
        { pattern: /help/i, response: "Sure! Try asking me for the time, my name, or a simple math problem (like 'calculate 5 + 5')." },
        { pattern: /bye|goodbye/i, response: "Goodbye! Have a great day!" }
    ];

    // Load messages from localStorage
    function loadMessages() {
        const storedMessages = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedMessages) {
            const messages = JSON.parse(storedMessages);
            messages.forEach(msg => {
                appendMessage(msg.text, msg.sender, msg.timestamp, false);
            });
            scrollToBottom();
        } else {
            // Initial welcome message if no history
            setTimeout(() => {
                const initialMsg = "Hi! I'm your AI assistant. Send a message to start chatting!";
                addMessage(initialMsg, 'bot');
            }, 500);
        }
    }

    // Save message to localStorage
    function saveMessage(text, sender, timestamp) {
        let messages = [];
        const storedMessages = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedMessages) {
            messages = JSON.parse(storedMessages);
        }
        messages.push({ text, sender, timestamp });
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(messages));
    }

    // Append message element to DOM
    function appendMessage(text, sender, timestamp, animate = true) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender);
        
        // Remove animation class if loading from history to prevent all popping in at once
        if (!animate) {
            messageDiv.style.animation = 'none';
            messageDiv.style.opacity = '1';
            messageDiv.style.transform = 'translateY(0)';
        }

        const contentDiv = document.createElement('div');
        contentDiv.classList.add('message-content');
        contentDiv.textContent = text;

        const timeDiv = document.createElement('div');
        timeDiv.classList.add('message-timestamp');
        timeDiv.textContent = timestamp;

        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(timeDiv);

        chatBox.appendChild(messageDiv);
    }

    // Scroll to bottom of chat
    function scrollToBottom() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    // Add a new message (DOM + Storage + scroll)
    function addMessage(text, sender) {
        const now = new Date();
        const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        appendMessage(text, sender, timestamp, true);
        saveMessage(text, sender, timestamp);
        scrollToBottom();
    }

    // Handle bot reply
    function botReply(userText) {
        // Show typing indicator
        const typingIndicator = document.createElement('div');
        typingIndicator.classList.add('typing-indicator');
        typingIndicator.id = 'typing-indicator';
        typingIndicator.innerHTML = '<span></span><span></span><span></span>';
        chatBox.appendChild(typingIndicator);
        typingIndicator.style.display = 'block';
        scrollToBottom();

        // Simulate network delay
        setTimeout(() => {
            // Remove typing indicator
            const indicator = document.getElementById('typing-indicator');
            if (indicator) {
                indicator.remove();
            }

            let replyText = "";
            const lowerUserText = userText.toLowerCase();
            
            // Check for math calculation
            if (lowerUserText.includes("calculate") || lowerUserText.includes("what is")) {
                let mathExpression = lowerUserText.replace(/calculate|what is/gi, "").trim();
                mathExpression = mathExpression.replace(/\?/g, "");
                if (/^[\d\s\+\-\*\/\.\(\)]+$/.test(mathExpression) && mathExpression.length > 0) {
                    try {
                        const result = new Function('return ' + mathExpression)();
                        if (result !== undefined && !isNaN(result)) {
                            replyText = `The answer is ${result}`;
                        }
                    } catch (e) {
                        // Ignore
                    }
                }
            }
            
            // Check for keywords
            if (!replyText) {
                for (const item of keywordResponses) {
                    if (item.pattern.test(lowerUserText)) {
                        replyText = typeof item.response === 'function' ? item.response() : item.response;
                        break;
                    }
                }
            }

            // Fallback to random response
            if (!replyText) {
                const randomIndex = Math.floor(Math.random() * botResponses.length);
                replyText = botResponses[randomIndex];
            }

            addMessage(replyText, 'bot');
        }, 1000 + Math.random() * 1000); // 1-2 second delay
    }

    // Handle send button click
    function handleSend() {
        const text = messageInput.value.trim();
        if (text !== '') {
            addMessage(text, 'user');
            messageInput.value = '';
            messageInput.focus();
            
            // Trigger bot reply
            botReply(text);
        }
    }

    // Event listeners
    sendBtn.addEventListener('click', handleSend);

    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    });

    clearBtn.addEventListener('click', () => {
        if(confirm("Are you sure you want to clear the chat history?")) {
            localStorage.removeItem(LOCAL_STORAGE_KEY);
            chatBox.innerHTML = '';
        }
    });

    // Initialize
    loadMessages();
});
