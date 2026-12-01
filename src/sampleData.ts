import type { Room, Booking } from './types';

export const ROOMS: Room[] = [
  { name: 'A-101', building: 'Engineering Block', capacity: 40, blocked: false },
  { name: 'A-102', building: 'Engineering Block', capacity: 30, blocked: false },
  { name: 'B-201', building: 'Science Block', capacity: 25, blocked: true },
  { name: 'B-202', building: 'Science Block', capacity: 50, blocked: false },
  { name: 'C-301', building: 'Library Wing', capacity: 20, blocked: false },
];

export const BOOKINGS: Booking[] = [
  { id: 'b1', roomName: 'A-101', start: 540, end: 600, bookedBy: 'Dr. Smith' },
  { id: 'b2', roomName: 'A-101', start: 780, end: 840, bookedBy: 'Prof. Lee' },
  { id: 'b3', roomName: 'A-102', start: 600, end: 660, bookedBy: 'Dr. Patel' },
  { id: 'b4', roomName: 'B-202', start: 720, end: 780, bookedBy: 'Prof. Garcia' },
  { id: 'b5', roomName: 'C-301', start: 480, end: 540, bookedBy: 'Dr. Chen' },
];
