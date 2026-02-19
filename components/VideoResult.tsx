
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, {useState, useRef} from 'react';
import {AspectRatio} from '../types';
// Import XMarkIcon to fix the "Cannot find name 'X'" error
import {ArrowPathIcon, DownloadIcon, SparklesIcon, FileImageIcon, PlusIcon, SlidersHorizontalIcon, XMarkIcon} from './icons';
// @ts-ignore
import gifshot from 'gifshot';

interface VideoResultProps {
  videoUrl: string;
  onRetry: () => void;
  onNewVideo: () => void;
  onExtend: () => void;
  canExtend: boolean;
  aspectRatio: AspectRatio;
}

const VideoResult: React.FC<VideoResultProps> = ({
  videoUrl,
  onRetry,
  onNewVideo,
  onExtend,
  canExtend,
  aspectRatio,
}) => {
  const isPortrait = aspectRatio === AspectRatio.PORTRAIT;
  const [isConvertingGif, setIsConvertingGif] = useState(false);
  const [conversionProgress, setConversionProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [gifQuality, setGifQuality] = useState(10); // 1-10
  const [gifFps, setGifFps] = useState(10); // 5-20
  const [showGifSettings, setShowGifSettings] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleDownloadGif = async (divisor: number) => {
    if (!videoUrl) return;
    
    setIsConvertingGif(true);
    setConversionProgress(0);
    
    try {
      const video = document.createElement('video');
      video.src = videoUrl;
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = "anonymous";

      await new Promise((resolve) => {
        if (video.readyState >= 1) {
          resolve(null);
        } else {
          video.onloadedmetadata = () => resolve(null);
        }
      });

      const duration = video.duration / divisor;
      const width = isPortrait ? 360 : 640;
      const height = isPortrait ? 640 : 360;
      
      const totalFrames = Math.floor(duration * gifFps);
      const step = (video.duration / divisor) / totalFrames;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      const images: string[] = [];

      for (let i = 0; i < totalFrames; i++) {
        const time = i * step;
        video.currentTime = time;
        
        await new Promise((resolve) => {
           const onSeeked = () => {
             video.removeEventListener('seeked', onSeeked);
             resolve(null);
           };
           video.addEventListener('seeked', onSeeked);
        });
        
        if (ctx) {
          ctx.drawImage(video, 0, 0, width, height);
          images.push(canvas.toDataURL('image/jpeg', gifQuality / 10));
        }
        setConversionProgress(Math.round(((i + 1) / totalFrames) * 50)); // Extraction is 50% of the work
      }

      gifshot.createGIF({
        images: images,
        interval: 1 / gifFps,
        gifWidth: width,
        gifHeight: height,
        numFrames: totalFrames,
        sampleInterval: 11 - gifQuality, // Lower is higher quality
      }, (obj: any) => {
        if (!obj.error) {
          setConversionProgress(100);
          const link = document.createElement('a');
          link.href = obj.image;
          link.download = `veo-studio-${(duration).toFixed(1)}s.gif`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          console.error('GIF generation failed:', obj.error);
          alert('Failed to generate GIF. Try again.');
        }
        setIsConvertingGif(false);
        setConversionProgress(0);
      });

    } catch (error) {
      console.error('Error preparing GIF:', error);
      setIsConvertingGif(false);
      setConversionProgress(0);
      alert('An error occurred while preparing the GIF.');
    }
  };

  const getDurationLabel = (divisor: number) => {
    if (!videoDuration) return divisor === 1 ? '8s' : divisor === 2 ? '4s' : '2s';
    return `${Math.round(videoDuration / divisor)}s`;
  };

  return (
    <div className="w-full relative flex flex-col items-center gap-8 p-12 bg-gray-800/50 rounded-lg border border-gray-700 shadow-2xl overflow-visible">
      <button
        onClick={onNewVideo}
        className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-purple-600/80 hover:bg-purple-600 text-white text-xs font-semibold rounded-lg transition-all active:scale-95 shadow-lg shadow-purple-900/20 z-10"
      >
        <PlusIcon className="w-4 h-4" />
        New Video
      </button>

      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-200">
          Your Creation is Ready!
        </h2>
        <p className="text-sm text-gray-400 mt-1 italic">
          High-fidelity cinematic output generated with Veo 3.1
        </p>
      </div>

      <div 
        className={`w-full ${
          isPortrait ? 'max-w-xs aspect-[9/16]' : 'max-w-2xl aspect-video'
        } rounded-lg overflow-hidden bg-black shadow-[0_0_50px_rgba(79,70,229,0.2)] border border-indigo-500/30 transition-all duration-500`}
      >
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          autoPlay
          loop
          className="w-full h-full object-contain"
          onLoadedMetadata={(e) => setVideoDuration(e.currentTarget.duration)}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-all active:scale-95"
          title="Regenerate with same parameters">
          <ArrowPathIcon className="w-5 h-5" />
          Retry
        </button>
        
        <a
          href={videoUrl}
          download="veo-studio-creation.mp4"
          className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-all active:scale-95 shadow-lg shadow-emerald-900/20">
          <DownloadIcon className="w-5 h-5" />
          Download MP4
        </a>

        {/* Improved GIF Download UI */}
        <div className="relative group">
          <div className="flex">
            <button
              disabled={isConvertingGif}
              onClick={() => handleDownloadGif(1)}
              className={`flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-l-lg transition-all active:scale-95 shadow-lg shadow-amber-900/20 disabled:opacity-50 disabled:cursor-wait min-w-[160px] justify-center`}
            >
              {isConvertingGif ? (
                <div className="flex flex-col items-center">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mb-1"></div>
                  <span className="text-[10px]">{conversionProgress}%</span>
                </div>
              ) : (
                <FileImageIcon className="w-5 h-5" />
              )}
              {isConvertingGif ? 'Processing...' : 'Download GIF'}
            </button>
            <button 
              onClick={() => setShowGifSettings(!showGifSettings)}
              className="bg-amber-700 hover:bg-amber-800 px-3 py-3 rounded-r-lg border-l border-amber-500/30 transition-colors"
            >
              <SlidersHorizontalIcon className="w-5 h-5 text-white" />
            </button>
          </div>
          
          {showGifSettings && (
            <div className="absolute bottom-full left-0 mb-4 w-[280px] bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl p-5 z-40 animate-slide-up">
              <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4 flex items-center justify-between">
                GIF Settings
                {/* Use XMarkIcon instead of X to fix the error */}
                <button onClick={() => setShowGifSettings(false)}><XMarkIcon className="w-4 h-4 text-gray-500" /></button>
              </h4>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <label className="text-xs text-gray-400">Quality</label>
                    <span className="text-xs text-amber-500">{gifQuality}/10</span>
                  </div>
                  <input 
                    type="range" min="1" max="10" value={gifQuality} 
                    onChange={(e) => setGifQuality(parseInt(e.target.value))}
                    className="w-full accent-amber-500 h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                
                <div>
                  <div className="flex justify-between mb-1">
                    <label className="text-xs text-gray-400">FPS</label>
                    <span className="text-xs text-amber-500">{gifFps} fps</span>
                  </div>
                  <input 
                    type="range" min="5" max="20" step="1" value={gifFps} 
                    onChange={(e) => setGifFps(parseInt(e.target.value))}
                    className="w-full accent-amber-500 h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="pt-2 border-t border-gray-800">
                  <label className="text-[10px] text-gray-500 uppercase tracking-tighter mb-2 block">Quick Duration</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 4].map(divisor => (
                      <button 
                        key={divisor}
                        onClick={() => { handleDownloadGif(divisor); setShowGifSettings(false); }}
                        className="bg-gray-800 hover:bg-amber-600/30 border border-gray-700 hover:border-amber-500/50 rounded-lg py-2 text-[10px] text-gray-300 transition-all"
                      >
                        {getDurationLabel(divisor)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {canExtend ? (
          <button
            onClick={onExtend}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-all active:scale-95 shadow-lg shadow-indigo-900/20"
            title="Extend this video by 7 seconds">
            <SparklesIcon className="w-5 h-5" />
            Extend
          </button>
        ) : (
          <button
            disabled
            className="flex items-center gap-2 px-6 py-3 bg-gray-700/50 text-gray-500 font-semibold rounded-lg cursor-not-allowed opacity-60 border border-gray-700"
            title="1080p/4k videos can't be extended">
            <SparklesIcon className="w-5 h-5" />
            Extend
          </button>
        )}
      </div>
    </div>
  );
};

export default VideoResult;
