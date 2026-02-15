
import React from 'react';
import { X, Upload, Sparkles, Heart, BarChart2, Settings, Brain, Cpu, Database, FileText, Image, FileType } from 'lucide-react';

interface HelpProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Help: React.FC<HelpProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

      {/* Modal */}
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-800">
              Smart<span className="text-orange-600">Cart</span> Builder - Help
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="px-6 py-4 space-y-6">
            {/* Import Section */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Upload className="w-5 h-5 text-orange-600" />
                <h3 className="text-lg font-semibold text-slate-800">Import Receipts</h3>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p>Upload your supermarket receipts to automatically extract and organize your shopping data.</p>
                <div className="bg-slate-50 p-3 rounded-lg space-y-2">
                  <p className="font-medium text-slate-700">Supported formats:</p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li><FileType className="w-4 h-4 inline mr-1" />PDF files (delivery receipts)</li>
                    <li><Image className="w-4 h-4 inline mr-1" />Images (PNG, JPEG, WebP)</li>
                    <li><FileText className="w-4 h-4 inline mr-1" />Text input (paste receipt text)</li>
                  </ul>
                  <p className="text-xs text-slate-500 mt-2">
                    <strong>Tip:</strong> For best results with PDFs, use the hybrid mode with local processing (see Settings below).
                  </p>
                </div>
                <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg mt-2">
                  <p className="text-xs text-orange-800">
                    <strong>Batch Processing:</strong> Upload multiple files at once! They'll be processed sequentially (one every 15 seconds with Claude to respect rate limits).
                  </p>
                </div>
              </div>
            </section>

            {/* Favourites Section */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Heart className="w-5 h-5 text-red-600" />
                <h3 className="text-lg font-semibold text-slate-800">Favourites & Meal Planning</h3>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p>Save your favorite items and plan meals ahead of time.</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>Favorite Items:</strong> Click the heart icon on any item to save it for quick access</li>
                  <li><strong>Add Meals:</strong> Create meal plans and automatically generate ingredient lists</li>
                  <li><strong>Build Lists:</strong> Combine favorites and meals into a complete shopping list</li>
                </ul>
              </div>
            </section>

            {/* Smart Shop Section */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h3 className="text-lg font-semibold text-slate-800">Smart Shop (AI-Powered Lists)</h3>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p>Generate intelligent shopping lists based on your purchase history and budget.</p>
                <div className="bg-purple-50 p-3 rounded-lg space-y-2">
                  <p className="font-medium text-slate-700">How it works:</p>
                  <ol className="list-decimal list-inside space-y-1 ml-2">
                    <li>Set your budget (default £70)</li>
                    <li>Enter what you need (e.g., "weekly shop", "meal prep", "essentials only")</li>
                    <li>AI analyzes your top 60 most-purchased items</li>
                    <li>Generates a list prioritizing your habits, seasonal items, and value</li>
                  </ol>
                  <p className="text-xs text-slate-500 mt-2">
                    <strong>Seasonal:</strong> The AI automatically suggests UK seasonal produce based on the current month.
                  </p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg mt-2">
                  <p className="text-xs text-slate-600">
                    <strong>Refine your list:</strong> Use the adjustment input to add/remove items, swap brands, or change quantities. The AI will update your list accordingly.
                  </p>
                </div>
              </div>
            </section>

            {/* Insights Section */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <BarChart2 className="w-5 h-5 text-orange-600" />
                <h3 className="text-lg font-semibold text-slate-800">Insights & Analytics</h3>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p>View spending patterns, popular items, and shopping trends over time.</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>Spending Overview:</strong> See total spending and average order value</li>
                  <li><strong>Category Breakdown:</strong> Understand where your money goes</li>
                  <li><strong>Top Items:</strong> Identify your most frequently purchased products</li>
                  <li><strong>Store Analysis:</strong> Compare spending across different supermarkets</li>
                </ul>
              </div>
            </section>

            {/* Settings Section */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Settings className="w-5 h-5 text-slate-600" />
                <h3 className="text-lg font-semibold text-slate-800">Settings</h3>
              </div>
              <div className="space-y-3 text-sm text-slate-600">
                {/* AI Provider */}
                <div className="bg-slate-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-4 h-4 text-slate-600" />
                    <p className="font-medium text-slate-700">AI Provider</p>
                  </div>
                  <p className="mb-2">Choose which AI service processes your data:</p>
                  <ul className="list-disc list-inside space-y-1 ml-2 text-xs">
                    <li><strong>Google Gemini:</strong> Fast, capable, generous rate limits (recommended)</li>
                    <li><strong>Anthropic Claude:</strong> Advanced reasoning, better accuracy, rate-limited (8000 tokens/min)</li>
                    <li><strong>Koboldcpp (Local):</strong> Local model - use hybrid mode instead</li>
                  </ul>
                </div>

                {/* Hybrid Mode */}
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Cpu className="w-4 h-4 text-blue-600" />
                    <p className="font-medium text-blue-800">Hybrid Mode (Local Processing)</p>
                  </div>
                  <p className="mb-2 text-blue-900">Get the best of both worlds!</p>
                  <div className="space-y-2 text-xs text-blue-800">
                    <p><strong>When enabled:</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Receipt parsing uses local PDF extractor + Koboldcpp (no API costs, no rate limits)</li>
                      <li>Smart Shop and other features use your chosen cloud AI (Claude/Gemini)</li>
                    </ul>
                    <p className="mt-2"><strong>Requirements:</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>PDF Extractor server running on <code className="bg-blue-100 px-1 rounded">http://localhost:8000/extract</code></li>
                      <li>Koboldcpp server running on <code className="bg-blue-100 px-1 rounded">http://localhost:5001/api/v1/generate</code></li>
                    </ul>
                    <p className="mt-2 text-xs bg-blue-100 p-2 rounded">
                      <strong>Note:</strong> Only text and PDF receipts work with local mode. Images require Claude or Gemini.
                    </p>
                  </div>
                </div>

                {/* Database */}
                <div className="bg-slate-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Database className="w-4 h-4 text-slate-600" />
                    <p className="font-medium text-slate-700">Database Management</p>
                  </div>
                  <p className="text-xs">Your data is stored locally in your browser using IndexedDB.</p>
                  <p className="text-xs mt-2">
                    <strong>Clear All Data:</strong> Permanently deletes all orders, favorites, and meals. This cannot be undone.
                  </p>
                </div>
              </div>
            </section>

            {/* Rate Limiting */}
            <section>
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                <h4 className="font-semibold text-yellow-900 mb-2">⚠️ Rate Limiting (Claude Only)</h4>
                <div className="text-xs text-yellow-800 space-y-1">
                  <p>If using <strong>Claude</strong> as your main provider:</p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Limited to 8000 tokens per minute</li>
                    <li>Files are processed one at a time with 15-second delays</li>
                    <li>Processing 18 receipts takes approximately 4.5 minutes</li>
                  </ul>
                  <p className="mt-2 bg-yellow-100 p-2 rounded">
                    <strong>Tip:</strong> Use hybrid mode to process receipts locally (no rate limits!) while using Claude for Smart Shop features.
                  </p>
                </div>
              </div>
            </section>

            {/* Privacy */}
            <section className="border-t border-slate-200 pt-4">
              <h4 className="font-semibold text-slate-800 mb-2">🔒 Privacy & Data</h4>
              <div className="text-xs text-slate-600 space-y-1">
                <p>• All data is stored locally in your browser (IndexedDB)</p>
                <p>• Receipt data is only sent to your chosen AI provider for processing</p>
                <p>• No data is stored on external servers (except temporary API processing)</p>
                <p>• Clear your data anytime from Settings</p>
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-slate-50 border-t border-slate-200 px-6 py-4">
            <button
              onClick={onClose}
              className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
            >
              Got it!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
