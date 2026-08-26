import { Cpu, Cloud } from 'lucide-react';

export default function ModelToggle({ useLocalLlm, setUseLocalLlm }) {
  return (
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
  );
}
