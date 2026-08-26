import React from 'react';
import { Bot, Plus } from 'lucide-react';

export default function Sidebar({ onNewChat }) {
  return (
    <aside className="sidebar">
      <h2><Bot size={24} /> Lenny Assistant</h2>
      <button className="new-chat-btn" onClick={onNewChat}>
        <Plus size={18} /> New Chat
      </button>
    </aside>
  );
}
