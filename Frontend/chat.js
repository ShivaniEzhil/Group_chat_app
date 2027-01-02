(() => {
    const SENDER_COLORS = {
        Aarav: "#0f766e",
        Meera: "#b45309",
        Kabir: "#6d28d9",
        Diya: "#be123c",
        Rohan: "#0369a1",
        Ananya: "#047857"
    };

    const AVATAR_GRADIENTS = {
        "project-crew": "linear-gradient(135deg, #0f766e, #14b8a6)",
        "weekend-plan": "linear-gradient(135deg, #b45309, #f59e0b)",
        "study-group": "linear-gradient(135deg, #4338ca, #6366f1)",
        "family-circle": "linear-gradient(135deg, #be123c, #fb7185)"
    };

    const SIMULATED_REPLIES = [
        "Got it, looks super clean!",
        "Awesome, I will push my update shortly.",
        "Agreed! Should we hop on a quick call at 6 PM?",
        "Just checked — works smoothly on mobile too.",
        "Thanks for the update! 🙌",
        "Let's pin this message so everyone sees it."
    ];

    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    function makeDate(base, hours, minutes) {
        const d = new Date(base);
        d.setHours(hours, minutes, 0, 0);
        return d;
    }

    const chats = [
        {
            id: "project-crew",
            name: "Project Crew",
            initials: "PC",
            members: ["You", "Aarav", "Meera", "Kabir", "Diya"],
            unread: 0,
            messages: [
                {
                    id: 1,
                    sender: "Aarav",
                    text: "Hey team! Did everyone pull the latest login and signup changes?",
                    timestamp: makeDate(yesterday, 18, 12),
                    outgoing: false
                },
                {
                    id: 2,
                    sender: "Meera",
                    text: "Yes, pulled and tested locally. Looks great so far!",
                    timestamp: makeDate(yesterday, 18, 15),
                    outgoing: false
                },
                {
                    id: 3,
                    sender: "You",
                    text: "Awesome! Next up is building the chat window view with timestamps and smooth scrolling.",
                    timestamp: makeDate(yesterday, 18, 19),
                    outgoing: true
                },
                {
                    id: 4,
                    sender: "Kabir",
                    text: "Make sure we include date dividers like Yesterday / Today and a scroll-to-bottom button.",
                    timestamp: makeDate(now, 9, 40),
                    outgoing: false
                },
                {
                    id: 5,
                    sender: "Diya",
                    text: "And auto-expanding message box with Enter to send + Shift+Enter for new lines!",
                    timestamp: makeDate(now, 9, 44),
                    outgoing: false
                },
                {
                    id: 6,
                    sender: "Aarav",
                    text: "Also keep the sidebar search working so switching groups is instant.",
                    timestamp: makeDate(now, 9, 51),
                    outgoing: false
                },
                {
                    id: 7,
                    sender: "You",
                    text: "On it! Almost done with the chat UI and enhanced login/signup styling.",
                    timestamp: makeDate(now, 10, 2),
                    outgoing: true
                },
                {
                    id: 8,
                    sender: "Meera",
                    text: "Can't wait to see it! Drop a preview once it's ready 🚀",
                    timestamp: makeDate(now, 10, 5),
                    outgoing: false
                },
                {
                    id: 9,
                    sender: "Kabir",
                    text: "Try scrolling up and triggering a simulated incoming message from the menu to test the unread badge.",
                    timestamp: makeDate(now, 10, 14),
                    outgoing: false
                }
            ]
        },
        {
            id: "weekend-plan",
            name: "Weekend Plan",
            initials: "WP",
            members: ["You", "Rohan", "Ananya", "Aarav"],
            unread: 2,
            messages: [
                {
                    id: 101,
                    sender: "Rohan",
                    text: "Are we still on for the morning trek this Saturday?",
                    timestamp: makeDate(yesterday, 20, 5),
                    outgoing: false
                },
                {
                    id: 102,
                    sender: "Ananya",
                    text: "Count me in! We should leave around 6:30 AM to beat traffic.",
                    timestamp: makeDate(now, 8, 22),
                    outgoing: false
                },
                {
                    id: 103,
                    sender: "Aarav",
                    text: "I'll bring extra water bottles and sandwiches ☕",
                    timestamp: makeDate(now, 8, 30),
                    outgoing: false
                }
            ]
        },
        {
            id: "study-group",
            name: "Fullstack Cohort",
            initials: "FC",
            members: ["You", "Diya", "Kabir", "Meera"],
            unread: 0,
            messages: [
                {
                    id: 201,
                    sender: "Diya",
                    text: "Quick reminder: keep backend and frontend commits clean and focused.",
                    timestamp: makeDate(yesterday, 15, 10),
                    outgoing: false
                },
                {
                    id: 202,
                    sender: "You",
                    text: "Good tip! Pushing only the Frontend folder updates for this task.",
                    timestamp: makeDate(yesterday, 15, 24),
                    outgoing: true
                }
            ]
        },
        {
            id: "family-circle",
            name: "Family Circle",
            initials: "FM",
            members: ["You", "Mom", "Dad"],
            unread: 1,
            messages: [
                {
                    id: 301,
                    sender: "Mom",
                    text: "Dinner is at 8 PM tonight. Don't work too late!",
                    timestamp: makeDate(now, 11, 15),
                    outgoing: false
                }
            ]
        }
    ];

    let activeChatId = chats[0].id;
    let currentUserId = null;
    let currentPersonalRoom = null;
    let socket = null;
    let isLoggingOut = false;
    let searchQuery = "";
    let messageFilter = "";
    let scrolledUpUnread = 0;
    let toastTimer = null;
    let nextMessageId = 1000;

    // DOM Elements
    const appShell = document.getElementById("appShell");
    const chatListEl = document.getElementById("chatList");
    const chatSearchEl = document.getElementById("chatSearch");
    const personalChatForm = document.getElementById("personalChatForm");
    const personalEmailInput = document.getElementById("personalEmailInput");
    const activeChatAvatar = document.getElementById("activeChatAvatar");
    const activeChatName = document.getElementById("activeChatName");
    const activeChatMembers = document.getElementById("activeChatMembers");
    const messagesContainer = document.getElementById("messagesContainer");
    const messageForm = document.getElementById("messageForm");
    const messageInput = document.getElementById("messageInput");
    const sendBtn = document.getElementById("sendBtn");
    const scrollBottomBtn = document.getElementById("scrollBottomBtn");
    const scrollUnreadBadge = document.getElementById("scrollUnreadBadge");
    const backToListBtn = document.getElementById("backToListBtn");
    const typingIndicator = document.getElementById("typingIndicator");
    const typingName = document.getElementById("typingName");

    const chatMenuBtn = document.getElementById("chatMenuBtn");
    const chatMenu = document.getElementById("chatMenu");
    const simulateMsgBtn = document.getElementById("simulateMsgBtn");
    const scrollBottomMenuBtn = document.getElementById("scrollBottomMenuBtn");
    const clearChatBtn = document.getElementById("clearChatBtn");

    const searchMsgBtn = document.getElementById("searchMsgBtn");
    const inChatSearch = document.getElementById("inChatSearch");
    const messageFilterInput = document.getElementById("messageFilterInput");
    const closeSearchBtn = document.getElementById("closeSearchBtn");

    const emojiToggleBtn = document.getElementById("emojiToggleBtn");
    const emojiPicker = document.getElementById("emojiPicker");
    const attachBtn = document.getElementById("attachBtn");
    const newChatBtn = document.getElementById("newChatBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const toastEl = document.getElementById("toast");

    const currentUserAvatar = document.getElementById("currentUserAvatar");
    const currentUserName = document.getElementById("currentUserName");

    // Formatting Helpers
    function formatTime(date) {
        return date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function getDateKey(date) {
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    }

    function formatDateLabel(date) {
        const todayKey = getDateKey(new Date());
        const yestKey = getDateKey(new Date(Date.now() - 24 * 60 * 60 * 1000));
        const key = getDateKey(date);

        if (key === todayKey) return "Today";
        if (key === yestKey) return "Yesterday";
        return date.toLocaleDateString([], {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function getInitials(name) {
        const parts = name.trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return "U";
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }

    function getActiveChat() {
        return chats.find((c) => c.id === activeChatId) || chats[0];
    }

    function showToast(text) {
        toastEl.textContent = text;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.hidden = true;
        }, 2200);
    }

    function createDoubleTickSvg() {
        const span = document.createElement("span");
        span.className = "msg-ticks";
        span.setAttribute("aria-label", "Read");
        span.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="2 13 7 18 16 7"/><polyline points="11 15 14 18 22 7"/></svg>`;
        return span;
    }

    // Load logged-in user name from existing /profile endpoint if token exists
    async function loadUserProfile() {
        const token = localStorage.getItem("token");
        if (!token || typeof axios === "undefined") return;

        try {
            const response = await axios.get("http://localhost:3000/profile", {
                headers: { Authorization: `Bearer ${token}` }
            });
            const user = response.data?.user;
            if (user?.id) {
                currentUserId = user.id;
            }
            if (user?.name) {
                currentUserName.textContent = user.name;
                currentUserAvatar.textContent = getInitials(user.name);
            }
        } catch {
            // Keep default guest profile when backend is offline or token is invalid
        }
    }

    // Load persisted messages from GET /message
    async function loadMessages() {
        const token = localStorage.getItem("token");
        if (!token || typeof axios === "undefined") return;

        try {
            const response = await axios.get("http://localhost:3000/message", {
                headers: { Authorization: `Bearer ${token}` }
            });

            const rows = response.data?.data || [];
            const dbMessages = rows.map((msg) => {
                const isOutgoing = currentUserId !== null && msg.userId === currentUserId;
                return {
                    id: msg.id,
                    userId: msg.userId,
                    sender: isOutgoing ? "You" : (msg.senderName || `User ${msg.userId}`),
                    text: msg.message,
                    timestamp: new Date(msg.createdAt),
                    outgoing: isOutgoing
                };
            });

            const mainChat = chats[0];
            mainChat.messages = dbMessages;

            renderChatList();
            if (activeChatId === mainChat.id) {
                renderMessages(mainChat, { autoScroll: true, instant: true });
            }
        } catch (error) {
            if (error.response?.status === 401) {
                showToast("Session expired. Please login again.");
            } else {
                showToast(error.response?.data?.message || "Failed to load messages");
            }
        }
    }

    // Live message helper (deduplicates by message ID)
    function appendLiveMessage(msg) {
        const mainChat = chats[0];
        if (msg.id && mainChat.messages.some((m) => m.id === msg.id)) {
            return;
        }

        const isOutgoing = currentUserId !== null && msg.userId === currentUserId;
        const wasNearBottom = isNearBottom();

        mainChat.messages.push({
            id: msg.id ?? nextMessageId++,
            userId: msg.userId,
            sender: isOutgoing ? "You" : (msg.senderName || `User ${msg.userId}`),
            text: msg.message,
            timestamp: msg.createdAt ? new Date(msg.createdAt) : new Date(),
            outgoing: isOutgoing
        });

        if (activeChatId !== mainChat.id) {
            if (!isOutgoing) mainChat.unread += 1;
            renderChatList();
            return;
        }

        renderChatList();

        if (isOutgoing || wasNearBottom) {
            renderMessages(mainChat, { autoScroll: true });
        } else {
            scrolledUpUnread += 1;
            renderMessages(mainChat, { autoScroll: false });
            updateScrollButton();
        }
    }

    // Personal chat helpers
    function getOrCreatePersonalChat({ roomId, targetUserId, targetUserName, targetUserEmail }) {
        let chat = chats.find((c) => c.id === roomId);
        if (!chat) {
            const label = targetUserName || targetUserEmail || `User ${targetUserId}`;
            chat = {
                id: roomId,
                name: label,
                initials: getInitials(label),
                members: [targetUserEmail || "Personal Chat"],
                unread: 0,
                messages: [],
                isPersonal: true,
                targetUserId,
                targetUserEmail: targetUserEmail || ""
            };
            chats.unshift(chat);
        } else {
            if (targetUserName) {
                chat.name = targetUserName;
                chat.initials = getInitials(targetUserName);
            }
            if (targetUserEmail) {
                chat.targetUserEmail = targetUserEmail;
                chat.members = [targetUserEmail];
            }
            if (targetUserId) {
                chat.targetUserId = targetUserId;
            }
        }
        return chat;
    }

    function leaveActivePersonalRoom(nextRoomId = null) {
        if (!currentPersonalRoom) return;
        if (nextRoomId && currentPersonalRoom.roomId === nextRoomId) return;

        if (socket && socket.connected) {
            socket.emit("leave_room", { roomId: currentPersonalRoom.roomId });
        }
        currentPersonalRoom = null;
    }

    function appendPersonalMessage(msg) {
        const isOutgoing = currentUserId !== null && msg.userId === currentUserId;
        const fallbackName = isOutgoing
            ? currentPersonalRoom?.targetUserName || `User ${msg.targetUserId}`
            : msg.senderName || `User ${msg.userId}`;
        const otherUserId = isOutgoing ? msg.targetUserId : msg.userId;

        const chat = getOrCreatePersonalChat({
            roomId: msg.roomId,
            targetUserId: otherUserId,
            targetUserName: isOutgoing ? undefined : msg.senderName || fallbackName,
            targetUserEmail: currentPersonalRoom?.roomId === msg.roomId
                ? currentPersonalRoom.targetUserEmail
                : undefined
        });

        const wasNearBottom = isNearBottom();

        chat.messages.push({
            id: nextMessageId++,
            userId: msg.userId,
            sender: isOutgoing ? "You" : (msg.senderName || `User ${msg.userId}`),
            text: msg.message,
            timestamp: msg.createdAt ? new Date(msg.createdAt) : new Date(),
            outgoing: isOutgoing
        });

        if (activeChatId !== chat.id) {
            if (!isOutgoing) chat.unread += 1;
            renderChatList();
            return;
        }

        renderChatList();

        if (isOutgoing || wasNearBottom) {
            renderMessages(chat, { autoScroll: true });
        } else {
            scrolledUpUnread += 1;
            renderMessages(chat, { autoScroll: false });
            updateScrollButton();
        }
    }

    // Connect Socket.IO client to localhost:3000 for real-time updates
    function connectSocket() {
        const token = localStorage.getItem("token");
        if (!token || isLoggingOut || typeof io === "undefined") return;

        if (socket && socket.connected) {
            return;
        }

        socket = io("http://localhost:3000", {
            auth: { token }
        });

        socket.on("connect", () => {
            console.log("Socket.IO connected:", socket.id);
        });

        socket.on("newMessage", (msg) => {
            if (msg) {
                appendLiveMessage(msg);
            }
        });

        socket.on("room_joined", (data) => {
            if (!data?.roomId) return;

            currentPersonalRoom = {
                roomId: data.roomId,
                targetUserId: data.targetUserId,
                targetUserName: data.targetUserName,
                targetUserEmail: data.targetUserEmail
            };

            const personalChat = getOrCreatePersonalChat(data);
            selectChat(personalChat.id, { skipSocketSync: true });
            personalEmailInput.value = "";
            showToast(`Joined chat with ${personalChat.name}`);
        });

        socket.on("new_message", (msg) => {
            if (msg && msg.roomId) {
                appendPersonalMessage(msg);
            }
        });

        socket.on("personal_error", (err) => {
            showToast(err?.message || "Personal chat error");
        });

        socket.on("connect_error", (error) => {
            console.log("Socket.IO connection error:", error.message);
        });

        socket.on("disconnect", (reason) => {
            console.log("Socket.IO disconnected:", reason);
        });
    }

    // Scroll Helpers
    function isNearBottom(threshold = 90) {
        const distance =
            messagesContainer.scrollHeight -
            messagesContainer.scrollTop -
            messagesContainer.clientHeight;
        return distance <= threshold;
    }

    function scrollToBottom(behavior = "smooth") {
        messagesContainer.scrollTo({
            top: messagesContainer.scrollHeight,
            behavior
        });
        scrolledUpUnread = 0;
        updateScrollButton();
    }

    function updateScrollButton() {
        const nearBottom = isNearBottom();
        scrollBottomBtn.hidden = nearBottom && scrolledUpUnread === 0;

        if (scrolledUpUnread > 0) {
            scrollUnreadBadge.textContent = String(scrolledUpUnread);
            scrollUnreadBadge.hidden = false;
        } else {
            scrollUnreadBadge.hidden = true;
        }
    }

    // Render Sidebar Chat List
    function renderChatList() {
        chatListEl.innerHTML = "";
        const q = searchQuery.trim().toLowerCase();

        const filtered = chats.filter((chat) => {
            if (!q) return true;
            if (chat.name.toLowerCase().includes(q)) return true;
            return chat.messages.some((m) => m.text.toLowerCase().includes(q));
        });

        if (filtered.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = "No matching groups found.";
            chatListEl.appendChild(empty);
            return;
        }

        filtered.forEach((chat) => {
            const lastMsg = chat.messages[chat.messages.length - 1];
            const item = document.createElement("button");
            item.type = "button";
            item.className = "chat-item";
            item.setAttribute("role", "listitem");

            if (chat.id === activeChatId) item.classList.add("active");
            if (chat.unread > 0) item.classList.add("has-unread");

            const avatar = document.createElement("div");
            avatar.className = "avatar";
            avatar.textContent = chat.initials;
            if (AVATAR_GRADIENTS[chat.id]) {
                avatar.style.background = AVATAR_GRADIENTS[chat.id];
            }

            const body = document.createElement("div");
            body.className = "chat-item-body";

            const top = document.createElement("div");
            top.className = "chat-item-top";

            const name = document.createElement("span");
            name.className = "chat-item-name";
            name.textContent = chat.name;

            const time = document.createElement("span");
            time.className = "chat-item-time";
            time.textContent = lastMsg ? formatTime(lastMsg.timestamp) : "";

            top.appendChild(name);
            top.appendChild(time);

            const bottom = document.createElement("div");
            bottom.className = "chat-item-bottom";

            const preview = document.createElement("span");
            preview.className = "chat-item-preview";
            if (lastMsg) {
                const prefix = lastMsg.outgoing ? "You: " : `${lastMsg.sender}: `;
                preview.textContent = prefix + lastMsg.text;
            } else {
                preview.textContent = "No messages yet";
            }

            bottom.appendChild(preview);

            if (chat.unread > 0) {
                const badge = document.createElement("span");
                badge.className = "unread-badge";
                badge.textContent = String(chat.unread);
                bottom.appendChild(badge);
            }

            body.appendChild(top);
            body.appendChild(bottom);

            item.appendChild(avatar);
            item.appendChild(body);

            item.addEventListener("click", () => {
                selectChat(chat.id);
            });

            chatListEl.appendChild(item);
        });
    }

    // Render Active Chat Header
    function renderHeader(chat) {
        activeChatAvatar.textContent = chat.initials;
        activeChatAvatar.style.background =
            AVATAR_GRADIENTS[chat.id] || "linear-gradient(135deg, #0f766e, #14b8a6)";
        activeChatName.textContent = chat.name;
        activeChatMembers.textContent = chat.members.join(", ");
    }

    // Render Messages Feed
    function renderMessages(chat, { autoScroll = false, instant = false } = {}) {
        messagesContainer.innerHTML = "";

        const filter = messageFilter.trim().toLowerCase();
        const visibleMessages = filter
            ? chat.messages.filter(
                  (m) =>
                      m.text.toLowerCase().includes(filter) ||
                      m.sender.toLowerCase().includes(filter)
              )
            : chat.messages;

        if (visibleMessages.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = filter
                ? "No messages match your search."
                : "No messages yet. Say hello to start the conversation!";
            messagesContainer.appendChild(empty);
            updateScrollButton();
            return;
        }

        let lastDateKey = "";
        let lastSender = "";

        visibleMessages.forEach((msg) => {
            const dateKey = getDateKey(msg.timestamp);
            if (dateKey !== lastDateKey) {
                const divider = document.createElement("div");
                divider.className = "date-divider";
                divider.textContent = formatDateLabel(msg.timestamp);
                messagesContainer.appendChild(divider);
                lastDateKey = dateKey;
                lastSender = "";
            }

            const row = document.createElement("div");
            row.className = `msg-row ${msg.outgoing ? "outgoing" : "incoming"}`;

            const isNewSender = msg.sender !== lastSender;
            if (isNewSender) {
                row.classList.add("new-sender");
            }

            const bubble = document.createElement("div");
            bubble.className = "msg-bubble";

            if (!msg.outgoing && isNewSender) {
                const senderEl = document.createElement("div");
                senderEl.className = "msg-sender";
                senderEl.textContent = msg.sender;
                senderEl.style.color = SENDER_COLORS[msg.sender] || "#0f766e";
                bubble.appendChild(senderEl);
            }

            const textEl = document.createElement("div");
            textEl.className = "msg-text";
            textEl.textContent = msg.text;
            bubble.appendChild(textEl);

            const meta = document.createElement("div");
            meta.className = "msg-meta";

            const timeEl = document.createElement("span");
            timeEl.textContent = formatTime(msg.timestamp);
            meta.appendChild(timeEl);

            if (msg.outgoing) {
                meta.appendChild(createDoubleTickSvg());
            }

            bubble.appendChild(meta);
            row.appendChild(bubble);
            messagesContainer.appendChild(row);

            lastSender = msg.sender;
        });

        if (autoScroll) {
            scrollToBottom(instant ? "auto" : "smooth");
        } else {
            updateScrollButton();
        }
    }

    // Select a Chat
    function selectChat(chatId, { skipSocketSync = false } = {}) {
        const targetChat = chats.find((c) => c.id === chatId) || chats[0];

        if (!skipSocketSync) {
            if (targetChat.isPersonal) {
                leaveActivePersonalRoom(targetChat.id);
                if (socket && socket.connected && currentPersonalRoom?.roomId !== targetChat.id) {
                    socket.emit("join_room", {
                        targetEmail: targetChat.targetUserEmail || undefined,
                        targetUserId: targetChat.targetUserId
                    });
                }
            } else {
                leaveActivePersonalRoom();
            }
        }

        activeChatId = targetChat.id;
        targetChat.unread = 0;
        scrolledUpUnread = 0;
        messageFilter = "";
        messageFilterInput.value = "";
        inChatSearch.hidden = true;
        closeMenu();
        emojiPicker.hidden = true;

        renderChatList();
        renderHeader(targetChat);
        renderMessages(targetChat, { autoScroll: true, instant: true });

        appShell.classList.add("mobile-chat-open");
        messageInput.focus();
    }

    // Auto-resize Composer Textarea
    function autoResizeInput() {
        messageInput.style.height = "auto";
        const nextHeight = Math.min(messageInput.scrollHeight, 132);
        messageInput.style.height = `${nextHeight}px`;
        sendBtn.disabled = messageInput.value.trim().length === 0;
    }

    // Send Outgoing Message
    let isSending = false;

    async function sendMessage() {
        if (isSending) return;

        const text = messageInput.value.trim();
        if (!text) return;

        const token = localStorage.getItem("token");
        if (!token) {
            showToast("Please login first to send messages");
            return;
        }

        if (typeof axios === "undefined") {
            showToast("Unable to reach server client. Please refresh.");
            return;
        }

        const chat = getActiveChat();

        if (chat.isPersonal) {
            if (!socket || !socket.connected) {
                showToast("Not connected to server yet. Please wait.");
                return;
            }

            socket.emit("new_message", {
                targetUserId: chat.targetUserId,
                message: text
            });

            messageInput.value = "";
            autoResizeInput();
            messageInput.focus();
            return;
        }

        isSending = true;
        sendBtn.disabled = true;

        try {
            const response = await axios.post(
                "http://localhost:3000/message",
                { message: text },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const saved = response.data?.data;

            if (saved) {
                appendLiveMessage(saved);
            } else {
                chat.messages.push({
                    id: nextMessageId++,
                    sender: "You",
                    text,
                    timestamp: new Date(),
                    outgoing: true
                });
                renderChatList();
                if (activeChatId === chat.id) {
                    renderMessages(chat, { autoScroll: true });
                }
            }

            messageInput.value = "";
            messageInput.focus();
        } catch (error) {
            if (error.response?.status === 401) {
                showToast("Session expired. Please login again.");
            } else {
                showToast(error.response?.data?.message || "Failed to send message");
            }
        } finally {
            isSending = false;
            autoResizeInput();
        }
    }

    // Simulate Incoming Message (great for testing scroll behavior)
    function simulateIncomingMessage() {
        const chat = getActiveChat();
        const others = chat.members.filter((m) => m !== "You");
        const sender = others[Math.floor(Math.random() * others.length)] || "Aarav";
        const text = SIMULATED_REPLIES[Math.floor(Math.random() * SIMULATED_REPLIES.length)];
        const wasNearBottom = isNearBottom();

        typingName.textContent = sender;
        typingIndicator.hidden = false;

        setTimeout(() => {
            typingIndicator.hidden = true;
            chat.messages.push({
                id: nextMessageId++,
                sender,
                text,
                timestamp: new Date(),
                outgoing: false
            });

            if (chat.id !== activeChatId) {
                chat.unread += 1;
                renderChatList();
                return;
            }

            renderChatList();

            if (wasNearBottom) {
                renderMessages(chat, { autoScroll: true });
            } else {
                scrolledUpUnread += 1;
                renderMessages(chat, { autoScroll: false });
                updateScrollButton();
            }
        }, 900);
    }

    // Menu helpers
    function closeMenu() {
        chatMenu.hidden = true;
        chatMenuBtn.setAttribute("aria-expanded", "false");
    }

    // Event Listeners
    messageForm.addEventListener("submit", (e) => {
        e.preventDefault();
        sendMessage();
    });

    messageInput.addEventListener("input", autoResizeInput);

    messageInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    messagesContainer.addEventListener("scroll", () => {
        if (isNearBottom()) {
            scrolledUpUnread = 0;
        }
        updateScrollButton();
    });

    scrollBottomBtn.addEventListener("click", () => {
        scrollToBottom("smooth");
    });

    chatSearchEl.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderChatList();
    });

    personalChatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const targetEmail = personalEmailInput.value.trim().toLowerCase();
        if (!targetEmail) return;

        if (!localStorage.getItem("token")) {
            showToast("Please login first to start a personal chat");
            return;
        }

        if (!socket || !socket.connected) {
            showToast("Socket not connected yet. Please try again.");
            return;
        }

        leaveActivePersonalRoom();
        socket.emit("join_room", { targetEmail });
    });

    backToListBtn.addEventListener("click", () => {
        appShell.classList.remove("mobile-chat-open");
    });

    chatMenuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpening = chatMenu.hidden;
        chatMenu.hidden = !isOpening;
        chatMenuBtn.setAttribute("aria-expanded", String(isOpening));
        emojiPicker.hidden = true;
    });

    simulateMsgBtn.addEventListener("click", () => {
        closeMenu();
        simulateIncomingMessage();
    });

    scrollBottomMenuBtn.addEventListener("click", () => {
        closeMenu();
        scrollToBottom("smooth");
    });

    clearChatBtn.addEventListener("click", () => {
        closeMenu();
        const chat = getActiveChat();
        chat.messages = [];
        scrolledUpUnread = 0;
        renderChatList();
        renderMessages(chat, { autoScroll: false });
        showToast("Messages cleared");
    });

    searchMsgBtn.addEventListener("click", () => {
        inChatSearch.hidden = !inChatSearch.hidden;
        if (!inChatSearch.hidden) {
            messageFilterInput.focus();
        } else {
            messageFilter = "";
            messageFilterInput.value = "";
            renderMessages(getActiveChat(), { autoScroll: true, instant: true });
        }
    });

    messageFilterInput.addEventListener("input", (e) => {
        messageFilter = e.target.value;
        renderMessages(getActiveChat(), { autoScroll: false });
    });

    closeSearchBtn.addEventListener("click", () => {
        inChatSearch.hidden = true;
        messageFilter = "";
        messageFilterInput.value = "";
        renderMessages(getActiveChat(), { autoScroll: true, instant: true });
    });

    emojiToggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        emojiPicker.hidden = !emojiPicker.hidden;
        closeMenu();
    });

    emojiPicker.addEventListener("click", (e) => {
        if (!e.target.classList.contains("emoji-btn")) return;
        messageInput.value += e.target.textContent;
        autoResizeInput();
        messageInput.focus();
    });

    attachBtn.addEventListener("click", () => {
        showToast("Attachments will be connected in the next step");
    });

    newChatBtn.addEventListener("click", () => {
        showToast("Group creation UI coming next");
    });

    logoutBtn.addEventListener("click", () => {
        isLoggingOut = true;
        leaveActivePersonalRoom();
        if (socket) {
            socket.disconnect();
            socket = null;
        }
        localStorage.removeItem("token");
    });

    document.addEventListener("click", (e) => {
        if (!chatMenu.hidden && !chatMenu.contains(e.target) && e.target !== chatMenuBtn) {
            closeMenu();
        }
        if (
            !emojiPicker.hidden &&
            !emojiPicker.contains(e.target) &&
            e.target !== emojiToggleBtn
        ) {
            emojiPicker.hidden = true;
        }
    });

    // Initial Render
    const initialChat = getActiveChat();
    renderChatList();
    renderHeader(initialChat);
    renderMessages(initialChat, { autoScroll: true, instant: true });
    autoResizeInput();

    async function initChat() {
        await loadUserProfile();
        await loadMessages();
        connectSocket();
    }

    initChat();
})();
