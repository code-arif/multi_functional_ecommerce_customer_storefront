'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  X,
  Minus,
  Maximize2,
  Send,
  Image as ImageIcon,
  Video,
  ExternalLink,
  ShieldCheck,
  Check,
  CheckCheck,
  Store,
  Paperclip,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import {
  useChatStore,
  ChatAttachment,
  ChatProductContext,
} from '@/store/chat-store';
import { MediaPreviewModal } from './media-preview-modal';

interface ProductChatWidgetProps {
  product: Product;
}

export const ProductChatWidget: React.FC<ProductChatWidgetProps> = ({
  product,
}) => {
  const [mounted, setMounted] = React.useState(false);
  const [inputText, setInputText] = React.useState('');
  const [pendingAttachments, setPendingAttachments] = React.useState<ChatAttachment[]>([]);
  const [previewMedia, setPreviewMedia] = React.useState<ChatAttachment | null>(null);

  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);
  const imageInputRef = React.useRef<HTMLInputElement | null>(null);
  const videoInputRef = React.useRef<HTMLInputElement | null>(null);

  const seller = product.vendor;
  const sellerId = seller.id;

  const {
    conversations,
    activeSellerId,
    isWidgetOpen,
    isWidgetMinimized,
    toggleWidget,
    openWidget,
    closeWidget,
    minimizeWidget,
    maximizeWidget,
    sendMessage,
    markAsRead,
  } = useChatStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const conversation = conversations[sellerId];
  const unreadCount = conversation?.unreadCount || 0;

  // Scroll to bottom on new messages
  React.useEffect(() => {
    if (isWidgetOpen && !isWidgetMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      if (unreadCount > 0) {
        markAsRead(sellerId);
      }
    }
  }, [conversation?.messages, isWidgetOpen, isWidgetMinimized, unreadCount, markAsRead, sellerId]);

  if (!mounted) return null;

  // Handle open widget with seller pre-selected
  const handleOpenWidget = () => {
    openWidget(sellerId);
  };

  // Send current product card into chat
  const handleSendProductContext = () => {
    const productContext: ChatProductContext = {
      id: product.id,
      title: product.title,
      slug: product.slug,
      price: product.price,
      image: product.images[0] || '/images/product/1.jpg',
    };

    sendMessage(sellerId, {
      text: `Hello, I'm interested in this item: ${product.title}`,
      productContext,
    });
  };

  // Handle image file selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    const reader = new FileReader();
    reader.onload = (event) => {
      const url = event.target?.result as string;
      setPendingAttachments((prev) => [
        ...prev,
        {
          type: 'image',
          url,
          name: file.name,
          size: `${Math.round(file.size / 1024)} KB`,
        },
      ]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Handle video file selection
  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    // For videos, create an Object URL for instantaneous playback
    const url = URL.createObjectURL(file);
    setPendingAttachments((prev) => [
      ...prev,
      {
        type: 'video',
        url,
        name: file.name,
        size: `${Math.round(file.size / 1024)} KB`,
      },
    ]);
    e.target.value = '';
  };

  // Remove pending attachment
  const handleRemovePendingAttachment = (index: number) => {
    setPendingAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  // Submit message
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && pendingAttachments.length === 0) return;

    sendMessage(sellerId, {
      text: inputText.trim() || undefined,
      attachments: pendingAttachments.length > 0 ? pendingAttachments : undefined,
    });

    setInputText('');
    setPendingAttachments([]);
  };

  // Send quick question chip
  const handleQuickQuestion = (question: string) => {
    sendMessage(sellerId, {
      text: question,
    });
  };

  return (
    <>
      {/* 1. Collapsed Trigger Floating Pill */}
      {!isWidgetOpen && (
        <aside
          aria-label="Seller Chat Widget"
          className="fixed bottom-5 right-5 z-40 animate-fadeIn"
        >
          <button
            type="button"
            onClick={handleOpenWidget}
            className="group relative flex items-center gap-3 bg-dark hover:bg-primary text-white pl-3.5 pr-4 py-2.5 shadow-2xl transition-all duration-300 border-2 border-surface hover:scale-[1.02]"
          >
            {/* Seller Logo or Chat Icon */}
            <div className="relative w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 overflow-hidden border border-white/20">
              {seller.logo ? (
                <img
                  src={seller.logo}
                  alt={seller.name}
                  className="w-full h-full object-contain p-0.5"
                />
              ) : (
                <Store size={16} />
              )}
              {/* Online pulse */}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-dark" />
            </div>

            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider block">
                  Chat with Seller
                </span>
                <span className="text-[10px] text-accent font-semibold">• Online</span>
              </div>
              <span className="text-[11px] text-white/70 block truncate max-w-[150px]">
                {seller.name}
              </span>
            </div>

            {/* Unread badge */}
            {unreadCount > 0 && (
              <span className="absolute -top-2 -left-2 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-md animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>
        </aside>
      )}

      {/* 2. Minimized Bar State */}
      {isWidgetOpen && isWidgetMinimized && (
        <aside
          aria-label="Seller Chat Widget"
          className="fixed bottom-0 right-5 z-40 animate-fadeIn"
        >
          <div className="bg-dark text-white px-4 py-3 flex items-center justify-between gap-4 w-72 shadow-2xl border-t-2 border-primary">
            <div
              onClick={maximizeWidget}
              className="flex items-center gap-2 cursor-pointer flex-1 truncate"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-xs font-bold truncate">Chat: {seller.name}</span>
              {unreadCount > 0 && (
                <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {unreadCount}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={maximizeWidget}
                title="Expand Chat"
                className="p-1 hover:text-accent transition-colors"
              >
                <Maximize2 size={14} />
              </button>
              <button
                type="button"
                onClick={closeWidget}
                title="Close Chat"
                className="p-1 hover:text-primary transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* 3. Fully Expanded Bot / Chat Interface */}
      {isWidgetOpen && !isWidgetMinimized && (
        <section
          aria-label="Seller Live Chat Window"
          className="fixed bottom-4 right-4 sm:right-6 z-40 w-[360px] sm:w-[410px] h-[550px] max-h-[85vh] bg-surface flex flex-col shadow-2xl border border-surface-border rounded-t-sm overflow-hidden animate-fadeIn"
        >
          {/* Header */}
          <div className="bg-dark text-white px-4 py-3 flex items-center justify-between border-b-2 border-primary shrink-0">
            <div className="flex items-center gap-2.5 truncate">
              <div className="relative w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0 overflow-hidden border border-white/20">
                {seller.logo ? (
                  <img
                    src={seller.logo}
                    alt={seller.name}
                    className="w-full h-full object-contain p-0.5"
                  />
                ) : (
                  <Store size={15} />
                )}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-dark" />
              </div>

              <div className="truncate">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-white truncate">{seller.name}</span>
                  {seller.verified && (
                    <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-white/60">
                  <span className="text-emerald-400 font-medium">Online</span>
                  <span>•</span>
                  <span>{conversation?.responseTime || 'Replies fast'}</span>
                </div>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-1.5 text-white/80 shrink-0">
              <Link
                href="/my-account?tab=messages"
                title="Open in My Account Messages Tab"
                className="p-1 hover:text-white transition-colors hover:bg-white/10 rounded"
              >
                <ExternalLink size={14} />
              </Link>
              <button
                type="button"
                onClick={minimizeWidget}
                title="Minimize Chat"
                className="p-1 hover:text-white transition-colors hover:bg-white/10 rounded"
              >
                <Minus size={15} />
              </button>
              <button
                type="button"
                onClick={closeWidget}
                title="Close Chat"
                className="p-1 hover:text-primary transition-colors hover:bg-white/10 rounded"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Product Context Ribbon */}
          <div className="bg-surface-gray px-3.5 py-2.5 border-b border-surface-border flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 truncate">
              <img
                src={product.images[0] || '/images/product/1.jpg'}
                alt={product.title}
                className="w-10 h-10 object-contain bg-surface border border-surface-border shrink-0 p-0.5"
              />
              <div className="truncate">
                <span className="text-xs font-semibold text-dark block truncate">
                  {product.title}
                </span>
                <span className="text-xs font-bold text-primary">
                  {formatPrice(product.price)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSendProductContext}
              className="sqr-btn-outline !px-2.5 !py-1 text-[10px] shrink-0 font-bold whitespace-nowrap"
              title="Send this product link to seller"
            >
              Send Link
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs bg-surface-light/40">
            {/* Security Notice */}
            <div className="text-center my-2">
              <span className="inline-block px-3 py-1 bg-surface-gray border border-surface-border rounded text-[10px] text-dark-light">
                Encrypted Real-Time Chat with {seller.name}
              </span>
            </div>

            {conversation?.messages.map((msg) => {
              const isUser = msg.sender === 'user';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-end gap-1.5 max-w-[85%]">
                    {!isUser && (
                      <div className="w-6 h-6 rounded-full bg-dark text-white flex items-center justify-center text-[10px] font-bold shrink-0 mb-1 overflow-hidden border border-surface-border">
                        {seller.logo ? (
                          <img
                            src={seller.logo}
                            alt=""
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          seller.name.charAt(0)
                        )}
                      </div>
                    )}

                    <div
                      className={`p-3 rounded-md shadow-xs space-y-2 ${
                        isUser
                          ? 'bg-primary text-white rounded-br-none'
                          : 'bg-surface border border-surface-border text-dark rounded-bl-none'
                      }`}
                    >
                      {/* Product Preview Card inside Message */}
                      {msg.productContext && (
                        <div
                          className={`p-2 rounded border flex items-center gap-2 mb-1.5 ${
                            isUser
                              ? 'bg-black/15 border-white/20 text-white'
                              : 'bg-surface-gray border-surface-border text-dark'
                          }`}
                        >
                          <img
                            src={msg.productContext.image}
                            alt={msg.productContext.title}
                            className="w-9 h-9 object-contain bg-white rounded shrink-0 p-0.5"
                          />
                          <div className="truncate">
                            <span className="block text-[11px] font-semibold truncate max-w-[170px]">
                              {msg.productContext.title}
                            </span>
                            <span className="text-[10px] font-bold opacity-90">
                              {formatPrice(msg.productContext.price)}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Text */}
                      {msg.text && (
                        <p className="whitespace-pre-wrap leading-relaxed break-words">
                          {msg.text}
                        </p>
                      )}

                      {/* Attachments (Image or Video) */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {msg.attachments.map((att, i) => (
                            <div key={i} className="rounded overflow-hidden">
                              {att.type === 'image' ? (
                                <div
                                  onClick={() => setPreviewMedia(att)}
                                  className="relative group cursor-pointer max-w-[220px] rounded overflow-hidden border border-black/10"
                                >
                                  <img
                                    src={att.url}
                                    alt={att.name || 'Shared image'}
                                    className="w-full max-h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[11px] font-semibold">
                                    Click to View
                                  </div>
                                </div>
                              ) : (
                                <div className="max-w-[240px] rounded overflow-hidden bg-black/80">
                                  <video
                                    src={att.url}
                                    controls
                                    className="w-full max-h-48 rounded"
                                  >
                                    Your browser does not support HTML5 video.
                                  </video>
                                  <div className="p-1.5 flex items-center justify-between text-[10px] text-white/80 bg-black/60">
                                    <span className="truncate max-w-[130px]">{att.name || 'Video'}</span>
                                    <button
                                      type="button"
                                      onClick={() => setPreviewMedia(att)}
                                      className="text-accent underline text-[10px]"
                                    >
                                      Fullscreen
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Timestamp & Status */}
                  <div
                    className={`flex items-center gap-1 mt-1 text-[10px] text-dark-light ${
                      isUser ? 'mr-1' : 'ml-8'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {isUser && (
                      <CheckCheck size={12} className="text-emerald-600" />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {conversation?.isTyping && (
              <div className="flex items-center gap-2 text-dark-light text-[11px] italic">
                <div className="flex gap-1 items-center bg-surface border border-surface-border px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
                  <span
                    className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
                    style={{ animationDelay: '0.3s' }}
                  />
                </div>
                <span>{seller.name} is typing...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick FAQ Suggestion Pills */}
          <div className="bg-surface px-3 py-1.5 border-t border-surface-border flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            <button
              type="button"
              onClick={() => handleQuickQuestion('Is this product currently in stock?')}
              className="text-[10px] whitespace-nowrap px-2 py-1 bg-surface-gray hover:bg-surface-border text-dark rounded transition-colors"
            >
              In stock?
            </button>
            <button
              type="button"
              onClick={() => handleQuickQuestion('What is the shipping estimated time?')}
              className="text-[10px] whitespace-nowrap px-2 py-1 bg-surface-gray hover:bg-surface-border text-dark rounded transition-colors"
            >
              Shipping time?
            </button>
            <button
              type="button"
              onClick={() => handleQuickQuestion('Is there any discount coupon available?')}
              className="text-[10px] whitespace-nowrap px-2 py-1 bg-surface-gray hover:bg-surface-border text-dark rounded transition-colors"
            >
              Any discount?
            </button>
            <button
              type="button"
              onClick={() => handleQuickQuestion('What is your warranty policy?')}
              className="text-[10px] whitespace-nowrap px-2 py-1 bg-surface-gray hover:bg-surface-border text-dark rounded transition-colors"
            >
              Warranty?
            </button>
          </div>

          {/* Pending Attachments Strip */}
          {pendingAttachments.length > 0 && (
            <div className="bg-surface-gray px-3 py-2 border-t border-surface-border flex items-center gap-2 overflow-x-auto shrink-0">
              <span className="text-[10px] font-bold text-dark-light uppercase">
                Ready to send:
              </span>
              {pendingAttachments.map((att, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1.5 bg-surface border border-surface-border pl-2 pr-1 py-1 rounded text-[10px] text-dark shrink-0"
                >
                  {att.type === 'video' ? (
                    <Video size={12} className="text-primary" />
                  ) : (
                    <ImageIcon size={12} className="text-emerald-600" />
                  )}
                  <span className="truncate max-w-[90px]">{att.name || 'Attachment'}</span>
                  <button
                    type="button"
                    onClick={() => handleRemovePendingAttachment(i)}
                    className="p-0.5 hover:text-primary transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Message Input Composer */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-surface border-t border-surface-border flex items-center gap-2 shrink-0"
          >
            {/* Hidden File Inputs */}
            <input
              type="file"
              ref={imageInputRef}
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            <input
              type="file"
              ref={videoInputRef}
              accept="video/*"
              onChange={handleVideoSelect}
              className="hidden"
            />

            {/* Media Upload Buttons */}
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              title="Share Image"
              className="p-2 text-dark-light hover:text-primary hover:bg-surface-gray transition-colors rounded"
            >
              <ImageIcon size={18} />
            </button>

            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              title="Share Video"
              className="p-2 text-dark-light hover:text-primary hover:bg-surface-gray transition-colors rounded"
            >
              <Video size={18} />
            </button>

            {/* Input field */}
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type message to seller..."
              className="flex-1 h-9 px-3 text-xs bg-surface-gray border border-surface-border focus:border-primary focus:outline-none rounded-none text-dark placeholder:text-dark-light"
            />

            {/* Send button */}
            <button
              type="submit"
              disabled={!inputText.trim() && pendingAttachments.length === 0}
              className="sqr-btn !px-3 !py-2 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Send Message"
            >
              <Send size={14} />
            </button>
          </form>
        </section>
      )}

      {/* Lightbox / Video Viewer Modal */}
      <MediaPreviewModal
        attachment={previewMedia}
        onClose={() => setPreviewMedia(null)}
      />
    </>
  );
};
