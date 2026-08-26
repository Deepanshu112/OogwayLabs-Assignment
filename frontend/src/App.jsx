import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Send, Bot, User, Plus, Cpu, Cloud, Code, X } from 'lucide-react';
import './index.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useLocalLlm, setUseLocalLlm] = useState(true);
  const [sessionId, setSessionId] = useState(null);
  const [artifact, setArtifact] = useState(null);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Very basic parser for Claude-style artifacts 
  // Looks for HTML or Markdown code blocks in the response
  const parseArtifact = (text) => {
    const htmlMatch = text.match(/```(?:html|xml)\n([\s\S]*?)```/);
    if (htmlMatch) return { type: 'html', content: htmlMatch[1] };
    
    // If it's a long essay (Ship 30 for 30), treat the whole thing as an artifact if it's long enough
    if (text.length > 500 && (text.includes('# ') || text.includes('## '))) {
       // Extracting pure markdown block if wrapped, else just use the text
       const mdMatch = text.match(/```(?:markdown|md)\n([\s\S]*?)```/);
       return { type: 'markdown', content: mdMatch ? mdMatch[1] : text };
    }
    
    return null;
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          session_id: sessionId,
          use_local_llm: useLocalLlm
        })
      });
      
      const data = await response.json();
      
      if (!sessionId) setSessionId(data.session_id);

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: data.reply,
        context_cited: data.context_cited 
      }]);

      const foundArtifact = parseArtifact(data.reply);
      if (foundArtifact) {
        setArtifact(foundArtifact);
      }

    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: '**Error**: Could not connect to the server.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setSessionId(null);
    setMessages([]);
    setArtifact(null);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2><Bot size={24} /> Lenny Assistant</h2>
        <button className="new-chat-btn" onClick={handleNewChat}>
          <Plus size={18} /> New Chat
        </button>
      </aside>

      {/* Main Chat Area */}
      <main className="chat-area">
        <header className="chat-header">
          <div className="model-toggle">
            <button 
              className={`toggle-btn ${useLocalLlm ? 'active' : ''}`}
              onClick={() => setUseLocalLlm(true)}
              title="Runs on your machine via Ollama"
            >
              <Cpu size={14} style={{ marginRight: '4px', display: 'inline' }}/> Local
            </button>
            <button 
              className={`toggle-btn ${!useLocalLlm ? 'active' : ''}`}
              onClick={() => setUseLocalLlm(false)}
              title="Runs on Cloud (Anthropic/OpenAI)"
            >
              <Cloud size={14} style={{ marginRight: '4px', display: 'inline' }}/> Cloud
            </button>
          </div>
        </header>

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

        <div className="input-area">
          <form className="input-wrapper" onSubmit={sendMessage}>
            <textarea 
              className="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(e);
                }
              }}
              placeholder="Ask about product strategy, or say 'Write a Ship 30 essay about...'"
              rows={1}
            />
            <button type="submit" className="send-btn" disabled={isLoading || !input.trim()}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </main>

      {/* Artifact Viewer Pane */}
      <aside className={`artifact-pane ${!artifact ? 'hidden' : ''}`}>
        <div className="artifact-header">
          <div className="artifact-title">
            <Code size={18} /> Artifact Viewer
          </div>
          <button style={{background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer'}} onClick={() => setArtifact(null)}>
            <X size={20} />
          </button>
        </div>
        <div className={`artifact-content ${artifact?.type === 'markdown' ? 'dark' : ''}`}>
          {artifact?.type === 'html' ? (
            <iframe 
              srcDoc={artifact.content} 
              className="artifact-iframe"
              sandbox="allow-scripts" // Isolated iframe for security
              title="Artifact Preview"
            />
          ) : (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {artifact?.content || ''}
            </ReactMarkdown>
          )}
        </div>
      </aside>
    </div>
  );
}

export default App;
