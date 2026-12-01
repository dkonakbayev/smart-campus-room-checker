export interface Booking {
  id: string;
  roomName: string;
  start: number; // minutes from 00:00
  end: number;   // minutes from 00:00
  bookedBy: string;
}

export interface Room {
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
}
