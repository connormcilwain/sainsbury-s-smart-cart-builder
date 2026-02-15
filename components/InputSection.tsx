import React, { useState, useRef } from 'react';
import { Upload, FileText, Sparkles, Files, Database } from 'lucide-react';

interface InputSectionProps {
  onAnalyzeText: (text: string) => void;
  onAnalyzeFiles: (files: File[]) => void;
  onLoadTestData: () => void;
  isProcessing: boolean;
  processingLabel?: string;
}

export const InputSection: React.FC<InputSectionProps> = ({ 
  onAnalyzeText, 
  onAnalyzeFiles,
  onLoadTestData, 
  isProcessing,
  processingLabel = "Processing..."
}) => {
  const [text, setText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmitText = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) onAnalyzeText(text);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAnalyzeFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAnalyzeFiles(Array.from(e.target.files));
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4 grid md:grid-cols-2 gap-6">
      {/* File Upload Area */}
      <div 
        className={`bg-white rounded-2xl shadow-sm border-2 border-dashed transition-all p-8 flex flex-col items-center justify-center text-center relative min-h-[300px]
          ${dragActive ? 'border-orange-500 bg-orange-50' : 'border-slate-200 hover:border-orange-300'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {/* Upload Trigger Area - Takes available space */}
        <div 
            onClick={() => fileInputRef.current?.click()} 
            className="w-full flex-1 flex flex-col items-center justify-center cursor-pointer mb-4"
        >
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              multiple
              accept="application/pdf,image/*"
              onChange={handleFileChange}
            />
            <div className="p-4 bg-orange-50 rounded-full mb-4 relative pointer-events-none">
              <Upload className="w-8 h-8 text-orange-600" />
              <div className="absolute -right-1 -bottom-1 bg-white rounded-full p-1 border border-orange-100">
                 <Files className="w-4 h-4 text-orange-400" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2 pointer-events-none">Upload Receipts</h3>
            <p className="text-sm text-slate-500 mb-4 pointer-events-none">Drag & drop multiple PDFs or Images</p>
            <button 
              type="button"
              disabled={isProcessing}
              className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 pointer-events-none"
            >
              Select Files
            </button>
        </div>

        {/* Demo Data Button - Explicitly separate from click area */}
        <div className="border-t border-slate-100 w-full pt-4 mt-auto z-10">
            <button
                type="button"
                onClick={(e) => { 
                    e.preventDefault();
                    e.stopPropagation(); 
                    console.log("Loading demo data...");
                    onLoadTestData(); 
                }}
                disabled={isProcessing}
                className="flex items-center justify-center gap-2 text-sm text-purple-600 hover:text-purple-700 font-medium w-full py-2 hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
            >
                <Database className="w-4 h-4" />
                Load Demo Data (Skip Upload)
            </button>
        </div>
      </div>

      {/* Text Input Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
        <div className="flex items-center gap-2 mb-4">
           <FileText className="w-5 h-5 text-slate-400" />
           <h3 className="font-semibold text-slate-900">Or Paste Text</h3>
        </div>
        <form onSubmit={handleSubmitText} className="flex-1 flex flex-col">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste email order confirmation or list..."
            className="w-full flex-1 min-h-[140px] p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none text-slate-700 text-sm mb-4"
          />
          <button
            type="submit"
            disabled={!text.trim() || isProcessing}
            className={`flex justify-center items-center gap-2 w-full py-3 rounded-xl font-medium text-white transition-all
              ${!text.trim() || isProcessing 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-orange-600 hover:bg-orange-700 shadow-md shadow-orange-500/20 active:scale-95'
              }`}
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {processingLabel}
              </span>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Analyze Text
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};