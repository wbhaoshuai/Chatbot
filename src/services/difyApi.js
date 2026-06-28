/**
 * Dify API 服务层
 * 负责与 Dify Chat API 通信
 */

const API_BASE_URL = 'https://api.dify.ai/v1';
// ⚠️ 请替换为你自己的 Dify API Key
const API_KEY = 'YOUR_DIFY_API_KEY';

/**
 * 发送聊天消息（流式响应）
 * @param {string} query - 用户消息
 * @param {string} conversationId - 会话ID（可选，新对话不传）
 * @param {object} inputs - 输入变量
 * @param {string} user - 用户标识
 * @param {function} onMessage - 收到消息片段的回调
 * @param {function} onComplete - 流式完成的回调
 * @param {function} onError - 错误回调
 */
export async function sendChatMessage({
  query,
  conversationId = '',
  inputs = {},
  user = 'web-user',
  signal,
  onMessage,
  onComplete,
  onError,
}) {
  try {
    const response = await fetch(`${API_BASE_URL}/chat-messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs,
        query,
        response_mode: 'streaming',
        conversation_id: conversationId || undefined,
        user,
      }),
      signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP Error: ${response.status}`);
    }

    // 处理 SSE 流式响应
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let newConversationId = conversationId;
    let fullAnswer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;

          try {
            const data = JSON.parse(jsonStr);

            // 获取 conversation_id
            if (data.conversation_id) {
              newConversationId = data.conversation_id;
            }

            // 事件类型处理
            switch (data.event) {
              case 'agent_message':
              case 'message':
                // AI 回复的文本片段
                if (data.answer) {
                  fullAnswer += data.answer;
                  onMessage?.(data.answer, fullAnswer, newConversationId);
                }
                break;

              case 'message_end':
                // 消息结束
                onComplete?.(fullAnswer, newConversationId, data.metadata);
                return;

              case 'error':
                onError?.(new Error(data.message || 'Unknown error'));
                return;

              case 'agent_thought':
                // 思考过程，可选处理
                break;

              default:
                break;
            }
          } catch (parseError) {
            // 忽略解析错误，继续处理
            console.warn('SSE parse warning:', parseError, line);
          }
        }
      }
    }

    // 如果流结束但没有收到 message_end 事件
    onComplete?.(fullAnswer, newConversationId);
  } catch (error) {
    console.error('Dify API error:', error);
    onError?.(error);
  }
}

/**
 * 获取会话历史消息
 * @param {string} conversationId - 会话ID
 * @param {string} user - 用户标识
 * @returns {Promise<object>} 会话消息列表
 */
export async function getConversationMessages(conversationId, user = 'web-user') {
  try {
    const response = await fetch(
      `${API_BASE_URL}/messages?conversation_id=${conversationId}&user=${user}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to get conversation messages:', error);
    throw error;
  }
}

/**
 * 获取会话列表
 * @param {string} user - 用户标识
 * @returns {Promise<object>} 会话列表
 */
export async function getConversations(user = 'web-user', limit = 20) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/conversations?user=${user}&limit=${limit}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to get conversations:', error);
    throw error;
  }
}

/**
 * 发送聊天消息（阻塞模式，用于简单测试）
 * @param {string} query - 用户消息
 * @param {string} conversationId - 会话ID
 * @param {string} user - 用户标识
 * @returns {Promise<object>} 完整响应
 */
export async function sendChatMessageBlocking({
  query,
  conversationId = '',
  inputs = {},
  user = 'web-user',
}) {
  try {
    const response = await fetch(`${API_BASE_URL}/chat-messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs,
        query,
        response_mode: 'blocking',
        conversation_id: conversationId || undefined,
        user,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Dify API error:', error);
    throw error;
  }
}
