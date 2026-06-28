import React, { useState, useEffect, useCallback } from 'react';
import ChatPanel from './components/ChatPanel';
import ConversationList from './components/ConversationList';
import './App.css';

function App() {
  const [conversationId, setConversationId] = useState(() => {
    return localStorage.getItem('dify_conversation_id') || '';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadedMessages, setLoadedMessages] = useState([]);

  // 持久化 conversation_id
  useEffect(() => {
    if (conversationId) {
      localStorage.setItem('dify_conversation_id', conversationId);
    } else {
      localStorage.removeItem('dify_conversation_id');
    }
  }, [conversationId]);

  const handleConversationUpdate = useCallback((newConvId) => {
    if (newConvId) {
      setConversationId(newConvId);
    }
  }, []);

  // 选择历史会话
  const handleSelectConversation = useCallback((convId, messages) => {
    setConversationId(convId);
    setLoadedMessages(messages);
    setSidebarOpen(false);
  }, []);

  // 新建对话
  const handleNewChat = useCallback(() => {
    setConversationId('');
    setLoadedMessages([]);
    setSidebarOpen(false);
  }, []);

  return (
    <div className="app-container">
      {/* 侧边栏切换按钮 */}
      <button
        className="sidebar-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        title="对话历史"
      >
        ☰
      </button>

      {/* 会话列表侧边栏 */}
      <ConversationList
        currentConversationId={conversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(false)}
      />

      {/* 聊天面板 */}
      <ChatPanel
        conversationId={conversationId}
        onConversationUpdate={handleConversationUpdate}
        initialMessages={loadedMessages}
        onMessagesLoaded={() => setLoadedMessages([])}
      />
    </div>
  );
}

export default App;
