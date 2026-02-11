
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { generateConceptMap } from '../services/gemini';
import { Layers, Brain, Info } from 'lucide-react';

const ConceptMapView: React.FC = () => {
  const { activeDocumentId, documents } = useStore();
  const [mapData, setMapData] = useState<{ nodes: any[], edges: any[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  const activeDoc = documents.find(d => d.id === activeDocumentId);

  const handleGenerate = async () => {
    if (!activeDoc) return;
    setLoading(true);
    try {
      const data = await generateConceptMap(activeDoc.content);
      setMapData(data);
    } catch (e) {
      alert("Failed to generate map");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 space-y-4 text-center">
        <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
        <h3 className="font-bold text-slate-800">Mapping Concepts...</h3>
        <p className="text-sm text-slate-500">Connecting topics and visualizing the knowledge structure...</p>
      </div>
    );
  }

  if (mapData) {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-white">
          <h3 className="font-bold text-slate-800">Concept Visualization</h3>
          <p className="text-xs text-slate-500">Tap nodes to see details.</p>
        </div>

        <div className="flex-1 relative overflow-auto p-4 flex flex-col items-center justify-start gap-6 pt-10">
          {mapData.nodes.map((node, i) => (
            <div 
              key={node.id}
              onClick={() => setSelectedNode(node)}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer min-w-[200px] text-center ${
                selectedNode?.id === node.id 
                  ? 'bg-blue-600 border-blue-700 text-white shadow-lg' 
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
              }`}
            >
              <p className="font-bold text-sm">{node.label}</p>
            </div>
          ))}
          <div className="h-20"></div> {/* Spacer */}
        </div>

        {selectedNode && (
          <div className="p-6 bg-white border-t border-slate-200 animate-in slide-in-from-bottom-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h4 className="font-bold text-slate-800 mb-1">{selectedNode.label}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{selectedNode.description || 'Topic extracted from the document content.'}</p>
              </div>
              <button onClick={() => setSelectedNode(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-12 text-center">
      <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
        <Layers className="w-10 h-10" />
      </div>
      <h3 className="text-xl font-bold text-slate-800 mb-2">Concept Mapping</h3>
      <p className="text-slate-500 text-sm mb-8 leading-relaxed">
        Visualize how the different topics in your course material relate to each other in an interactive knowledge graph.
      </p>
      <button 
        onClick={handleGenerate}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/20 transition-all"
      >
        Generate Map
      </button>
    </div>
  );
};

export default ConceptMapView;
