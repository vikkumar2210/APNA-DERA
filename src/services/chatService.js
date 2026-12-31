import { io } from 'socket.io-client';
import { apiRequest, getAccessToken } from './apiClient';

const SOCKET_URL = import.meta.env?.VITE_SOCKET_URL || window.location.origin;

let socketInstance = null;

export function connectSocket() {
  const token = getAccessToken();
  if (!token) return null;

  if (socketInstance && socketInstance.connected) {
    return socketInstance;
  }

  if (socketInstance) {
    socketInstance.disconnect();
  }

  socketInstance = io(SOCKET_URL, {
    auth: { token },
    withCredentials: true,
    transports: ['websocket', 'polling'],
  });
  return socketInstance;
}

export function getSocket() {
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}

export const chatApi = {
  listConversations: () => apiRequest('/api/chat/conversations'),
  openConversation: (roomId) =>
    apiRequest('/api/chat/conversations', {
      method: 'POST',
      body: JSON.stringify({ roomId }),
    }),
  getMessages: (conversationId) =>
    apiRequest(`/api/chat/conversations/${conversationId}/messages`),
  sendMessage: (conversationId, body) =>
    apiRequest(`/api/chat/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    }),
  markRead: (conversationId) =>
    apiRequest(`/api/chat/conversations/${conversationId}/read`, {
      method: 'POST',
    }),
};
