import React, { useState, useRef } from 'react';
import { ScriptTone, Platform, VideoFile } from './types';
import { fileToBase64, validateFile } from './utils/fileUtils';
import { generateScriptFromVideo } from './services/geminiService';
import { Loader } from './components/Loader';
import ReactMarkdown from 'react-markdown';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<VideoFile | null>(null);
  const [tone, setTone] = useState<ScriptTone>(ScriptTone.PROFESSIONAL);
  const [platform, setPlatform] = useState<Platform>(Platform.TIKTOK);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedScript, setGeneratedScript] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset previous states
    setError(null);
    setGeneratedScript(null);

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const previewUrl = URL.createObjectURL(file);
      // We convert to base64 immediately to have it ready, 
      // ensuring UI feels responsive while "processing" the file upload internally.
      const base64Data = await fileToBase64(file);
      
      setVideoFile({
        file,
        previewUrl,
        base64Data
      });
    } catch (err) {
      setError("Failed to process video file.");
    }
  };

  const handleGenerate = async () => {
    if (!videoFile || !videoFile.base64Data) {
      setError("Please upload a video first. / 请先上传视频。");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const result = await generateScriptFromVideo(
        videoFile.base64Data,
        videoFile.file.type,
        tone,
        platform
      );
      setGeneratedScript(result);
    } catch (err) {
      setError("Analysis failed. Please try a shorter video or check your connection. / 分析失败，请重试。");
    } finally {
      setIsGenerating(false);
    }
  };

  const clearVideo = () => {
    if (videoFile?.previewUrl) {
      URL.revokeObjectURL(videoFile.previewUrl);
    }
    setVideoFile(null);
    setGeneratedScript(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-white">
              V
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
              VideoViral <span className="text-slate-500 text-sm font-normal ml-2">| 视频分析助手</span>
            </h1>
          </div>
          <a href="https://ai.google.dev" target="_blank" rel="noreferrer" className="text-xs font-medium text-slate-400 hover:text-indigo-400 transition-colors">
            Powered by Gemini 2.5
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Intro Section */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3 text-white">
            AI Video Script Generator <br/>
            <span className="text-indigo-400 text-2xl md:text-3xl mt-2 block">视频爆款口播生成器</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-base mt-4">
            Upload your footage. AI analyzes the visuals and writes bilingual scripts for TikTok, Douyin, and Shorts.
            <br/>
            <span className="text-slate-500 text-sm">上传视频，AI自动分析画面并生成中英文对照的爆款口播脚本。</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* LEFT COLUMN: Input & Controls */}
          <div className="space-y-6">
            
            {/* 1. Video Upload Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-semibold mb-4 flex items-center text-slate-200">
                <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs mr-2 text-indigo-400">1</span>
                Upload Footage / 上传视频
              </h3>
              
              {!videoFile ? (
                <div 
                  className="border-2 border-dashed border-slate-700 rounded-xl p-8 hover:border-indigo-500/50 hover:bg-slate-800/50 transition-all cursor-pointer group text-center"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="video/mp4,video/webm,video/quicktime"
                  />
                  <div className="w-16 h-16 bg-slate-800 rounded-full mx-auto flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <p className="text-slate-300 font-medium mb-1">Click to upload video</p>
                  <p className="text-slate-500 text-sm">点击上传 (MP4, WebM, MOV - Max 20MB)</p>
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden bg-black aspect-video border border-slate-700 shadow-inner">
                  <video 
                    src={videoFile.previewUrl} 
                    controls 
                    className="w-full h-full object-contain"
                  />
                  <button 
                    onClick={clearVideo}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-red-600/80 text-white p-2 rounded-full backdrop-blur transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              )}
              {error && (
                <div className="mt-4 p-3 bg-red-900/20 border border-red-800/50 rounded-lg text-red-400 text-sm flex items-center">
                   <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                   {error}
                </div>
              )}
            </div>

            {/* 2. Configuration Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
               <h3 className="text-lg font-semibold mb-4 flex items-center text-slate-200">
                <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs mr-2 text-indigo-400">2</span>
                Strategy / 策略设置
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Platform / 平台</label>
                  <select 
                    value={platform} 
                    onChange={(e) => setPlatform(e.target.value as Platform)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  >
                    {Object.values(Platform).map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Tone / 风格</label>
                  <select 
                    value={tone} 
                    onChange={(e) => setTone(e.target.value as ScriptTone)}
                     className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  >
                     {Object.values(ScriptTone).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={handleGenerate}
                  disabled={!videoFile || isGenerating}
                  className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center transition-all ${
                    !videoFile || isGenerating
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-500/20'
                  }`}
                >
                  {isGenerating ? (
                    <>Processing / 生成中...</>
                  ) : (
                    <>
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                      Generate Script / 生成脚本
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Output */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl min-h-[500px] flex flex-col">
            <h3 className="text-lg font-semibold mb-6 flex items-center text-slate-200 border-b border-slate-800 pb-4">
              <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs mr-2 border border-indigo-500/30">AI</span>
              Result / 分析结果
            </h3>

            <div className="flex-1">
              {isGenerating ? (
                <Loader text="Watching video & Writing script... / 正在观看视频并撰写脚本..." />
              ) : generatedScript ? (
                <div className="prose prose-invert prose-indigo max-w-none">
                  {/* We render Markdown here. Custom styling for better aesthetics */}
                  <ReactMarkdown
                    components={{
                      h2: ({node, ...props}) => <h2 className="text-xl font-bold text-indigo-400 mt-6 mb-3 border-l-4 border-indigo-500 pl-3" {...props} />,
                      ul: ({node, ...props}) => <ul className="list-disc list-outside ml-5 space-y-1 text-slate-300" {...props} />,
                      li: ({node, ...props}) => <li className="text-slate-300" {...props} />,
                      p: ({node, ...props}) => <p className="text-slate-300 leading-relaxed mb-4" {...props} />,
                      strong: ({node, ...props}) => <strong className="text-white font-semibold" {...props} />
                    }}
                  >
                    {generatedScript}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-60">
                   <svg className="w-16 h-16 mb-4 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                   <p className="text-lg font-medium">No script generated yet</p>
                   <p className="text-sm">暂无脚本</p>
                </div>
              )}
            </div>
            
            {generatedScript && (
               <div className="mt-8 pt-6 border-t border-slate-800 flex justify-end">
                 <button 
                  onClick={() => navigator.clipboard.writeText(generatedScript)}
                  className="text-sm font-medium text-slate-400 hover:text-white flex items-center transition-colors"
                >
                   <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                   Copy / 复制内容
                 </button>
               </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;