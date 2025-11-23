// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDZi5S8Y2QUDgchUq1uU1QJ-wmSLxlGBZs",
  authDomain: "lumixchat.firebaseapp.com",
  projectId: "lumixchat",
  storageBucket: "lumixchat.firebasestorage.app",
  messagingSenderId: "216198123212",
  appId: "1:216198123212:web:7e00a6f84873b29f3c7c69"
};


// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// Global Variables
let currentUser = null;
let currentChat = null;
let contacts = [];
let groups = [];
let typingTimeout = null;
let emojiPickerVisible = false;

// DOM Elements
const elements = {
    // Sidebar
    contactsList: document.getElementById('contactsList'),
    currentUserAvatar: document.getElementById('currentUserAvatar'),
    currentUserName: document.getElementById('currentUserName'),
    currentUserStatus: document.getElementById('currentUserStatus'),
    currentUserStatusText: document.getElementById('currentUserStatusText'),
    
    // Chat Area
    noChatSelected: document.getElementById('noChatSelected'),
    chatHeader: document.getElementById('chatHeader'),
    messagesArea: document.getElementById('messagesArea'),
    messagesContainer: document.getElementById('messagesContainer'),
    messageInput: document.getElementById('messageInput'),
    
    // Chat Header
    chatUserAvatar: document.getElementById('chatUserAvatar'),
    chatUserName: document.getElementById('chatUserName'),
    chatUserStatus: document.getElementById('chatUserStatus'),
    chatUserLastSeen: document.getElementById('chatUserLastSeen'),
    
    // Message Input
    messageText: document.getElementById('messageText'),
    sendBtn: document.getElementById('sendBtn'),
    emojiBtn: document.getElementById('emojiBtn'),
    emojiPicker: document.getElementById('emojiPicker'),
    emojiGrid: document.getElementById('emojiGrid'),
    attachBtn: document.getElementById('attachBtn'),
    fileInput: document.getElementById('fileInput'),
    
    // Modals
    profileModal: document.getElementById('profileModal'),
    newGroupModal: document.getElementById('newGroupModal'),
    addMemberModal: document.getElementById('addMemberModal'),
    
    // Buttons
    editAvatarBtn: document.getElementById('editAvatarBtn'),
    newGroupBtn: document.getElementById('newGroupBtn'),
    settingsBtn: document.getElementById('settingsBtn'),
    backToContacts: document.getElementById('backToContacts'),
    
    // Typing
    typingIndicator: document.getElementById('typingIndicator'),
    typingText: document.getElementById('typingText')
};

