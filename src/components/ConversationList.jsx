import React, { useState, useEffect, useCallback } from 'react';
import { getConversations, getConversationMessages } from '../services/difyApi';

/**
 * 会话列表侧边栏
 */
export default function ConversationList({
  currentConversationId,
  onSelectConversation,
  onNewChat,
  isOpen,
  onToggle,
}) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 加载会话列表
  const loadConversations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getConversations('web-user-001', 20);
      const convList = result.data || [];
      setConversations(convList);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadConversations();
    }
  }, [isOpen, loadConversations]);

  // 选择会话并加载历史消息
  const handleSelect = async (conv) => {
    try {
      const result = await getConversationMessages(conv.id, 'web-user-001');
      const messages = (result.data || []).map((msg) => ({
        id: msg.id,
        content: msg.answer || msg.query,
        isUser: msg.query ? true : false,
        time: new Date(msg.created_at * 1000).toLocaleTimeString(),
      }));
      onSelectConversation(conv.id, messages);
    } catch (err) {
      console.error('Failed to load messages:', err);
      onSelectConversation(conv.id, []);
    }
  };

  return (
    <>
      {/* 移动端遮罩 */}
      {isOpen && (
        <div className="sidebar-overlay" onClick={onToggle} />
      )}

      {/* 侧边栏 */}
      <div className={`conversation-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h3>对话历史</h3>
          <button className="sidebar-close" onClick={onToggle}>✕</button>
        </div>

        <button className="sidebar-new-chat" onClick={onNewChat}>
          + 新对话
        </button>

        <div className="sidebar-list">
          {loading && <div className="sidebar-loading">加载中...</div>}

          {error && (
            <div className="sidebar-error">
              加载失败: {error}
              <button onClick={loadConversations}>重试</button>
            </div>
          )}

          {!loading && !error && conversations.length === 0 && (
            <div className="sidebar-empty">
              暂无对话历史
            </div>
          )}

          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`sidebar-item ${conv.id === currentConversationId ? 'active' : ''}`}
              onClick={() => handleSelect(conv)}
            >
              <div className="sidebar-item-icon">💬</div>
              <div className="sidebar-item-content">
                <div className="sidebar-item-name">
                  {conv.name || '新对话'}
                </div>
                <div className="sidebar-item-preview">
                  {conv.last_message || '暂无消息'}
                </div>
              </div>
              <div className="sidebar-item-time">
                {conv.updated_at
                  ? new Date(conv.updated_at * 1000).toLocaleDateString()
                  : ''}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
