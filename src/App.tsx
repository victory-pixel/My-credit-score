/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle2, TrendingUp, TrendingDown, ShieldCheck, Loader2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { analyzeStatement, CreditAnalysis } from './services/gemini';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<CreditAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        setError('Please upload an image of your statement (PNG, JPG, etc.)');
        return;
      }
      setFile(selectedFile);
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!preview || !file) return;

    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const result = await analyzeStatement(preview, file.type);
      setAnalysis(result);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 20001) return 'text-emerald-500';
    if (score >= 10001) return 'text-blue-500';
    if (score >= 3001) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 20001) return 'bg-emerald-50';
    if (score >= 10001) return 'bg-blue-50';
    if (score >= 3001) return 'bg-amber-50';
    return 'bg-rose-50';
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <ShieldCheck className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight">Mycreditscore</span>
          </div>
          <div className="text-sm text-gray-500 font-medium">
            AI-Powered Financial Assessment
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column: Upload & Instructions */}
          <div className="lg:col-span-5 space-y-8">
            <section>
              <h1 className="text-4xl font-bold tracking-tight mb-4 leading-tight">
                Understand Your <br />
                <span className="text-blue-600">Financial Health</span>
              </h1>
              <p className="text-gray-600 leading-relaxed">
                Upload your MTN MoMo or Airtel Money statement to get a detailed creditworthiness assessment. 
                Our AI analyzes your spending, income stability, and financial discipline.
              </p>
            </section>

            <div className="space-y-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`
                  border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer
                  flex flex-col items-center justify-center gap-4 text-center
                  ${preview ? 'border-blue-200 bg-blue-50/30' : 'border-gray-200 hover:border-blue-400 hover:bg-white'}
                `}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept="image/*"
                />
                
                {preview ? (
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-gray-200 bg-white">
                    <img src={preview} alt="Statement Preview" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-sm font-medium">Change Image</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <Upload className="text-gray-400 w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-semibold">Upload Statement Image</p>
                      <p className="text-sm text-gray-500 mt-1">PNG, JPG or Screenshot</p>
                    </div>
                  </>
                )}
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex gap-3 items-start"
                >
                  <AlertCircle className="text-rose-500 w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-sm text-rose-700 font-medium">{error}</p>
                </motion.div>
              )}

              <button
                disabled={!preview || loading}
                onClick={handleUpload}
                className={`
                  w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2
                  ${!preview || loading 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 active:scale-[0.98]'}
                `}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing Data...
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5" />
                    Generate Credit Report
                  </>
                )}
              </button>
            </div>

            <div className="p-6 bg-white border border-gray-200 rounded-2xl space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-600" />
                Scoring Guide
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">0 - 3,000</span>
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded font-bold">High Risk</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">3,001 - 10,000</span>
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded font-bold">Medium Risk</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">10,001 - 20,000</span>
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded font-bold">Good</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">20,001+</span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded font-bold">Excellent</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center p-12 text-center space-y-6"
                >
                  <div className="relative">
                    <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                    <ShieldCheck className="absolute inset-0 m-auto text-blue-600 w-10 h-10" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Analyzing Your Transactions</h2>
                    <p className="text-gray-500 mt-2 max-w-xs mx-auto">
                      Our AI is scanning your statement for patterns, stability, and financial discipline...
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {[0, 1, 2].map(i => (
                      <motion.div 
                        key={i}
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                        className="w-2 h-2 bg-blue-600 rounded-full"
                      />
                    ))}
                  </div>
                </motion.div>
              ) : analysis ? (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-8"
                >
                  {/* Score Card */}
                  <div className={`p-8 rounded-3xl border border-gray-100 shadow-sm ${getScoreBg(analysis.score)} transition-colors`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-1">
                        <p className="text-sm font-bold uppercase tracking-widest text-gray-500">Credit Score</p>
                        <div className={`text-6xl font-black ${getScoreColor(analysis.score)}`}>
                          {analysis.score.toLocaleString()}
                        </div>
                        <p className="text-lg font-bold text-gray-700">
                          Risk Level: <span className={getScoreColor(analysis.score)}>{analysis.riskLevel}</span>
                        </p>
                      </div>
                      <div className="bg-white/80 backdrop-blur p-6 rounded-2xl border border-white shadow-sm flex flex-col items-center text-center max-w-[200px]">
                        <CheckCircle2 className={`w-10 h-10 mb-2 ${getScoreColor(analysis.score)}`} />
                        <p className="text-sm font-bold text-gray-800 leading-tight">
                          {analysis.recommendation}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Summary Section */}
                  <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                    <section>
                      <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        Executive Summary
                      </h3>
                      <p className="text-gray-600 leading-relaxed italic">
                        "{analysis.summary}"
                      </p>
                    </section>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="font-bold text-emerald-600 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          Positive Indicators
                        </h4>
                        <ul className="space-y-2">
                          {analysis.positiveIndicators.map((item, i) => (
                            <li key={i} className="text-sm text-gray-600 flex gap-2">
                              <span className="text-emerald-500 font-bold">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-bold text-rose-600 flex items-center gap-2">
                          <TrendingDown className="w-4 h-4" />
                          Negative Indicators
                        </h4>
                        <ul className="space-y-2">
                          {analysis.negativeIndicators.map((item, i) => (
                            <li key={i} className="text-sm text-gray-600 flex gap-2">
                              <span className="text-rose-500 font-bold">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Explanation */}
                  <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
                    <h3 className="text-xl font-bold mb-6">Detailed Analysis</h3>
                    <div className="prose prose-sm prose-blue max-w-none text-gray-600">
                      <Markdown>{analysis.explanation}</Markdown>
                    </div>
                  </div>

                  {/* Assumptions & Limitations */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                      <h4 className="font-bold text-sm uppercase tracking-wider text-gray-500 mb-4">Assumptions</h4>
                      <ul className="space-y-2">
                        {analysis.assumptions.map((item, i) => (
                          <li key={i} className="text-xs text-gray-500 flex gap-2 italic">
                            <span>•</span> {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
                      <h4 className="font-bold text-sm uppercase tracking-wider text-gray-500 mb-4">Limitations</h4>
                      <ul className="space-y-2">
                        {analysis.limitations.map((item, i) => (
                          <li key={i} className="text-xs text-gray-500 flex gap-2 italic">
                            <span>•</span> {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setAnalysis(null);
                      setPreview(null);
                      setFile(null);
                    }}
                    className="w-full py-4 border-2 border-gray-200 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition-colors"
                  >
                    Analyze Another Statement
                  </button>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50/50">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6">
                    <ShieldCheck className="text-gray-300 w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-400">No Assessment Generated</h3>
                  <p className="text-gray-400 mt-2 max-w-xs">
                    Upload your statement on the left to see your financial behavior analysis and credit score.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </main>

      <footer className="border-t border-gray-200 py-12 bg-white mt-12">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <ShieldCheck className="w-5 h-5" />
            <span className="font-bold">Mycreditscore</span>
          </div>
          <p className="text-sm text-gray-400 text-center">
            This tool provides an AI-based assessment for informational purposes only. 
            Final credit decisions should be made by regulated financial institutions.
          </p>
        </div>
      </footer>
    </div>
  );
}
