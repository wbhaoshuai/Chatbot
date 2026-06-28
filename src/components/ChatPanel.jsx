import React, { useState, useRef, useEffect, useCallback } from 'react';
import { sendChatMessage } from '../services/difyApi';

/**
 * 聊天消息气泡组件
 */
function MessageBubble({ message, isUser, onCopy }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
    onCopy?.();
  };

  return (
    <div className={`message-row ${isUser ? 'user' : 'ai'}`}>
      <div className="avatar">
        {isUser ? '👤' : '🤖'}
      </div>
      <div className={`bubble ${isUser ? 'user-bubble' : 'ai-bubble'}`}>
        <div className="bubble-content">{message.content}</div>
        <div className="bubble-footer">
          <span className="bubble-time">{message.time}</span>
          {!isUser && (
            <button
              className="copy-btn"
              onClick={handleCopy}
              title="复制内容"
            >
              {copied ? '✓ 已复制' : '📋'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 打字指示器（AI 正在生成时显示）
 */
function TypingIndicator() {
  return (
    <div className="message-row ai">
      <div className="avatar">🤖</div>
      <div className="bubble ai-bubble typing-bubble">
        <div className="typing-dots">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  );
}

/**
 * 聊天面板主组件
 */
export default function ChatPanel({
  conversationId,
  onConversationUpdate,
  initialMessages = [],
  onMessagesLoaded,
}) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  // 加载历史消息
  useEffect(() => {
    if (initialMessages.length > 0) {
      setMessages(initialMessages);
      onMessagesLoaded?.();
    }
  }, [initialMessages, onMessagesLoaded]);

  // 自动滚动到底部
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent, scrollToBottom]);

  // 停止生成
  const handleStopGeneration = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    // 把当前流式内容保存为消息
    if (streamingContent) {
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        content: streamingContent,
        isUser: false,
        time: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    }
    setStreamingContent('');
    setIsStreaming(false);
  };

  // 发送消息
  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text || isStreaming) return;

    setError(null);
    const userMessage = {
      id: Date.now().toString(),
      content: text,
      isUser: true,
      time: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsStreaming(true);
    setStreamingContent('');

    // 创建 AbortController
    const controller = new AbortController();
    abortRef.current = controller;

    await sendChatMessage({
      query: text,
      conversationId,
      user: 'web-user-001',
      signal: controller.signal,
      onMessage: (chunk, fullAnswer, newConvId) => {
        setStreamingContent(fullAnswer);
        if (newConvId && newConvId !== conversationId) {
          onConversationUpdate?.(newConvId);
        }
      },
      onComplete: (fullAnswer, newConvId) => {
        const aiMessage = {
          id: (Date.now() + 1).toString(),
          content: fullAnswer || streamingContent,
          isUser: false,
          time: new Date().toLocaleTimeString(),
        };
        setMessages((prev) => [...prev, aiMessage]);
        setStreamingContent('');
        setIsStreaming(false);
        abortRef.current = null;
        if (newConvId && newConvId !== conversationId) {
          onConversationUpdate?.(newConvId);
        }
      },
      onError: (err) => {
        if (err.name === 'AbortError') {
          // 用户手动停止，不显示错误
        } else {
          setError(err.message);
        }
        setIsStreaming(false);
        setStreamingContent('');
        abortRef.current = null;
      },
    });
  };

  // 回车发送
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 新建会话
  const handleNewChat = () => {
    handleStopGeneration();
    setMessages([]);
    setStreamingContent('');
    setIsStreaming(false);
    setError(null);
    onConversationUpdate?.('');
    inputRef.current?.focus();
  };

  // 清空聊天记录（保留会话）
  const handleClearChat = () => {
    handleStopGeneration();
    setMessages([]);
    setStreamingContent('');
    setError(null);
  };

  return (
    <div className="chat-panel">
      {/* 头部 */}
      <div className="chat-header">
        <h2>🤖 Dify ChatBot</h2>
        <div className="header-actions">
          {conversationId && (
            <span className="conv-badge" title={conversationId}>
              会话: {conversationId.substring(0, 8)}...
            </span>
          )}
          <button className="new-chat-btn" onClick={handleClearChat} title="清空聊天">
            🗑️
          </button>
          <button className="new-chat-btn" onClick={handleNewChat}>
            + 新对话
          </button>
        </div>
      </div>

      {/* 消息列表 */}
      <div className="messages-container">
        {messages.length === 0 && !isStreaming && (
          <div className="welcome-message">
            <div className="welcome-icon">🤖</div>
            <h3>欢迎使用 Dify ChatBot</h3>
            <p>我是你的 AI 助手，有什么可以帮你的吗？</p>
            <div className="suggestions">
              <button onClick={() => { setInputValue('你好，请介绍一下你自己'); inputRef.current?.focus(); }}>
                介绍一下你自己
              </button>
              <button onClick={() => { setInputValue('帮我写一段代码'); inputRef.current?.focus(); }}>
                帮我写代码
              </button>
              <button onClick={() => { setInputValue('今天天气怎么样'); inputRef.current?.focus(); }}>
                聊聊天气
              </button>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isUser={msg.isUser} />
        ))}

        {isStreaming && streamingContent && (
          <div className="message-row ai">
            <div className="avatar">🤖</div>
            <div className="bubble ai-bubble">
              <div className="bubble-content">{streamingContent}</div>
            </div>
          </div>
        )}

        {isStreaming && !streamingContent && <TypingIndicator />}

        <div ref={messagesEndRef} />
      </div>

      {/* 停止生成按钮 */}
      {isStreaming && (
        <div className="stop-bar">
          <button className="stop-btn" onClick={handleStopGeneration}>
            ⏹ 停止生成
          </button>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="chat-error">
          ⚠️ {error}
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* 输入区域 */}
      <div className="input-area">
        <textarea
          ref={inputRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isStreaming ? 'AI 正在回复...' : '输入消息... (Enter 发送, Shift+Enter 换行)'}
          disabled={isStreaming}
          rows={1}
        />
        {isStreaming ? (
          <button className="send-btn stop-send" onClick={handleStopGeneration} title="停止">
            ⏹
          </button>
        ) : (
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={!inputValue.trim()}
            title="发送"
          >
            ➤
          </button>
        )}
      </div>
    </div>
  );
}
