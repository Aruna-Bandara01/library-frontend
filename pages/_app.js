import '../styles/globals.css';
import { AuthProvider } from '../context/auth';
import { useEffect, useState, createContext, useContext } from 'react';

// Create a notification context
export const NotificationContext = createContext();

function MyApp({ Component, pageProps }) {
  const [lastNotification, setLastNotification] = useState(null);

  useEffect(() => {
    // Connect to Django Channels
    const socket = new WebSocket('ws://127.0.0.1:8000/ws/notifications/');

    socket.onopen = () => {
      console.log('WebSocket Connected');
    };

    socket.onmessage = (e) => {
      console.log('WebSocket Message Received:', e.data);
      const data = JSON.parse(e.data);
      setLastNotification(data.message);
      setTimeout(() => setLastNotification(null), 5000);
    };

    socket.onerror = (e) => {
      console.error('WebSocket Error:', e);
    };

    socket.onclose = (e) => {
      console.log('WebSocket Closed:', e.code, e.reason);
    };

    return () => socket.close();
  }, []);

  return (
    <AuthProvider>
      <NotificationContext.Provider value={lastNotification}>
        <Component {...pageProps} />
        {lastNotification && (
          <div style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            backgroundColor: '#333',
            color: 'white',
            padding: '15px 25px',
            borderRadius: '5px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
            zIndex: 1000,
            animation: 'slideIn 0.3s ease-out'
          }}>
            {lastNotification}
          </div>
        )}
      </NotificationContext.Provider>
    </AuthProvider>
  );
}

export default MyApp;