// Emoji Data
const emojis = {
    smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠'],
    people: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '👊', '✊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🦷', '🦴', '👀', '👁️', '👅', '👄'],
    nature: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐻‍❄️', '🐨', '🐯', '🦁', '🐮', '🐷', '🐽', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🪱', '🐛', '🦋', '🐌', '🐞', '🐜', '🪰', '🪲', '🪳', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🦧', '🦣', '🐘', '🦛', '🦏', '🐪', '🐫', '🦒', '🦘', '🐃', '🐂', '🐄', '🐎', '🐖', '🐏', '🐑', '🦙', '🐐', '🦌', '🐕', '🐩', '🦮', '🐕‍🦺', '🐈', '🐈‍⬛', '🪶', '🐓', '🦃', '🦤', '🦚', '🦜', '🦢', '🦩', '🕊️', '🐇', '🦝', '🦨', '🦡', '🦫', '🦦', '🦥', '🐁', '🐀', '🐿️', '🦔'],
    food: ['🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🥫', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯'],
    activities: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🪂', '🏋️', '🤼', '🤸', '⛹️', '🤾', '🚴', '🧗', '🤺', '🏇', '🧘', '🎯', '🪀', '🎮', '🎲', '♟️', '🎭', '🩰', '🎨', '🎪', '🎤', '🎧', '🎼', '🎹', '🥁', '🪘', '🎷', '🎺', '🪗', '🎸', '🪕', '🎻', '🎬', '🏆'],
    objects: ['💡', '🔦', '🕯️', '🪔', '🧭', '🪩', '💸', '💵', '💴', '💶', '💷', '🪙', '💰', '💳', '💎', '⚖️', '🪜', '🦯', '🦽', '🦼', '🩼', '🛒', '🚬', '⚰️', '🪦', '⚱️', '🧿', '🪬', '🗿', '🪧', '🪪', '🎈', '🎉', '🎊', '🎎', '🎏', '🎐', '🎀', '🎁', '🪄', '🪅', '🪆', '🧸', '🪆', '🪭', '🪮', '🪡', '🪢', '🧵', '🧶', '🪰', '🪱', '🪲', '🪳', '🪴', '💐', '🌸', '💮', '🏵️', '🌹', '🥀', '🌺', '🌻', '🌼', '🌷', '🌱', '🪴', '🌲', '🌳', '🌴', '🌵', '🌾', '🌿', '☘️', '🍀', '🍁', '🍂', '🍃'],
    symbols: ['❤️', '🧡', '💛', '💚', '💙', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '🉑', '☢️', '☣️', '📴', '📳', '🈶', '🈚', '🈸', '🈺', '🈷️', '✴️', '🆚', '💮', '🉐', '㊙️', '㊗️', '🈴', '🈵', '🈹', '🈲', '🅰️', '🅱️', '🆎', '🆑', '🅾️', '🆘', '❌', '⭕', '🛑', '⛔', '📛', '🚫', '💯', '💢', '♨️', '🚷', '🚯', '🚳', '🚱', '🔞', '📵', '🚭'],
    flags: ['🏁', '🚩', '🎌', '🏴', '🏳️', '🏳️‍🌈', '🏳️‍⚧️', '🏴‍☠️', '🇦🇨', '🇦🇩', '🇦🇪', '🇦🇫', '🇦🇬', '🇦🇮', '🇦🇱', '🇦🇲', '🇦🇴', '🇦🇶', '🇦🇷', '🇦🇸', '🇦🇹', '🇦🇺', '🇦🇼', '🇦🇽', '🇦🇿', '🇧🇦', '🇧🇧', '🇧🇩', '🇧🇪', '🇧🇫', '🇧🇬', '🇧🇭', '🇧🇮', '🇧🇯', '🇧🇱', '🇧🇲', '🇧🇳', '🇧🇴', '🇧🇶', '🇧🇷', '🇧🇸', '🇧🇹', '🇧🇻', '🇧🇼', '🇧🇾', '🇧🇿', '🇨🇦', '🇨🇨', '🇨🇩', '🇨🇫', '🇨🇬', '🇨🇭', '🇨🇮', '🇨🇰', '🇨🇱', '🇨🇲', '🇨🇳', '🇨🇴', '🇨🇵', '🇨🇷', '🇨🇺', '🇨🇻', '🇨🇼', '🇨🇽', '🇨🇾', '🇨🇿', '🇩🇪', '🇩🇬', '🇩🇯', '🇩🇰', '🇩🇲', '🇩🇴', '🇩🇿', '🇪🇦', '🇪🇨', '🇪🇪', '🇪🇬', '🇪🇭', '🇪🇷', '🇪🇸', '🇪🇹', '🇪🇺', '🇫🇮', '🇫🇯', '🇫🇰', '🇫🇲', '🇫🇴', '🇫🇷', '🇬🇦', '🇬🇧', '🇬🇩', '🇬🇪', '🇬🇫', '🇬🇬', '🇬🇭', '🇬🇮', '🇬🇱', '🇬🇲', '🇬🇳', '🇬🇵', '🇬🇶', '🇬🇷', '🇬🇸', '🇬🇹', '🇬🇺', '🇬🇼', '🇬🇾']
};

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initApp();
    setupEventListeners();
    loadEmojiPicker();
});

// Initialize Firebase Auth and App
function initApp() {
    auth.onAuthStateChanged(async (user) => {
        if (user) {
            currentUser = user;
            await setupUserProfile(user);
            await loadContacts();
            setupRealtimeListeners();
        } else {
            window.location.href = 'login.html';
        }
    });
}

