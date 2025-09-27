import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import config from '../config';

// Custom hook for Socket.IO connection
export const useSocket = (options = {}) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  const {
    autoConnect = true,
    namespace = '',
    ...socketOptions
  } = options;

  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect]);

  const connect = () => {
    if (socketRef.current?.connected) {
      return socketRef.current;
    }

    try {
      const socketUrl = `${config.socketUrl}${namespace}`;
      const newSocket = io(socketUrl, {
        transports: ['websocket', 'polling'],
        ...socketOptions,
      });

      newSocket.on('connect', () => {
        setConnected(true);
        setError(null);
      });

      newSocket.on('disconnect', () => {
        setConnected(false);
      });

      newSocket.on('connect_error', (err) => {
        setError(err.message);
        setConnected(false);
      });

      socketRef.current = newSocket;
      setSocket(newSocket);

      return newSocket;
    } catch (err) {
      setError(err.message);
      return null;
    }
  };

  const disconnect = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setSocket(null);
      setConnected(false);
    }
  };

  const emit = (event, data) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
    }
  };

  const on = (event, callback) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
    }
  };

  const off = (event, callback) => {
    if (socketRef.current) {
      socketRef.current.off(event, callback);
    }
  };

  return {
    socket,
    connected,
    error,
    connect,
    disconnect,
    emit,
    on,
    off,
  };
};
