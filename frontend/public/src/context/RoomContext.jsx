import React, { createContext, useState } from 'react';
import roomImg from '../assets/room.png';
import vipRoomImg from '../assets/viproom.png';

export const RoomContext = createContext();

export const RoomProvider = ({ children }) => {
    const [rooms, setRooms] = useState([
        {
            _id: "1",
            name: "Deluxe Room",
            image: roomImg,
            price: 1500
        },
        {
            _id: "2",
            name: "VIP Room",
            image: vipRoomImg,
            price: 3000
        }
    ]);

    return (
        <RoomContext.Provider value={{ rooms }}>
            {children}
        </RoomContext.Provider>
    );
};