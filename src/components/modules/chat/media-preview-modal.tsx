'use client';

import * as React from 'react';
import { X, Download, Play, ZoomIn, ZoomOut } from 'lucide-react';
import { ChatAttachment } from '@/store/chat-store';

interface MediaPreviewModalProps {
  attachment: ChatAttachment | null;
  onClose: () => void;
}

export const MediaPreviewModal: React.FC<MediaPreviewModalProps> = ({
  attachment,
  onClose,
}) => {
  const [zoomLevel, setZoomLevel] = React.useState(1);

  React.useEffect(() => {
    setZoomLevel(1);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (attachment) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [attachment, onClose]);

  if (!attachment) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[110000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl max-h-[90vh] bg-dark rounded-lg overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-dark-muted/40 border-b border-surface-border/20 text-white">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold tracking-wider text-accent">
              {attachment.type === 'video' ? 'Video Player' : 'Image Viewer'}
            </span>
            {attachment.name && (
              <span className="text-xs text-dark-light truncate max-w-xs">
                • {attachment.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {attachment.type === 'image' && (
              <>
                <button
                  type="button"
                  title="Zoom Out"
                  onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                  className="p-1.5 hover:bg-white/10 rounded transition-colors text-white/80 hover:text-white"
                >
                  <ZoomOut size={16} />
                </button>
                <span className="text-[11px] text-white/60 font-mono w-10 text-center">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  title="Zoom In"
                  onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                  className="p-1.5 hover:bg-white/10 rounded transition-colors text-white/80 hover:text-white"
                >
                  <ZoomIn size={16} />
                </button>
              </>
            )}

            <a
              href={attachment.url}
              download={attachment.name || 'chat-attachment'}
              target="_blank"
              rel="noreferrer"
              className="p-1.5 hover:bg-white/10 rounded transition-colors text-white/80 hover:text-white"
              title="Download file"
            >
              <Download size={16} />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-white/10 rounded transition-colors text-white/80 hover:text-white ml-2"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 flex items-center justify-center overflow-auto max-h-[calc(90vh-60px)] min-w-[320px] min-h-[240px]">
          {attachment.type === 'image' ? (
            <img
              src={attachment.url}
              alt={attachment.name || 'Chat attachment preview'}
              style={{ transform: `scale(${zoomLevel})` }}
              className="max-h-[75vh] max-w-full object-contain transition-transform duration-200 select-none"
            />
          ) : (
            <div className="w-full max-w-2xl">
              <video
                src={attachment.url}
                controls
                autoPlay
                className="w-full max-h-[70vh] rounded bg-black"
              >
                Your browser does not support HTML5 video.
              </video>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
