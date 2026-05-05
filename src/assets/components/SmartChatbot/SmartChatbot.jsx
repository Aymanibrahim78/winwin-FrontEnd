import './SmartChatbot.css';
import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Image as ImageIcon, X, Loader2, User, Sparkles } from 'lucide-react';
import { askSmartAssistant } from '../../../aiService';

const SmartChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  // 🌟 1. قراءة المحادثة من الـ localStorage أول ما الصفحة تفتح 🌟
  const [messages, setMessages] = useState(() => {
    const savedChat = localStorage.getItem('winwin_smart_chat');
    if (savedChat) {
      return JSON.parse(savedChat);
    }
    return [
      { sender: 'bot', text: 'أهلاً بيك! صورت حاجة بايظة؟ ارفعها وهقولك تتصلح إزاي فوراً من غير رغي كتير 🛠️' }
    ];
  });

  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // 🌟 2. حفظ المحادثة في الـ localStorage مع كل رسالة جديدة 🌟
  useEffect(() => {
    // بنحفظ النصوص بس عشان الصور مساحتها كبيرة وممكن تضرب مساحة المتصفح
    const messagesToSave = messages.map(msg => ({
      sender: msg.sender,
      text: msg.text,
      hasImage: !!msg.image || msg.hasImage 
    }));
    localStorage.setItem('winwin_smart_chat', JSON.stringify(messagesToSave));
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setPreviewUrl('');
    fileInputRef.current.value = null; 
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedImage) return;

    const newUserMsg = { 
      sender: 'user', 
      text: inputText, 
      image: previewUrl, 
      rawFile: selectedImage 
    };
    
    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    
    const textToSend = inputText;
    setInputText('');
    removeImage();
    setIsLoading(true);

    try {
      // بنبعت الشات للموديل بس بنشيل منه الرسايل اللي مفيهاش text ولا file عشان ميعملش إيرور
      const chatForApi = updatedMessages.filter(m => m.text || m.rawFile);
      
      const aiResponseText = await askSmartAssistant(chatForApi);
      setMessages(prev => [...prev, { sender: 'bot', text: aiResponseText }]);
    } catch (error) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'عذراً، حدث خطأ في الاتصال. يرجى المحاولة لاحقاً.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  // زرار مسح الشات لو العميل عايز يبدأ من جديد
  const handleClearChat = () => {
    const initMsg = [{ sender: 'bot', text: 'تم مسح المحادثة. إزاي أقدر أساعدك دلوقتي؟' }];
    setMessages(initMsg);
    localStorage.removeItem('winwin_smart_chat');
  };

  return (
    <>
      <button className={`chatbot-trigger-btn ${isOpen ? 'hidden' : ''}`} onClick={() => setIsOpen(true)}>
        <Sparkles size={24} />
      </button>

      {/* 🌟 دمجنا Overlay شفافة عشان تقفل الشات لما تدوس بره في الموبايل 🌟 */}
      {isOpen && <div className="chatbot-backdrop" onClick={() => setIsOpen(false)}></div>}

      <div className={`chatbot-window ${isOpen ? 'open' : ''}`}>
        <div className="chatbot-header">
          <div className="chatbot-header-info">
            <div className="bot-avatar"><Bot size={20} color="#00B4D8"/></div>
            <div>
              <h3>AI Support</h3>
              <p>Fast & Direct Solutions</p>
            </div>
          </div>
          <div style={{display: 'flex', gap: '10px'}}>
            <button className="clear-chat-btn" onClick={handleClearChat} title="Clear Chat">Clear</button>
            <button className="close-bot-btn" onClick={() => setIsOpen(false)}><X size={24} /></button>
          </div>
        </div>

        <div className="chatbot-messages">
          {messages.map((msg, index) => (
            <div key={index} className={`message-row ${msg.sender === 'user' ? 'user-row' : 'bot-row'}`}>
              <div className="msg-avatar">
                {msg.sender === 'user' ? <User size={16} /> : <Bot size={16} color="#00B4D8"/>}
              </div>
              <div className={`msg-bubble ${msg.sender}`}>
                {(msg.image || msg.hasImage) && (
                  <div className="msg-attached-image-placeholder">
                    {msg.image ? <img src={msg.image} alt="Upload" className="msg-attached-image" /> : <span style={{fontSize: '0.8rem', color: '#fff'}}>[تم إرفاق صورة]</span>}
                  </div>
                )}
                {msg.text && <p className="msg-text">{msg.text}</p>}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message-row bot-row">
              <div className="msg-avatar"><Bot size={16} color="#00B4D8"/></div>
              <div className="msg-bubble bot"><Loader2 size={18} className="animate-spin" color="#00B4D8"/> <span>جارِ تحليل المشكلة...</span></div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chatbot-input-area">
          {previewUrl && (
            <div className="image-preview-container">
              <img src={previewUrl} alt="Preview" />
              <button type="button" onClick={removeImage}><X size={14}/></button>
            </div>
          )}
          
          <form className="chatbot-form" onSubmit={handleSendMessage}>
            <button type="button" className="attach-img-btn" onClick={() => fileInputRef.current.click()}>
              <ImageIcon size={22} color="#64748b" />
            </button>
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              onChange={handleImageSelect} 
              style={{display: 'none'}} 
            />
            
            <input 
              type="text" 
              placeholder="اكتب مشكلتك هنا..." 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
            />
            
            <button type="submit" className="send-bot-btn" disabled={isLoading || (!inputText.trim() && !selectedImage)}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default SmartChatbot;