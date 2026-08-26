import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User } from 'lucide-react';

export default function ChatArea({ messages, isLoading, messagesEndRef }) {
  return (
    <div className="messages-container">
      {messages.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '20vh' }}>
          <Bot size={48} style={{ opacity: 0.5, marginBottom: '1rem' }}/>
          <h2>How can I help you grow today?</h2>
          <p style={{ marginTop: '0.5rem' }}>Ask me about product, growth, or ask me to write a Ship 30 essay!</p>
        </div>
      )}
      
      {messages.map((m, idx) => (
        <div key={idx} className={`message ${m.role}`}>
          <div className={`avatar ${m.role}`}>
            {m.role === 'assistant' ? <Bot size={20} /> : <User size={20} />}
          </div>
          <div className="message-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {m.content}
            </ReactMarkdown>
            {m.context_cited && (
              <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginTop: '0.5rem' }}>
                ✓ Grounded in Lenny's Transcripts
              </div>
            )}
          </div>
        </div>
      ))}
      {isLoading && (
        <div className="message assistant">
          <div className="avatar ai"><Bot size={20} /></div>
          <div className="message-content">Thinking...</div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
