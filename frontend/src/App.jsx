import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import './index.css';

import Sidebar from './components/Sidebar';
import ModelToggle from './components/ModelToggle';
import ChatArea from './components/ChatArea';
import ArtifactViewer from './components/ArtifactViewer';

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

  const parseArtifact = (text) => {
    const htmlMatch = text.match(/```(?:html|xml)\n([\s\S]*?)```/);
    if (htmlMatch) return { type: 'html', content: htmlMatch[1] };
    
    if (text.length > 500 && (text.includes('# ') || text.includes('## '))) {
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
      <Sidebar onNewChat={handleNewChat} />

      <main className="chat-area">
        <header className="chat-header">
          <ModelToggle useLocalLlm={useLocalLlm} setUseLocalLlm={setUseLocalLlm} />
        </header>

        <ChatArea 
          messages={messages} 
          isLoading={isLoading} 
          messagesEndRef={messagesEndRef} 
        />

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

      <ArtifactViewer artifact={artifact} setArtifact={setArtifact} />
    </div>
  );
}

export default App;
