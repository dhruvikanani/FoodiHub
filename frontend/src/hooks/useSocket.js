import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function useSocket(onOrderUpdate) {
  const socketRef = useRef(null);
  const { user } = useSelector((state) => state.auth);

  const onOrderUpdateRef = useRef(onOrderUpdate);

  useEffect(() => {
    onOrderUpdateRef.current = onOrderUpdate;
  }, [onOrderUpdate]);

  useEffect(() => {
    if (!user) return;

    socketRef.current = io(SOCKET_URL, { transports: ['websocket'] });

    socketRef.current.emit('join', {
      userId: user._id,
      role: user.role,
      restaurantId: user.restaurant,
    });

    socketRef.current.on('orderStatusUpdate', (order) => {
      toast.success(`Order #${order.orderNumber}: ${order.status}`);
      onOrderUpdateRef.current?.(order);
    });

    socketRef.current.on('newOrder', (order) => {
      toast.success(`New order received! #${order.orderNumber}`);
      onOrderUpdateRef.current?.(order);
    });

    socketRef.current.on('trackingUpdate', (data) => {
      onOrderUpdateRef.current?.(data, 'tracking');
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  return socketRef;
}
