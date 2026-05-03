/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  Database, 
  Cpu, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Zap, 
  FileText,
  Search,
  RefreshCcw,
  Plus
} from 'lucide-react';
import { processDocumentWithAI, ProcessedDocument } from './services/geminiService';

export default function App() {
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pipelineState, setPipelineState] = useState<'idle' | 'ingesting' | 'triggering' | 'processing' | 'storing'>('idle');
  const [searchQuery, setSearchQuery] = useState('');

  const handleFileUpload = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const tempId = `doc-${Math.random().toString(36).substring(7)}`;
      
      const newDoc: ProcessedDocument = {
        id: tempId,
        filename: file.name,
        processedAt: '',
        wordCount: 0,
        tags: [],
        summary: '',
        status: 'pending'
      };

      setDocuments(prev => [newDoc, ...prev]);

      setPipelineState('ingesting');
      await sleep(1000);
      
      setPipelineState('triggering');
      await sleep(800);
      
      setPipelineState('processing');
      const aiResult = await processDocumentWithAI(file);
      
      setPipelineState('storing');
      await sleep(1200);

      setDocuments(prev => prev.map(d => d.id === tempId ? { ...d, ...aiResult, id: tempId } as ProcessedDocument : d));
    }

    setPipelineState('idle');
    setIsProcessing(false);
  }, []);

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const filteredDocs = documents.filter(doc => 
    doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-20 bg-white border-r border-slate-200 flex flex-col items-center py-8 space-y-8 z-20">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
          <Zap className="text-white w-6 h-6" />
        </div>
        <nav className="flex-1 space-y-6">
          <div title="Dashboard" className="p-2.5 text-blue-600 bg-blue-50 rounded-xl border border-blue-100 cursor-pointer shadow-sm">
            <RefreshCcw className="w-5 h-5" />
          </div>
          <div title="Analytics" className="p-2.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer rounded-xl hover:bg-slate-50">
            <Database className="w-5 h-5" />
          </div>
          <div title="Logs" className="p-2.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer rounded-xl hover:bg-slate-50">
            <FileText className="w-5 h-5" />
          </div>
        </nav>
        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
          <div className="w-full h-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">IB</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-8 overflow-y-auto">
        {/* Header */}
        <header className="flex justify-between items-end mb-8 relative">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Document Pipeline Overview</h1>
            <p className="text-slate-500 text-sm mt-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              Serverless Event-Driven Architecture (Google Cloud Platform)
            </p>
          </div>
          <div className="flex items-center gap-4">
             <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search resources..."
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-full text-xs focus:ring-2 focus:ring-blue-500 transition-all outline-none w-48 lg:w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-full text-sm font-semibold hover:bg-blue-700 transition-all shadow-md shadow-blue-100 active:scale-95"
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <Plus className="w-4 h-4" />
              Deploy New Job
            </button>
            <input id="file-upload" type="file" className="hidden" multiple onChange={(e) => handleFileUpload(e.target.files)} />
            <div className="h-4 w-px bg-slate-200 mx-1"></div>
            <div className="flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
              System Healthy
            </div>
          </div>
        </header>

        {/* Architecture Visualization */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-10 mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500 opacity-80"></div>
          
          <div className="flex justify-between items-center relative z-10">
            <ArchitectureNode 
              title="Cloud Storage" 
              label="Ingestion" 
              detail="gs://pipeline-uploads"
              icon={<Upload className="w-7 h-7 text-blue-600" />}
              active={pipelineState === 'ingesting'}
              completed={['triggering', 'processing', 'storing'].includes(pipelineState)}
            />
            
            <Connector active={pipelineState === 'triggering'} />

            <ArchitectureNode 
              title="Pub/Sub" 
              label="Trigger" 
              detail="topic/msg-fanout"
              icon={<RefreshCcw className={`w-7 h-7 ${pipelineState === 'triggering' ? 'text-indigo-600' : 'text-indigo-400'}`} />}
              active={pipelineState === 'triggering'}
              completed={['processing', 'storing'].includes(pipelineState)}
            />

            <Connector active={pipelineState === 'processing'} />

            <ArchitectureNode 
              title="Cloud Run" 
              label="Processor" 
              detail="python-node-vision"
              icon={<Cpu className={`w-7 h-7 ${pipelineState === 'processing' ? 'text-cyan-600' : 'text-cyan-400'}`} />}
              active={pipelineState === 'processing'}
              completed={['storing'].includes(pipelineState)}
              highlight={pipelineState === 'processing'}
            />

            <Connector active={pipelineState === 'storing'} />

            <ArchitectureNode 
              title="BigQuery" 
              label="Storage" 
              detail="dataset.meta_store"
              icon={<Database className="w-7 h-7 text-slate-800" />}
              active={pipelineState === 'storing'}
              completed={false}
            />
          </div>
        </section>

        {/* Bottom Grid: Metrics and Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-8">
          {/* Statistics */}
          <div className="col-span-1 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 flex flex-col justify-center min-h-[160px] relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2 relative z-10">Historical Throughput</p>
              <p className="text-5xl font-light text-slate-900 tracking-tighter relative z-10">
                {(142891 + documents.length).toLocaleString()}
              </p>
              <div className="mt-4 flex items-center text-xs text-emerald-600 font-medium relative z-10">
                <Plus className="w-3 h-3 mr-1" />
                {documents.length > 0 ? `${documents.length} new jobs this session` : '+12.5% vs yesterday'}
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 flex flex-col justify-center min-h-[160px] relative overflow-hidden group">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">P95 Pipeline Latency</p>
              <p className="text-5xl font-light text-slate-900 tracking-tighter">0.84<span className="text-2xl ml-1 text-slate-400">s</span></p>
              <div className="mt-4 flex items-center text-[10px] font-mono text-slate-400 uppercase tracking-tight">
                <span className="text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded mr-2">Optimized</span> • Cold start: 2.1s
              </div>
            </div>
          </div>

          {/* Table: BigQuery Ingestion View */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-8 flex flex-col shadow-sm overflow-hidden min-h-[340px]">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 text-slate-400">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Persistence Tier Activity</h4>
                  <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">PROJECT-ID: ais-prod-doc-pipe</p>
                </div>
              </div>
              <button 
                className="text-[10px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50/50 px-3 py-1.5 rounded-full border border-blue-100/50 transition-all uppercase"
                onClick={() => setDocuments([])}
              >
                Flush Session Logs
              </button>
            </div>
            
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-50">
                    <th className="pb-4 font-bold text-[10px] uppercase tracking-widest italic">Document Object</th>
                    <th className="pb-4 font-bold text-[10px] uppercase tracking-widest italic">Tags</th>
                    <th className="pb-4 font-bold text-[10px] uppercase tracking-widest italic">Event</th>
                    <th className="pb-4 font-bold text-[10px] uppercase tracking-widest italic">Status</th>
                    <th className="pb-4 font-bold text-[10px] uppercase tracking-widest italic text-right">Words</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-mono text-xs">
                  <AnimatePresence mode="popLayout">
                    {filteredDocs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-20 text-center text-slate-300 italic font-sans text-sm">
                          {searchQuery ? 'No results found for query.' : 'Listening for bucket events...'}
                        </td>
                      </tr>
                    ) : (
                      filteredDocs.map((doc) => (
                        <motion.tr 
                          key={doc.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="group hover:bg-slate-50/50 transition-colors"
                        >
                          <td className="py-4 pr-4">
                            <div className="flex flex-col">
                              <span className="font-medium text-slate-700 max-w-[180px] truncate">{doc.filename}</span>
                              <span className="text-[9px] text-slate-300">{doc.id}</span>
                            </div>
                          </td>
                          <td className="py-4">
                            <div className="flex flex-wrap gap-1 max-w-[150px]">
                              {doc.tags && doc.tags.length > 0 ? (
                                doc.tags.map(tag => (
                                  <span key={tag} className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200 uppercase tracking-tighter">
                                    {tag}
                                  </span>
                                ))
                              ) : (
                                <span className="text-slate-300">--</span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 text-slate-500">OBJECT_FINALIZE</td>
                          <td className="py-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                              doc.status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                              doc.status === 'processing' ? 'bg-blue-50 text-blue-700' :
                              doc.status === 'failed' ? 'bg-rose-50 text-rose-700' :
                              'bg-slate-50 text-slate-400'
                            }`}>
                              {doc.status}
                            </span>
                          </td>
                          <td className="py-4 text-right text-slate-600 font-mono tabular-nums">
                            {doc.status === 'completed' ? doc.wordCount.toLocaleString() : '--'}
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function ArchitectureNode({ title, label, detail, icon, active, completed, highlight }: { 
  title: string, 
  label: string, 
  detail: string, 
  icon: React.ReactNode,
  active: boolean,
  completed: boolean,
  highlight?: boolean
}) {
  return (
    <div className="flex flex-col items-center w-48 relative">
      <div className={`
        w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center border transition-all duration-500 mb-5 relative group
        ${active ? 'border-blue-500 shadow-xl shadow-blue-100 scale-110 ring-4 ring-blue-50 bg-white ring-offset-4 ring-offset-white' : 
          completed ? 'border-emerald-200 bg-white' : 'border-slate-100 shadow-sm'}
        ${highlight ? 'ring-2 ring-blue-500 ring-offset-4' : ''}
      `}>
        {completed ? <CheckCircle2 className="w-8 h-8 text-emerald-500" /> : icon}
        
        {active && (
          <motion.div 
            layoutId="active-shadow"
            className="absolute inset-0 bg-blue-500/5 rounded-3xl"
            initial={false}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          />
        )}
      </div>
      <h3 className={`font-bold text-sm tracking-tight transition-colors ${active ? 'text-blue-600' : 'text-slate-900'}`}>{title}</h3>
      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1.5">{label}</span>
      <div className="mt-3 text-[9px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 uppercase tracking-tighter shadow-sm">{detail}</div>
    </div>
  );
}

function Connector({ active }: { active: boolean }) {
  return (
    <div className="flex-1 h-[2px] bg-slate-100 mx-4 relative overflow-hidden rounded-full">
      {active && (
        <motion.div 
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"
        />
      )}
      <div className={`
        absolute -top-1.5 left-1/2 w-3 h-3 rounded-full transition-all duration-300 z-10
        ${active ? 'bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.6)] scale-125' : 'bg-slate-200 scale-75 opacity-50'}
      `} />
    </div>
  );
}

