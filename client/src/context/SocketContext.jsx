import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const socketRef = useRef(null);
    const [socketClient, setSocketClient] = useState(null);

    useEffect(() => {
        // Establish the socket connection when the component mounts
        socketRef.current = io("ws://localhost:8000");
        
        socketRef.current.on('connect_error', (err) => {
            console.log("Connection Refused: ", err.message);
        });

        // Set the socket client to state for access via context
        setSocketClient(socketRef.current);

        // Cleanup on unmount
        return () => {
            socketRef.current.disconnect();
        };
    }, []);

    return (
        <SocketContext.Provider value={{ socketClient }}>
            {children}
        </SocketContext.Provider>
    );
};
