// DOM elements
const chatContainer = document.getElementById('chatContainer');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const typingIndicator = document.getElementById('typingIndicator');

// Mock WebSocket class
class MockWebSocket {
    constructor() {
        this.onopen = null;
        this.onmessage = null;
        this.onclose = null;
        setTimeout(() => {
            if (this.onopen) this.onopen();
        }, 500);
    }

    send(message) {
        console.log('Message sent:', message);
        // Simulate server response after a delay
        setTimeout(() => {
            if (this.onmessage) {
                const botResponse = this.generateBotResponse(message);
                this.onmessage({ data: JSON.stringify(botResponse) });
            }
        }, 1000 + Math.random() * 2000);
    }

    generateBotResponse(userMessage) {
        const parsedMessage = JSON.parse(userMessage);
        const userText = parsedMessage.text.toLowerCase();
        
        let botText = "I'm not sure how to respond to that. Can you try asking something else?";
        
        if (userText.includes('hello') || userText.includes('hi')) {
            botText = "Hello there! How can I assist you today?";
        } else if (userText.includes('how are you')) {
            botText = "I'm just a bot, but I'm functioning well! How about you?";
        } else if (userText.includes('help')) {
            botText = "I can help answer questions about this application. What would you like to know?";
        } else if (userText.includes('features')) {
            botText = "This chat app features real-time messaging, message history, and responsive design. It's built with WebSocket technology!";
        } else if (userText.includes('thank')) {
            botText = "You're welcome! Is there anything else I can help with?";
        } else if (userText.includes('bye') || userText.includes('goodbye')) {
            botText = "Goodbye! Feel free to come back if you have more questions.";
        }
        
        return {
            type: 'message',
            text: botText,
            sender: 'bot',
            timestamp: new Date().toISOString()
        };
    }
}

// Initialize WebSocket
const ws = new MockWebSocket();

// Load messages from localStorage or initialize empty array
let messages = JSON.parse(localStorage.getItem('chatMessages')) || [
    {
        type: 'message',
        text: 'Hello! Welcome to the real-time chat application. How can I help you today?',
        sender: 'bot',
        timestamp: new Date().toISOString()
    }
];

// Display all messages
function displayMessages() {
    chatContainer.innerHTML = '';
    messages.forEach(message => {
        addMessageToChat(message, false);
    });
    scrollToBottom();
}

// Add a message to the chat
function addMessageToChat(message, save = true) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message');
    
    if (message.sender === 'user') {
        messageElement.classList.add('user-message');
    } else {
        messageElement.classList.add('bot-message');
    }
    
    const messageInfo = document.createElement('div');
    messageInfo.classList.add('message-info');
    
    const avatar = document.createElement('img');
    avatar.classList.add('avatar');
    avatar.src = message.sender === 'user' ? 
        'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/ba8d2bcd-f3d3-4235-bbaa-ad270e3b2028.png' : 
        'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/5651238c-8aa6-4901-a0a5-6abe676d1bc5.png';
    avatar.alt = message.sender === 'user' ? 
        'User profile picture with initial U' : 
        'Bot profile picture with initial B';
    
    const username = document.createElement('span');
    username.classList.add('username');
    username.textContent = message.sender === 'user' ? 'You' : 'Chat Bot';
    
    const time = document.createElement('span');
    time.classList.add('time');
    const date = new Date(message.timestamp);
    time.textContent = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    messageInfo.appendChild(avatar);
    messageInfo.appendChild(username);
    messageInfo.appendChild(time);
    
    const textElement = document.createElement('div');
    textElement.textContent = message.text;
    
    messageElement.appendChild(messageInfo);
    messageElement.appendChild(textElement);
    
    chatContainer.appendChild(messageElement);
    
    if (save) {
        messages.push(message);
        localStorage.setItem('chatMessages', JSON.stringify(messages));
        scrollToBottom();
    }
}

// Scroll chat to bottom
function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Show typing indicator
function showTypingIndicator() {
    typingIndicator.style.display = 'flex';
    scrollToBottom();
}

// Hide typing indicator
function hideTypingIndicator() {
    typingIndicator.style.display = 'none';
}

// WebSocket event handlers
ws.onmessage = function(event) {
    hideTypingIndicator();
    const message = JSON.parse(event.data);
    addMessageToChat(message);
};

// Send message
function sendMessage() {
    const text = messageInput.value.trim();
    if (text === '') return;
    
    const message = {
        type: 'message',
        text: text,
        sender: 'user',
        timestamp: new Date().toISOString()
    };
    
    addMessageToChat(message);
    ws.send(JSON.stringify(message));
    showTypingIndicator();
    messageInput.value = '';
}

// Event listeners
sendButton.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Initialize the chat
displayMessages();

// Focus the input field on load
messageInput.focus();
