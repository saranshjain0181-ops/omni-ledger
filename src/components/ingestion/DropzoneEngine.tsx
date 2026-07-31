'use client'
import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, File, FileText, FileSpreadsheet, FileJson, CheckCircle } from 'lucide-react';

const FILE_TYPES = ['CSV', 'XLSX', 'XLS', 'PDF', 'JSON', 'XML', 'TXT', 'QBD', 'OFX', 'DOCX'];

export default function DropzoneEngine() {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<any[]>([]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files).map((file) => ({
        id: Math.random().toString(36).substring(7),
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        type: file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
        progress: 0,
        status: 'processing'
      }));
      setFiles(prev => [...prev, ...newFiles]);
      
      newFiles.forEach((file) => {
        let prog = 0;
        const interval = setInterval(() => {
          prog += Math.random() * 20;
          if (prog >= 100) {
            prog = 100;
            clearInterval(interval);
            setFiles(prev => prev.map(f => f.id === file.id ? { ...f, progress: 100, status: 'complete' } : f));
          } else {
            setFiles(prev => prev.map(f => f.id === file.id ? { ...f, progress: prog } : f));
          }
        }, 500);
      });
    }
  }, []);

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'CSV':
      case 'XLSX':
      case 'XLS': return <FileSpreadsheet className="text-emerald-400" size={24} />;
      case 'JSON':
      case 'XML': return <FileJson className="text-gold-400" size={24} />;
      case 'PDF': return <FileText className="text-coral-400" size={24} />;
      default: return <File className="text-azure-400" size={24} />;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <motion.div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        whileHover={{ scale: 1.02 }}
        className={`relative glass-panel rounded-3xl p-16 flex flex-col items-center justify-center text-center transition-all duration-300 border-2 border-dashed overflow-hidden bg-white/5 backdrop-blur-xl ${
          isDragging ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.3)]' : 'border-white/20 hover:border-white/40'
        }`}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-azure-500/20 rounded-full blur-[100px]" />
        </div>
        
        <motion.div
          animate={{ y: isDragging ? -10 : 0, scale: isDragging ? 1.1 : 1 }}
          className="bg-white/10 p-6 rounded-full mb-6 relative z-10 backdrop-blur-md shadow-xl border border-white/10"
        >
          <UploadCloud size={48} className={isDragging ? 'text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]' : 'text-slate-300'} />
        </motion.div>
        
        <h3 className="text-3xl font-bold text-white mb-3 relative z-10 tracking-tight">Ingest Financial Data</h3>
        <p className="text-slate-400 mb-8 relative z-10 text-lg">Drag & drop files or click to browse</p>
        
        <div className="flex flex-wrap justify-center gap-3 relative z-10 max-w-2xl">
          {FILE_TYPES.map((type, i) => (
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={type} 
              className="text-xs font-mono font-medium px-3 py-1.5 rounded-lg bg-white/10 text-slate-200 border border-white/10 shadow-sm backdrop-blur-md"
            >
              {type}
            </motion.span>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence>
          {files.map(file => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              className="glass-card p-5 rounded-2xl flex items-center gap-5 relative overflow-hidden bg-white/5 backdrop-blur-lg border border-white/10 shadow-xl"
            >
              <div className="p-3.5 rounded-xl bg-white/10 border border-white/5 shadow-inner">
                {getFileIcon(file.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-sm font-semibold text-white truncate pr-4">{file.name}</p>
                  <p className="text-xs text-slate-400 font-mono bg-white/5 px-2 py-0.5 rounded">{file.size}</p>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden border border-white/5">
                  <motion.div 
                    className={`h-full ${file.status === 'complete' ? 'bg-emerald-500' : 'bg-gradient-to-r from-azure-500 to-emerald-400'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${file.progress}%` }}
                    transition={{ ease: "linear" }}
                  />
                </div>
              </div>
              <div className="flex items-center justify-center w-8 h-8">
                {file.status === 'complete' ? (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
                    <CheckCircle size={24} className="text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  </motion.div>
                ) : (
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="w-5 h-5 border-2 border-slate-600 border-t-azure-400 rounded-full"
                  />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
