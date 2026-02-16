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

    socket.onmessage = (e) => {
      const data = JSON.parse(e.data);
      setLastNotification(data.message);
      // Clear notification after 5 seconds
      setTimeout(() => setLastNotification(null), 5000);
    };

    return () => socket.close();
  }, []);

  return (
    <AuthProvider>
      <NotificationContext.Provider value={lastNotification}>
        <Component {...pageProps} />
      </NotificationContext.Provider>
    </AuthProvider>
  );
}

export default MyApp;