// Setup User Profile
async function setupUserProfile(user) {
    const userDoc = await db.collection('users').doc(user.uid).get();
    
    if (userDoc.exists) {
        const userData = userDoc.data();
        elements.currentUserName.textContent = userData.displayName || user.email;
        elements.currentUserStatusText.textContent = userData.status || 'Online';
        
        if (userData.photoURL) {
            elements.currentUserAvatar.src = userData.photoURL;
        }
        
        // Update online status
        await db.collection('users').doc(user.uid).update({
            lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
            isOnline: true
        });
    } else {
        // Create user document if it doesn't exist
        await db.collection('users').doc(user.uid).set({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email.split('@')[0],
            photoURL: user.photoURL || 'default-avatar.png',
            status: 'Online',
            isOnline: true,
            lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        elements.currentUserName.textContent = user.displayName || user.email.split('@')[0];
    }
}

// Load Contacts
async function loadContacts() {
    try {
        const usersSnapshot = await db.collection('users')
            .where('uid', '!=', currentUser.uid)
            .get();
            
        contacts = usersSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        displayContacts(contacts);
    } catch (error) {
        console.error('Error loading contacts:', error);
    }
}

// Display Contacts
function displayContacts(contacts) {
    elements.contactsList.innerHTML = '';
    
    contacts.forEach(contact => {
        const contactElement = document.createElement('div');
        contactElement.className = 'contact-item';
        contactElement.innerHTML = `
            <div class="contact-avatar">
                <img src="${contact.photoURL || 'default-avatar.png'}" alt="${contact.displayName}" class="avatar">
                <div class="online-status ${contact.isOnline ? 'online' : ''}"></div>
            </div>
            <div class="contact-info">
                <div class="contact-name">
                    <span>${contact.displayName}</span>
                </div>
                <div class="contact-last-message">
                    ${contact.status || 'Disponível'}
                </div>
            </div>
            <div class="contact-meta">
                <div class="contact-time">${formatLastSeen(contact.lastSeen)}</div>
            </div>
        `;
        
        contactElement.addEventListener('click', () => selectChat(contact));
        elements.contactsList.appendChild(contactElement);
    });
}

// Select Chat
function selectChat(contact) {
    currentChat = contact;
    
    // Update UI
    elements.noChatSelected.style.display = 'none';
    elements.chatHeader.style.display = 'flex';
    elements.messagesArea.style.display = 'flex';
    elements.messageInput.style.display = 'flex';
    
    // Update chat header
    elements.chatUserName.textContent = contact.displayName;
    elements.chatUserAvatar.src = contact.photoURL || 'default-avatar.png';
    elements.chatUserStatus.className = `online-status ${contact.isOnline ? 'online' : ''}`;
    elements.chatUserLastSeen.textContent = contact.isOnline ? 'Online' : formatLastSeen(contact.lastSeen);
    
    // Load messages
    loadMessages(contact.id);
    
    // Mark as read
    markMessagesAsRead(contact.id);
    
    // Mobile: hide sidebar
    if (window.innerWidth <= 768) {
        document.querySelector('.sidebar').classList.remove('active');
    }
}

// Load Messages
async function loadMessages(contactId) {
    const chatId = [currentUser.uid, contactId].sort().join('_');
    
    elements.messagesContainer.innerHTML = '';
    
    try {
        const messagesSnapshot = await db.collection('chats')
            .doc(chatId)
            .collection('messages')
            .orderBy('timestamp', 'asc')
            .get();
            
        messagesSnapshot.forEach(doc => {
            displayMessage(doc.data());
        });
        
        // Scroll to bottom
        scrollToBottom();
        
        // Setup real-time listener for new messages
        db.collection('chats')
            .doc(chatId)
            .collection('messages')
            .orderBy('timestamp', 'asc')
            .onSnapshot(snapshot => {
                snapshot.docChanges().forEach(change => {
                    if (change.type === 'added') {
                        displayMessage(change.doc.data());
                        scrollToBottom();
                        
                        // Play notification sound for new messages
                        if (change.doc.data().senderId !== currentUser.uid) {
                            playNotificationSound();
                            showNotification(`${currentChat.displayName}: ${change.doc.data().content}`);
                        }
                    }
                });
            });
            
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

// Display Message
function displayMessage(message) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${message.senderId === currentUser.uid ? 'sent' : 'received'}`;
    
    let contentHTML = '';
    if (message.type === 'image') {
        contentHTML = `<img src="${message.content}" alt="Imagem" class="message-image" onclick="viewImage('${message.content}')">`;
    } else {
        contentHTML = `<div class="message-content">${formatMessageContent(message.content)}</div>`;
    }
    
    messageElement.innerHTML = `
        <div class="message-bubble">
            ${contentHTML}
            <div class="message-time">
                ${formatTime(message.timestamp?.toDate())}
                ${message.senderId === currentUser.uid ? 
                    `<span class="message-status">
                        ${message.read ? '<i class="fas fa-check-double" style="color: #00ff88;"></i>' : 
                         message.delivered ? '<i class="fas fa-check-double"></i>' : 
                         '<i class="fas fa-check"></i>'}
                    </span>` : ''}
            </div>
        </div>
    `;
    
    elements.messagesContainer.appendChild(messageElement);
}

// Send Message
async function sendMessage() {
    const content = elements.messageText.value.trim();
    if (!content || !currentChat) return;
    
    const chatId = [currentUser.uid, currentChat.id].sort().join('_');
    
    const message = {
        content: content,
        senderId: currentUser.uid,
        receiverId: currentChat.id,
        type: 'text',
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
        delivered: false,
        read: false
    };
    
    try {
        await db.collection('chats')
            .doc(chatId)
            .collection('messages')
            .add(message);
            
        elements.messageText.value = '';
        resetTextareaHeight();
        
        // Update last message in contacts
        await updateLastMessage(chatId, content);
        
    } catch (error) {
        console.error('Error sending message:', error);
    }
}

// Send Image
async function sendImage(file) {
    if (!file || !currentChat) return;
    
    try {
        // Upload image to Firebase Storage
        const storageRef = storage.ref();
        const imageRef = storageRef.child(`chat_images/${Date.now()}_${file.name}`);
        const snapshot = await imageRef.put(file);
        const downloadURL = await snapshot.ref.getDownloadURL();
        
        const chatId = [currentUser.uid, currentChat.id].sort().join('_');
        
        const message = {
            content: downloadURL,
            senderId: currentUser.uid,
            receiverId: currentChat.id,
            type: 'image',
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            delivered: false,
            read: false
        };
        
        await db.collection('chats')
            .doc(chatId)
            .collection('messages')
            .add(message);
            
        await updateLastMessage(chatId, '📷 Imagem');
        
    } catch (error) {
        console.error('Error sending image:', error);
        alert('Erro ao enviar imagem. Tente novamente.');
    }
}

// Update Last Message
async function updateLastMessage(chatId, content) {
    await db.collection('chats').doc(chatId).set({
        lastMessage: content,
        lastMessageTime: firebase.firestore.FieldValue.serverTimestamp(),
        participants: [currentUser.uid, currentChat.id]
    }, { merge: true });
}

// Mark Messages as Read
async function markMessagesAsRead(contactId) {
    const chatId = [currentUser.uid, contactId].sort().join('_');
    
    try {
        const unreadMessages = await db.collection('chats')
            .doc(chatId)
            .collection('messages')
            .where('receiverId', '==', currentUser.uid)
            .where('read', '==', false)
            .get();
            
        const batch = db.batch();
        unreadMessages.forEach(doc => {
            batch.update(doc.ref, { read: true });
        });
        
        await batch.commit();
    } catch (error) {
        console.error('Error marking messages as read:', error);
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Send message
    elements.sendBtn.addEventListener('click', sendMessage);
    elements.messageText.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Typing indicator
    elements.messageText.addEventListener('input', handleTyping);
    
    // Emoji picker
    elements.emojiBtn.addEventListener('click', toggleEmojiPicker);
    
    // File attachment
    elements.attachBtn.addEventListener('click', () => elements.fileInput.click());
    elements.fileInput.addEventListener('change', (e) => {
        if (e.target.files[0]) {
            sendImage(e.target.files[0]);
            e.target.value = '';
        }
    });
    
    // Mobile back button
    elements.backToContacts.addEventListener('click', () => {
        document.querySelector('.sidebar').classList.add('active');
    });
    
    // Profile edit
    elements.editAvatarBtn.addEventListener('click', () => {
        elements.profileModal.style.display = 'flex';
    });
    
    // New group
    elements.newGroupBtn.addEventListener('click', () => {
        elements.newGroupModal.style.display = 'flex';
    });
    
    // Close modals
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').style.display = 'none';
        });
    });
    
    // Auto-resize textarea
    elements.messageText.addEventListener('input', resetTextareaHeight);
}

// Handle Typing Indicator
function handleTyping() {
    if (!currentChat) return;
    
    const chatId = [currentUser.uid, currentChat.id].sort().join('_');
    
    // Set user as typing
    db.collection('chats').doc(chatId).set({
        [`typing.${currentUser.uid}`]: true
    }, { merge: true });
    
    // Clear previous timeout
    if (typingTimeout) clearTimeout(typingTimeout);
    
    // Set timeout to remove typing indicator
    typingTimeout = setTimeout(() => {
        db.collection('chats').doc(chatId).set({
            [`typing.${currentUser.uid}`]: false
        }, { merge: true });
    }, 1000);
}

// Setup Realtime Listeners
function setupRealtimeListeners() {
    // Listen for typing indicators
    const chatsQuery = db.collection('chats')
        .where('participants', 'array-contains', currentUser.uid);
        
    chatsQuery.onSnapshot(snapshot => {
        snapshot.docChanges().forEach(change => {
            if (change.type === 'modified') {
                const data = change.doc.data();
                const otherUserId = data.participants.find(id => id !== currentUser.uid);
                
                if (currentChat && otherUserId === currentChat.id) {
                    const isTyping = data.typing && data.typing[otherUserId];
                    showTypingIndicator(isTyping, currentChat.displayName);
                }
            }
        });
    });
    
    // Listen for user status changes
    db.collection('users').onSnapshot(snapshot => {
        snapshot.docChanges().forEach(change => {
            if (change.type === 'modified') {
                const userData = change.doc.data();
                updateUserStatus(userData);
            }
        });
    });
}

// Show Typing Indicator
function showTypingIndicator(show, userName) {
    if (show) {
        elements.typingIndicator.style.display = 'flex';
        elements.typingText.textContent = `${userName} está digitando...`;
    } else {
        elements.typingIndicator.style.display = 'none';
    }
}

// Update User Status
function updateUserStatus(userData) {
    // Update in contacts list
    const contactElement = document.querySelector(`[data-user-id="${userData.uid}"]`);
    if (contactElement) {
        const statusElement = contactElement.querySelector('.online-status');
        const lastSeenElement = contactElement.querySelector('.contact-time');
        
        if (statusElement) {
            statusElement.className = `online-status ${userData.isOnline ? 'online' : ''}`;
        }
        if (lastSeenElement) {
            lastSeenElement.textContent = userData.isOnline ? 'Online' : formatLastSeen(userData.lastSeen);
        }
    }
    
    // Update in chat header if active
    if (currentChat && currentChat.id === userData.uid) {
        elements.chatUserStatus.className = `online-status ${userData.isOnline ? 'online' : ''}`;
        elements.chatUserLastSeen.textContent = userData.isOnline ? 'Online' : formatLastSeen(userData.lastSeen);
    }
}

// Load Emoji Picker
function loadEmojiPicker() {
    let currentCategory = 'smileys';
    
    // Category buttons
    document.querySelectorAll('.emoji-category').forEach(btn => {
        btn.addEventListener('click', () => {
            currentCategory = btn.dataset.category;
            document.querySelectorAll('.emoji-category').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderEmojis(currentCategory);
        });
    });
    
    // Initial render
    renderEmojis(currentCategory);
}

// Render Emojis
function renderEmojis(category) {
    elements.emojiGrid.innerHTML = '';
    emojis[category].forEach(emoji => {
        const emojiElement = document.createElement('button');
        emojiElement.className = 'emoji-item';
        emojiElement.textContent = emoji;
        emojiElement.addEventListener('click', () => {
            elements.messageText.value += emoji;
            elements.messageText.focus();
        });
        elements.emojiGrid.appendChild(emojiElement);
    });
}

// Toggle Emoji Picker
function toggleEmojiPicker() {
    emojiPickerVisible = !emojiPickerVisible;
    elements.emojiPicker.style.display = emojiPickerVisible ? 'block' : 'none';
}

// Close emoji picker when clicking outside
document.addEventListener('click', (e) => {
    if (!elements.emojiBtn.contains(e.target) && !elements.emojiPicker.contains(e.target)) {
        elements.emojiPicker.style.display = 'none';
        emojiPickerVisible = false;
    }
});

// Utility Functions
function formatTime(date) {
    if (!date) return '';
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatLastSeen(timestamp) {
    if (!timestamp) return '';
    
    const now = new Date();
    const lastSeen = timestamp.toDate();
    const diffMs = now - lastSeen;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Agora mesmo';
    if (diffMins < 60) return `Há ${diffMins} min`;
    if (diffHours < 24) return `Há ${diffHours} h`;
    if (diffDays < 7) return `Há ${diffDays} d`;
    
    return lastSeen.toLocaleDateString('pt-BR');
}

function formatMessageContent(content) {
    // Simple URL detection
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return content.replace(urlRegex, '<a href="$1" target="_blank" style="color: #ff6b35;">$1</a>');
}

function resetTextareaHeight() {
    elements.messageText.style.height = 'auto';
    elements.messageText.style.height = Math.min(elements.messageText.scrollHeight, 120) + 'px';
}

function scrollToBottom() {
    elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
}

function playNotificationSound() {
    const sound = document.getElementById('notificationSound');
    sound.currentTime = 0;
    sound.play().catch(e => console.log('Audio play failed:', e));
}

function showNotification(message) {
    if (Notification.permission === 'granted') {
        new Notification('Lumix Chat', {
            body: message,
            icon: 'lumixlogo.png'
        });
    }
}

// Request notification permission
if ('Notification' in window) {
    Notification.requestPermission();
}

// View Image Fullscreen
function viewImage(src) {
    const viewer = document.createElement('div');
    viewer.className = 'image-viewer';
    viewer.style.display = 'flex';
    viewer.innerHTML = `
        <img src="${src}" alt="Imagem">
        <button class="close-viewer">&times;</button>
    `;
    
    viewer.querySelector('.close-viewer').addEventListener('click', () => {
        document.body.removeChild(viewer);
    });
    
    viewer.addEventListener('click', (e) => {
        if (e.target === viewer) {
            document.body.removeChild(viewer);
        }
    });
    
    document.body.appendChild(viewer);
}

// Handle beforeunload - set user offline
window.addEventListener('beforeunload', async () => {
    if (currentUser) {
        await db.collection('users').doc(currentUser.uid).update({
            isOnline: false,
            lastSeen: firebase.firestore.FieldValue.serverTimestamp()
        });
    }
});

// Handle page visibility change
document.addEventListener('visibilitychange', async () => {
    if (currentUser) {
        if (document.hidden) {
            await db.collection('users').doc(currentUser.uid).update({
                isOnline: false,
                lastSeen: firebase.firestore.FieldValue.serverTimestamp()
            });
        } else {
            await db.collection('users').doc(currentUser.uid).update({
                isOnline: true,
                lastSeen: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
    }
});