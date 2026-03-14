import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Position {
  x: number;
  y: number;
}

export interface Alter {
  id: string;
  name: string;
  pronouns?: string;
  avatar?: string;
  description?: string;
  notes?: string;
  preferences?: string;
  star_color: string;
  star_size: number;
  position: Position;
  is_fronting: boolean;
  is_co_fronting: boolean;
  created_at: string;
  updated_at: string;
}

export interface Connection {
  id: string;
  alter1_id: string;
  alter2_id: string;
  strength: number;
  created_at: string;
}

export interface Message {
  id: string;
  from_alter_id?: string;
  from_alter_name?: string;
  to_alter_id?: string;
  to_alter_name?: string;
  content: string;
  is_system_wide: boolean;
  created_at: string;
  is_read: boolean;
}

export interface Memory {
  id: string;
  title: string;
  content: string;
  mood?: string;
  clarity: number;
  tagged_alter_ids: string[];
  event_type: string;
  created_at: string;
}

interface AppState {
  alters: Alter[];
  connections: Connection[];
  messages: Message[];
  memories: Memory[];
  systemMood: string;
  isLocked: boolean;
  passcodeEnabled: boolean;
  
  setAlters: (alters: Alter[]) => void;
  addAlter: (alter: Alter) => void;
  updateAlter: (id: string, updates: Partial<Alter>) => void;
  removeAlter: (id: string) => void;
  
  setConnections: (connections: Connection[]) => void;
  addConnection: (connection: Connection) => void;
  removeConnection: (id: string) => void;
  
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  
  setMemories: (memories: Memory[]) => void;
  addMemory: (memory: Memory) => void;
  
  setSystemMood: (mood: string) => void;
  setIsLocked: (locked: boolean) => void;
  setPasscodeEnabled: (enabled: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  alters: [],
  connections: [],
  messages: [],
  memories: [],
  systemMood: 'clear',
  isLocked: false,
  passcodeEnabled: false,
  
  setAlters: (alters) => set({ alters }),
  addAlter: (alter) => set((state) => ({ alters: [...state.alters, alter] })),
  updateAlter: (id, updates) => set((state) => ({
    alters: state.alters.map((a) => (a.id === id ? { ...a, ...updates } : a)),
  })),
  removeAlter: (id) => set((state) => ({
    alters: state.alters.filter((a) => a.id !== id),
  })),
  
  setConnections: (connections) => set({ connections }),
  addConnection: (connection) => set((state) => ({
    connections: [...state.connections, connection],
  })),
  removeConnection: (id) => set((state) => ({
    connections: state.connections.filter((c) => c.id !== id),
  })),
  
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({
    messages: [message, ...state.messages],
  })),
  
  setMemories: (memories) => set({ memories }),
  addMemory: (memory) => set((state) => ({
    memories: [memory, ...state.memories],
  })),
  
  setSystemMood: (mood) => set({ systemMood: mood }),
  setIsLocked: (locked) => set({ isLocked: locked }),
  setPasscodeEnabled: (enabled) => set({ passcodeEnabled: enabled }),
}));
