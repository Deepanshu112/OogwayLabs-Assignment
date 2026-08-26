import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Code, X } from 'lucide-react';

export default function ArtifactViewer({ artifact, setArtifact }) {
  return (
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
            sandbox="allow-scripts"
            title="Artifact Preview"
          />
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {artifact?.content || ''}
          </ReactMarkdown>
        )}
      </div>
    </aside>
  );
}
