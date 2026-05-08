import './WinWinCopilot.css';
import { useState, useRef, useEffect } from 'react';
import { 
  Bot, Send, ImagePlus, X, Sparkles, 
  Trash2, Loader2, Plus, MessageSquare, Menu 
} from 'lucide-react';
import { db } from '../../../firebase';
import { 
  collection, addDoc, onSnapshot, query, where, 
  doc, updateDoc, deleteDoc 
} from 'firebase/firestore';
import { useAuth } from '../../../context/AuthContext';
import { askSmartAssistant } from '../../../aiService';
import LoginModal from '../../components/shared/LoginModal/LoginModal'; // 🌟 تأكد من استيراد المودال من مساره الصحيح

const WinWinCopilot = () => {
  const { currentUser } = useAuth();
  
  const [activeChatId, setActiveChatId] = useState(localStorage.getItem('winwin_active_chat') || null);
  const [conversations, setConversations] = useState([]); 
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  
  // 🌟 State للتحكم في ظهور مودال تسجيل الدخول
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 800);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 800) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const changeActiveChat = (id) => {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }
    setActiveChatId(id);
    if (id) {
      localStorage.setItem('winwin_active_chat', id);
    } else {
      localStorage.removeItem('winwin_active_chat');
    }
    if (window.innerWidth <= 800) setIsSidebarOpen(false);
  };

  useEffect(() => {
    if (!currentUser) {
      setConversations([]);
      return;
    }
    const q = query(collection(db, "ai_chats"), where("userId", "==", currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      chats.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      setConversations(chats);
    });
    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    if (!activeChatId || !currentUser) { setMessages([]); return; }
    const q = query(collection(db, "ai_chats", activeChatId, "messages"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      msgs.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, [activeChatId, currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleTextareaChange = (e) => {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
  };

  const handleImageSelect = (e) => {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const startNewChat = () => {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }
    changeActiveChat(null);
    setMessages([]);
    setInputText('');
    setImagePreview(null);
    setSelectedImage(null);
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    
    // 🌟 لو مفيش مستخدم، اظهر المودال فوراً
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }

    if (!inputText.trim() && !selectedImage) return;

    let chatId = activeChatId;
    const now = Date.now(); 

    if (!chatId) {
      const newChatRef = await addDoc(collection(db, "ai_chats"), {
        userId: currentUser.uid,
        title: inputText.substring(0, 30) || "Image Analysis",
        createdAt: now,
        updatedAt: now,
        lastMessage: inputText || "Sent an image"
      });
      chatId = newChatRef.id;
      changeActiveChat(chatId);
    }

    const userMsg = { sender: 'user', text: inputText.trim(), imageUrl: imagePreview || null, createdAt: now };

    await addDoc(collection(db, "ai_chats", chatId, "messages"), userMsg);
    await updateDoc(doc(db, "ai_chats", chatId), { updatedAt: now, lastMessage: inputText.substring(0, 50) || "Sent an image" });
    
    const historyForAI = [...messages, userMsg].map(m => ({ sender: m.sender, text: m.text, rawFile: selectedImage }));

    setInputText('');
    setImagePreview(null);
    setSelectedImage(null);
    setIsTyping(true);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    try {
      const aiResponse = await askSmartAssistant(historyForAI);
      const aiNow = Date.now();
      
      await addDoc(collection(db, "ai_chats", chatId, "messages"), { sender: 'model', text: aiResponse, createdAt: aiNow });
      await updateDoc(doc(db, "ai_chats", chatId), { updatedAt: aiNow, lastMessage: aiResponse.substring(0, 50) });
    } catch (error) {
      console.error(error);
      await addDoc(collection(db, "ai_chats", chatId, "messages"), { sender: 'model', text: "I'm having connection issues. Please try again.", createdAt: Date.now(), isError: true });
    } finally {
      setIsTyping(false);
    }
  };

  const deleteConversation = async (e, id) => {
    e.stopPropagation();
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }
    if (window.confirm("Delete this conversation completely?")) {
      await deleteDoc(doc(db, "ai_chats", id));
      if (activeChatId === id) startNewChat();
    }
  };

  const handleSuggestionClick = (text) => {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }
    setInputText(text);
  }

  return (
    <div className="copilot-container-pro">
      
      {/* 🌟 مودال تسجيل الدخول */}
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}

      <div className={`copilot-sidebar-overlay ${isSidebarOpen ? 'active' : ''}`} onClick={() => setIsSidebarOpen(false)}></div>

      <aside className={`copilot-sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header-mobile">
          <span className="history-label" style={{margin:0}}>Chat History</span>
          <button className="close-sidebar-btn" onClick={() => setIsSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <button className="new-chat-btn" onClick={startNewChat}>
          <Plus size={20} /> New Chat
        </button>

        <div className="history-list">
          <div className="history-label desktop-label">Recent History</div>
          {!currentUser ? (
            <div className="history-empty-guest">Login to see your history</div>
          ) : (
            conversations.map(chat => (
              <div 
                key={chat.id} 
                className={`history-item ${activeChatId === chat.id ? 'active' : ''}`}
                onClick={() => changeActiveChat(chat.id)}
              >
                <MessageSquare size={18} />
                <div className="history-info">
                  <span className="h-title">{chat.title}</span>
                  {chat.updatedAt && (
                    <span className="h-date">{new Date(chat.updatedAt).toLocaleDateString()}</span>
                  )}
                </div>
                <button className="h-delete" onClick={(e) => deleteConversation(e, chat.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      <main className="copilot-main">
        <header className="copilot-header-pro">
          <button className="sidebar-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            <Menu size={24} color="#0f172a" />
          </button>
          
          <div className="ch-info">
             <h1>WinWin Copilot <Sparkles size={16} color="#00B4D8" /></h1>
             <p>{activeChatId ? 'Conversation Active' : 'Ready to help you'}</p>
          </div>
        </header>

        <div className="chat-viewport">
          {messages.length === 0 && !isTyping ? (
            <div className="empty-state-pro">
              <div className="bot-orb"><Bot size={40} color="#fff"/></div>
              <h2>How can I assist your business today?</h2>
              <div className="suggestions-pro">
                <button onClick={() => handleSuggestionClick("What is the fair price for iPhone 13 in Egypt?")}>🏷️ Estimate a Price</button>
                <button onClick={() => handleSuggestionClick("How to fix a flickering LED TV screen?")}>🛠️ Repair Advice</button>
                <button onClick={() => handleSuggestionClick("Write a professional ad for a used Camera.")}>✍️ Write an Ad</button>
              </div>
            </div>
          ) : (
            <div className="messages-list-pro">
              {messages.map((msg, i) => (
                <div key={i} className={`msg-row ${msg.sender === 'user' ? 'user' : 'bot'}`}>
                  <div className="msg-bubble">
                    {msg.imageUrl && <img src={msg.imageUrl} alt="upload" className="msg-img" />}
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="msg-row bot">
                  <div className="msg-bubble typing">
                    <Loader2 size={18} className="animate-spin" /> Thinking...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <footer className="input-footer-pro">
          <div className="input-wrapper-pro">
            {imagePreview && (
              <div className="img-preview-pills">
                <img src={imagePreview} alt="preview" />
                <button type="button" onClick={() => {setImagePreview(null); setSelectedImage(null)}}><X size={12}/></button>
              </div>
            )}
            <form onSubmit={handleSendMessage} className="form-pro">
              <button type="button" className="attach-btn" onClick={() => fileInputRef.current?.click()}>
                <ImagePlus size={22} />
              </button>
              <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageSelect} />
              <textarea 
                ref={textareaRef}
                value={inputText}
                onChange={handleTextareaChange}
                placeholder="Message WinWin Copilot..."
                onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }}}
              />
              <button type="submit" className="send-btn-pro" disabled={(!inputText.trim() && !selectedImage) && currentUser}>
                <Send size={20} />
              </button>
            </form>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default WinWinCopilot;