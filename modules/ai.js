document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const claudeArtifactBtn = document.getElementById('claude-artifact-btn');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const sendChatBtn = document.getElementById('send-chat-btn');
    const voiceInputBtn = document.getElementById('voice-input-btn');
    const ttsToggle = document.getElementById('tts-enabled');

    // --- External Tools ---
    const manusLauncherBtn = document.getElementById('manus-launcher-btn');

    claudeArtifactBtn.addEventListener('click', () => {
        const claudeUrl = 'https://claude.ai/public/artifacts/0e6f226e-70b0-418d-a03c-77ba65e4ba14?fullscreen=false';
        window.open(claudeUrl, 'Claude Artifact', 'width=800,height=600');
    });

    function openManus() {
        window.open("https://chat.manus.ai", "_blank", "width=1200,height=700");
    }
    manusLauncherBtn.addEventListener('click', openManus);

    // --- Local Meta AI Chat ---
    let conversationHistory = [];

    const addMessageToChat = (sender, message) => {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', sender);
        messageElement.textContent = message;
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        if (sender === 'ai' && ttsToggle.checked) {
            speakText(message);
        }
    };

    const handleSendChat = async () => {
        const userInput = chatInput.value.trim();
        if (!userInput) return;

        addMessageToChat('user', userInput);
        conversationHistory.push({ role: 'user', content: userInput });
        chatInput.value = '';
        chatInput.disabled = true;
        sendChatBtn.disabled = true;

        try {
            const response = await fetch('http://localhost:11434/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'meta-llama-3-8b-instruct',
                    messages: conversationHistory,
                    stream: false // For simplicity, not using streaming responses
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const aiResponse = data.message.content;
            addMessageToChat('ai', aiResponse);
            conversationHistory.push({ role: 'assistant', content: aiResponse });

        } catch (error) {
            console.error('Error communicating with local AI server:', error);
            addMessageToChat('ai', 'Error: Could not connect to the local AI server. Make sure it is running.');
        } finally {
            chatInput.disabled = false;
            sendChatBtn.disabled = false;
            chatInput.focus();
        }
    };

    sendChatBtn.addEventListener('click', handleSendChat);
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendChat();
        }
    });

    // --- Web Speech API (Speech-to-Text) ---
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US';
        recognition.interimResults = false;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            chatInput.value += transcript;
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
        };

        voiceInputBtn.addEventListener('click', () => {
            try {
                recognition.start();
                voiceInputBtn.textContent = '...';
            } catch(e) {
                console.error("recognition.start() error", e)
            }
        });

        recognition.onend = () => {
            voiceInputBtn.textContent = '🎙️';
        }

    } else {
        voiceInputBtn.disabled = true;
        voiceInputBtn.textContent = 'N/A';
        console.warn('Speech Recognition not supported in this browser.');
    }

    // --- Web Speech Synthesis (Text-to-Speech) ---
    const speakText = (text) => {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
        } else {
            console.warn('Speech Synthesis not supported in this browser.');
        }
    };
});
