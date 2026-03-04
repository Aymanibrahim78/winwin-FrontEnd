import './Chat.css';
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Send, ArrowLeft, Search, MoreVertical, 
  CheckCheck, Check, MessageSquare, Loader2, User 
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { db } from '../../../firebase';
import { 
  collection, query, where, onSnapshot, orderBy, 
  addDoc, serverTimestamp, doc, updateDoc, 
  increment, writeBatch 
} from 'firebase/firestore';

const Chat = () => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  
  const [showMenu, setShowMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const messagesContainerRef = useRef(null);
  
  // 🌟 الـ Ref ده بيخلي المزامنة تشتغل مرة واحدة بس لما تفتح الصفحة عشان منعملش Load عالفاضي 🌟
  const profileSyncedRef = useRef(false); 

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  const formatSmartTime = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    
    const isToday = date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.getDate() === yesterday.getDate() && date.getMonth() === yesterday.getMonth() && date.getFullYear() === yesterday.getFullYear();

    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (isYesterday) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString([], { day: 'numeric', month: 'short' });
    }
  };

  // 1. جلب قائمة المحادثات (مع المزامنة الذكية للبروفايل)
  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, "chats"), where("users", "array-contains", currentUser.uid));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedChats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetchedChats.sort((a, b) => (b.lastMessageTime?.toMillis() || 0) - (a.lastMessageTime?.toMillis() || 0));
      setChats(fetchedChats);
      setLoadingChats(false);

      // 🌟 سحر المزامنة التلقائية (Auto-Sync Profile) 🌟
      // بنشيك لو فيه تغيير في صورتك أو اسمك بنحدثهم في كل المحادثات
      if (!profileSyncedRef.current && fetchedChats.length > 0) {
        profileSyncedRef.current = true;
        const batch = writeBatch(db);
        let needsUpdate = false;
        
        const currentName = currentUser.displayName || currentUser.email?.split('@')[0] || "Me";
        const currentAvatar = currentUser.photoURL || "https://via.placeholder.com/150";

        fetchedChats.forEach(chat => {
          const myStoredDetails = chat.userDetails?.[currentUser.uid];
          // لو الاسم أو الصورة اللي متسجلين في الشات القديم مش هما الحاليين
          if (myStoredDetails && (myStoredDetails.name !== currentName || myStoredDetails.avatar !== currentAvatar)) {
            batch.update(doc(db, "chats", chat.id), {
              [`userDetails.${currentUser.uid}.name`]: currentName,
              [`userDetails.${currentUser.uid}.avatar`]: currentAvatar
            });
            needsUpdate = true;
          }
        });

        if (needsUpdate) {
          batch.commit()
            .then(() => console.log("✅ Profile updated across all chats!"))
            .catch(err => console.error("Error syncing profile to chats:", err));
        }
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  // 2. الفتح التلقائي (وإنشاء شات جديد لو أول مرة)
  useEffect(() => {
    const checkAndOpenChat = async () => {
      const targetUser = location.state?.targetUser;
      
      if (targetUser && currentUser && !loadingChats) {
        const existingChat = chats.find(c => c.users.includes(targetUser.uid));
        
        if (existingChat) {
          setActiveChat(existingChat);
          window.history.replaceState({}, document.title); 
        } else {
          try {
            const newChatData = {
              users: [currentUser.uid, targetUser.uid],
              userDetails: {
                [currentUser.uid]: { 
                  name: currentUser.displayName || currentUser.email?.split('@')[0] || "Me", 
                  avatar: currentUser.photoURL || "https://via.placeholder.com/150" 
                },
                [targetUser.uid]: { 
                  name: targetUser.name, 
                  avatar: targetUser.avatar, 
                  strapiId: targetUser.strapiId 
                }
              },
              lastMessage: "",
              lastMessageTime: serverTimestamp(),
              lastMessageSender: "",
              [`unreadCount_${currentUser.uid}`]: 0,
              [`unreadCount_${targetUser.uid}`]: 0,
            };
            
            const docRef = await addDoc(collection(db, "chats"), newChatData);
            setActiveChat({ id: docRef.id, ...newChatData });
            window.history.replaceState({}, document.title); 
          } catch (error) {
            console.error("Error creating new chat:", error);
          }
        }
      }
    };

    checkAndOpenChat();
  }, [location.state, currentUser, loadingChats, chats]);

  // 3. جلب رسائل الشات النشط
  useEffect(() => {
    if (!activeChat?.id || !currentUser) return;

    if (activeChat[`unreadCount_${currentUser.uid}`] > 0) {
      updateDoc(doc(db, "chats", activeChat.id), {
        [`unreadCount_${currentUser.uid}`]: 0
      });
    }

    const q = query(collection(db, `chats/${activeChat.id}/messages`), orderBy("timestamp", "asc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedMessages = [];
      const batch = writeBatch(db);
      let needsBatchCommit = false;

      snapshot.forEach(document => {
        const data = document.data();
        fetchedMessages.push({ id: document.id, ...data });

        if (data.senderId !== currentUser.uid && !data.isRead) {
          batch.update(document.ref, { isRead: true });
          needsBatchCommit = true;
        }
      });

      setMessages(fetchedMessages);
      setTimeout(scrollToBottom, 100);

      if (needsBatchCommit) {
        batch.commit(); 
      }
    });

    return () => unsubscribe();
  }, [activeChat?.id, currentUser]);

  // 4. إرسال الرسالة
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeChat || !currentUser) return;
    
    const textToSend = messageText;
    const otherUserUid = getOtherUserUid(activeChat);
    setMessageText(''); 
    
    try {
      await addDoc(collection(db, `chats/${activeChat.id}/messages`), {
        text: textToSend, 
        senderId: currentUser.uid, 
        timestamp: serverTimestamp(),
        isRead: false 
      });

      await updateDoc(doc(db, "chats", activeChat.id), {
        lastMessage: textToSend, 
        lastMessageTime: serverTimestamp(),
        lastMessageSender: currentUser.uid,
        [`unreadCount_${otherUserUid}`]: increment(1) 
      });
    } catch (error) { 
      console.error(error); 
    }
  };

  const getOtherUserUid = (chat) => chat?.users.find(id => id !== currentUser?.uid);
  const getOtherUser = (chat) => {
    if (!chat || !chat.userDetails || !currentUser) return { name: "User", avatar: "https://via.placeholder.com/150" };
    return chat.userDetails[getOtherUserUid(chat)] || { name: "User", avatar: "https://via.placeholder.com/150" };
  };

  const filteredChats = chats.filter(chat => {
    const otherUser = getOtherUser(chat);
    return otherUser.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (!currentUser) return <div className="chat-layout"><p>Please login to view chats.</p></div>;

  const otherUserDetails = activeChat ? getOtherUser(activeChat) : null;

  return (
    <div className="chat-layout" onClick={() => setShowMenu(false)}> 
      
      {/* 📱 Sidebar */}
      <div className={`chat-sidebar ${activeChat ? 'mobile-hidden' : ''}`}>
        <div className="sidebar-header">
          <h2>Messages</h2>
          <div className="search-box">
            <Search size={18} color="#64748b" />
            <input 
              type="text" 
              placeholder="Search chats..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} 
            />
          </div>
        </div>

        <div className="chats-list">
          {loadingChats ? (
            <div style={{display: 'flex', justifyContent: 'center', padding: '20px'}}><Loader2 className="animate-spin" color="#00B4D8"/></div>
          ) : filteredChats.length === 0 ? (
            <p style={{textAlign: 'center', color: '#64748b', marginTop: '20px'}}>
               {searchQuery ? "No chats found." : "No messages yet."}
            </p>
          ) : (
            filteredChats.map(chat => {
              const otherUser = getOtherUser(chat);
              const unreadCount = chat[`unreadCount_${currentUser.uid}`] || 0;
              const isMeLast = chat.lastMessageSender === currentUser.uid;

              return (
                <div key={chat.id} className={`chat-item ${activeChat?.id === chat.id ? 'active' : ''}`} onClick={() => {setActiveChat(chat); setShowMenu(false);}}>
                  <div className="chat-avatar-wrap"><img src={otherUser.avatar} alt={otherUser.name} /></div>
                  <div className="chat-item-info">
                    <div className="chat-item-top">
                      <h4 style={{ fontWeight: unreadCount > 0 ? '800' : '700' }}>{otherUser.name}</h4>
                      <span className="chat-time" style={{ color: unreadCount > 0 ? '#00B4D8' : '#64748b', fontWeight: unreadCount > 0 ? '700' : 'normal' }}>
                        {formatSmartTime(chat.lastMessageTime)}
                      </span>
                    </div>
                    <div className="chat-item-bottom">
                      <p className="last-msg" style={{ color: unreadCount > 0 ? '#0f172a' : '#64748b', fontWeight: unreadCount > 0 ? '600' : 'normal' }}>
                        {isMeLast ? 'You: ' : ''}{chat.lastMessage || "New Chat"}
                      </p>
                      {unreadCount > 0 && <span className="unread-badge" style={{background: '#ef4444'}}>{unreadCount}</span>}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* 💬 Main Chat Window */}
      <div className={`chat-main ${!activeChat ? 'mobile-hidden' : ''}`}>
        {activeChat ? (
          <>
            <div className="chat-header">
              <button className="back-to-list-btn" onClick={() => { setActiveChat(null); window.history.replaceState({}, document.title); }}>
                <ArrowLeft size={24} color="#0f172a" />
              </button>
              <img src={otherUserDetails.avatar} alt="Avatar" className="chat-header-avatar" />
              <div className="chat-header-info">
                <h3>{otherUserDetails.name}</h3>
              </div>
              
              <div className="chat-menu-container" onClick={(e) => e.stopPropagation()}>
                <button className="chat-more-btn" onClick={() => setShowMenu(!showMenu)}>
                  <MoreVertical size={20} color="#64748b" />
                </button>
                {showMenu && (
                  <div className="chat-dropdown-menu">
                    <button onClick={() => {
                        if (otherUserDetails.strapiId) {
                            navigate(`/seller/${otherUserDetails.strapiId}`);
                        } else {
                            alert("This user hasn't completed their public profile yet.");
                        }
                    }}>
                      <User size={16} /> View Profile
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="chat-messages-area" ref={messagesContainerRef}>
              {messages.length === 0 ? (
                <div style={{textAlign: 'center', color: '#94a3b8', marginTop: '40px'}}>
                  <MessageSquare size={40} opacity={0.5} style={{marginBottom: '10px'}}/>
                  <p>Send a message to start the conversation.</p>
                </div>
              ) : (
                messages.map(msg => {
                  const isMe = msg.senderId === currentUser.uid;
                  return (
                    <div key={msg.id} className={`message-wrapper ${isMe ? 'sent' : 'received'}`}>
                      <div className="message-bubble">
                        <p>{msg.text}</p>
                        <span className="message-time">
                          {formatSmartTime(msg.timestamp)} 
                          {isMe && (
                            msg.isRead 
                              ? <CheckCheck size={14} color="#00B4D8" style={{marginLeft: '4px'}} /> 
                              : <Check size={14} color="#94a3b8" style={{marginLeft: '4px'}} />
                          )}
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <form className="chat-input-area" onSubmit={handleSendMessage}>
              <input 
                type="text" 
                placeholder="Type your message here..." 
                value={messageText} 
                onChange={(e) => setMessageText(e.target.value)} 
                autoFocus
              />
              <button type="submit" className="send-btn" disabled={!messageText.trim()}><Send size={20} /></button>
            </form>
          </>
        ) : (
          <div className="no-chat-selected">
            <div className="no-chat-icon"><MessageSquare size={60} color="#cbd5e1" /></div>
            <h3>Your Messages</h3>
            <p>Select a chat from the list to start messaging.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;