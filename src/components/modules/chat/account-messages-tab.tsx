'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Search,
  Store,
  ShieldCheck,
  Send,
  Image as ImageIcon,
  Video,
  X,
  ExternalLink,
  Trash2,
  CheckCheck,
  MessageSquare,
  ArrowLeft,
  Paperclip,
  Clock,
  Sparkles,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import {
  useChatStore,
  ChatAttachment,
  ChatProductContext,
} from '@/store/chat-store';
import { MediaPreviewModal } from './media-preview-modal';
import Swal, { confirmAlert, notifyAlert } from '@/lib/sweetalert';

export const AccountMessagesTab: React.FC = () => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [inputText, setInputText] = React.useState('');
  const [pendingAttachments, setPendingAttachments] = React.useState<ChatAttachment[]>([]);
  const [previewMedia, setPreviewMedia] = React.useState<ChatAttachment | null>(null);
  const [mobileView, setMobileView] = React.useState<'list' | 'chat'>('list');

  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);
  const imageInputRef = React.useRef<HTMLInputElement | null>(null);
  const videoInputRef = React.useRef<HTMLInputElement | null>(null);

  const {
    conversations,
    activeSellerId,
    setActiveSellerId,
    sendMessage,
    markAsRead,
    deleteConversation,
  } = useChatStore();

  const conversationList = Object.values(conversations);

  // Filter conversations by search term
  const filteredConversations = conversationList.filter((conv) => {
    const q = searchQuery.toLowerCase();
    const matchName = conv.sellerName.toLowerCase().includes(q);
    const matchMsg = conv.messages.some((m) => m.text?.toLowerCase().includes(q));
    return matchName || matchMsg;
  });

  // Active conversation
  const currentConv = activeSellerId ? conversations[activeSellerId] : null;

  // Mark as read and scroll down when active conversation changes or new messages arrive
  React.useEffect(() => {
    if (activeSellerId && currentConv && currentConv.unreadCount > 0) {
      markAsRead(activeSellerId);
    }
  }, [activeSellerId, currentConv?.unreadCount, markAsRead]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentConv?.messages]);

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

  const handleRemovePendingAttachment = (index: number) => {
    setPendingAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  // Submit message
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeSellerId) return;
    if (!inputText.trim() && pendingAttachments.length === 0) return;

    sendMessage(activeSellerId, {
      text: inputText.trim() || undefined,
      attachments: pendingAttachments.length > 0 ? pendingAttachments : undefined,
    });

    setInputText('');
    setPendingAttachments([]);
  };

  // Delete conversation confirmation
  const handleDeleteChat = async () => {
    if (!currentConv) return;
    const result = await confirmAlert({
      title: 'Delete Conversation?',
      text: `Do you want to permanently delete your chat history with "${currentConv.sellerName}"?`,
      confirmText: 'Yes, Delete',
      cancelText: 'Cancel',
      icon: 'warning',
    });

    if (result.isConfirmed) {
      deleteConversation(currentConv.sellerId);
      notifyAlert({
        title: 'Conversation Deleted',
        text: 'The conversation has been removed.',
        icon: 'success',
      });
      setMobileView('list');
    }
  };

  // Quick media samples for instant testing
  const handleAttachDemoMedia = (type: 'image' | 'video') => {
    if (type === 'image') {
      setPendingAttachments((prev) => [
        ...prev,
        {
          type: 'image',
          url: '/images/product/2.jpg',
          name: 'product-inquiry-screenshot.jpg',
          size: '340 KB',
        },
      ]);
    } else {
      setPendingAttachments((prev) => [
        ...prev,
        {
          type: 'video',
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          name: 'unboxing-demo-clip.mp4',
          size: '1.8 MB',
        },
      ]);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-surface-border gap-2">
        <div>
          <h2 className="text-base font-bold uppercase tracking-wider text-dark">
            Seller Chat & Inquiries
          </h2>
          <p className="text-xs text-dark-light mt-0.5">
            Direct real-time conversations with verified marketplace stores. Share images, videos, and product questions.
          </p>
        </div>

        {currentConv && (
          <button
            type="button"
            onClick={handleDeleteChat}
            className="text-xs text-dark-muted hover:text-primary flex items-center gap-1.5 transition-colors self-end sm:self-auto"
            title="Delete this chat history"
          >
            <Trash2 size={13} />
            <span>Delete Chat</span>
          </button>
        )}
      </div>

      {/* Main Split Chat Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 border border-surface-border bg-surface shadow-xs rounded-none overflow-hidden min-h-[560px]">
        {/* Left Column: Conversations List */}
        <div
          className={`md:col-span-5 lg:col-span-4 border-r border-surface-border bg-surface-gray/60 flex flex-col ${
            mobileView === 'chat' ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Search Bar */}
          <div className="p-3 border-b border-surface-border bg-surface">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-light"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sellers or messages..."
                className="w-full h-8 pl-8 pr-3 text-xs bg-surface-gray border border-surface-border focus:border-primary focus:outline-none placeholder:text-dark-light"
              />
            </div>
          </div>

          {/* Conversations Thread List */}
          <div className="flex-1 overflow-y-auto divide-y divide-surface-border">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-dark-light">
                <MessageSquare size={28} className="mx-auto mb-2 text-dark-light opacity-60" />
                <p>No conversations found.</p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isActive = conv.sellerId === activeSellerId;
                const lastMsg = conv.messages[conv.messages.length - 1];

                return (
                  <div
                    key={conv.sellerId}
                    onClick={() => {
                      setActiveSellerId(conv.sellerId);
                      setMobileView('chat');
                    }}
                    className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors relative ${
                      isActive
                        ? 'bg-surface border-l-4 border-primary shadow-xs'
                        : 'hover:bg-surface/80'
                    }`}
                  >
                    {/* Store Logo with Online Indicator */}
                    <div className="relative w-10 h-10 rounded-full bg-white border border-surface-border flex items-center justify-center shrink-0 overflow-hidden">
                      {conv.sellerLogo ? (
                        <img
                          src={conv.sellerLogo}
                          alt={conv.sellerName}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <Store size={18} className="text-dark-light" />
                      )}
                      {conv.isOnline && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white" />
                      )}
                    </div>

                    {/* Preview details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-dark truncate">
                          {conv.sellerName}
                        </span>
                        <span className="text-[10px] text-dark-light shrink-0 ml-1">
                          {conv.lastUpdated}
                        </span>
                      </div>

                      <p className="text-[11px] text-dark-muted truncate">
                        {lastMsg ? (
                          <>
                            {lastMsg.sender === 'user' && <span className="font-semibold">You: </span>}
                            {lastMsg.text || (lastMsg.attachments?.[0]?.type === 'video' ? '📹 Shared video' : '📷 Shared photo')}
                          </>
                        ) : (
                          'No messages yet'
                        )}
                      </p>
                    </div>

                    {/* Unread badge */}
                    {conv.unreadCount > 0 && (
                      <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Active Chat Area */}
        <div
          className={`md:col-span-7 lg:col-span-8 flex flex-col bg-surface ${
            mobileView === 'list' ? 'hidden md:flex' : 'flex'
          }`}
        >
          {currentConv ? (
            <>
              {/* Chat Header */}
              <div className="p-3.5 border-b border-surface-border bg-surface-gray/50 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 truncate">
                  {/* Mobile Back Button */}
                  <button
                    type="button"
                    onClick={() => setMobileView('list')}
                    className="md:hidden p-1 text-dark-light hover:text-dark"
                  >
                    <ArrowLeft size={16} />
                  </button>

                  <div className="relative w-9 h-9 rounded-full bg-white border border-surface-border flex items-center justify-center shrink-0 overflow-hidden">
                    {currentConv.sellerLogo ? (
                      <img
                        src={currentConv.sellerLogo}
                        alt={currentConv.sellerName}
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <Store size={18} className="text-dark-light" />
                    )}
                    {currentConv.isOnline && (
                      <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
                    )}
                  </div>

                  <div className="truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-dark truncate">
                        {currentConv.sellerName}
                      </span>
                      <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-dark-light">
                      <span className="text-emerald-600 font-medium">Online</span>
                      <span>•</span>
                      <span>{currentConv.responseTime}</span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/vendors/${currentConv.sellerSlug}`}
                  className="sqr-btn-outline !px-2.5 !py-1 text-[10px] shrink-0 inline-flex items-center gap-1 font-semibold"
                >
                  <Store size={11} />
                  <span>Visit Storefront</span>
                </Link>
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs bg-surface-light/30 min-h-[340px]">
                {currentConv.messages.map((msg) => {
                  const isUser = msg.sender === 'user';

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-end gap-2 max-w-[80%]">
                        {!isUser && (
                          <div className="w-7 h-7 rounded-full bg-dark text-white flex items-center justify-center text-[11px] font-bold shrink-0 mb-1 overflow-hidden border border-surface-border">
                            {currentConv.sellerLogo ? (
                              <img
                                src={currentConv.sellerLogo}
                                alt=""
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              currentConv.sellerName.charAt(0)
                            )}
                          </div>
                        )}

                        <div
                          className={`p-3.5 rounded-sm shadow-xs space-y-2.5 ${
                            isUser
                              ? 'bg-primary text-white'
                              : 'bg-surface border border-surface-border text-dark'
                          }`}
                        >
                          {/* Product Card attachment */}
                          {msg.productContext && (
                            <Link
                              href={`/products/${msg.productContext.slug}`}
                              className={`p-2.5 rounded border flex items-center gap-3 transition-colors ${
                                isUser
                                  ? 'bg-black/15 border-white/20 text-white hover:bg-black/25'
                                  : 'bg-surface-gray border-surface-border text-dark hover:border-primary'
                              }`}
                            >
                              <img
                                src={msg.productContext.image}
                                alt={msg.productContext.title}
                                className="w-12 h-12 object-contain bg-white rounded shrink-0 p-1"
                              />
                              <div className="truncate">
                                <span className="block text-xs font-bold truncate max-w-[200px]">
                                  {msg.productContext.title}
                                </span>
                                <span className="text-xs font-extrabold opacity-95">
                                  {formatPrice(msg.productContext.price)}
                                </span>
                                <span className="text-[10px] opacity-75 block mt-0.5">
                                  Click to view product details →
                                </span>
                              </div>
                            </Link>
                          )}

                          {/* Message Text */}
                          {msg.text && (
                            <p className="whitespace-pre-wrap leading-relaxed break-words">
                              {msg.text}
                            </p>
                          )}

                          {/* Attachments (Image or Video) */}
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="space-y-2.5 pt-1">
                              {msg.attachments.map((att, i) => (
                                <div key={i} className="rounded overflow-hidden">
                                  {att.type === 'image' ? (
                                    <div
                                      onClick={() => setPreviewMedia(att)}
                                      className="relative group cursor-pointer max-w-[280px] rounded overflow-hidden border border-black/10"
                                    >
                                      <img
                                        src={att.url}
                                        alt={att.name || 'Shared image'}
                                        className="w-full max-h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                                      />
                                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                                        <ExternalLink size={14} />
                                        <span>Click to Zoom</span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="max-w-[320px] rounded overflow-hidden bg-black">
                                      <video
                                        src={att.url}
                                        controls
                                        className="w-full max-h-56 rounded"
                                      >
                                        Your browser does not support video playback.
                                      </video>
                                      <div className="p-2 flex items-center justify-between text-xs text-white/80 bg-black/80">
                                        <span className="truncate max-w-[180px]">
                                          {att.name || 'Shared Video'}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => setPreviewMedia(att)}
                                          className="text-accent underline text-[11px]"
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
                          isUser ? 'mr-1' : 'ml-9'
                        }`}
                      >
                        <span>{msg.timestamp}</span>
                        {isUser && <CheckCheck size={13} className="text-emerald-600" />}
                      </div>
                    </div>
                  );
                })}

                {/* Typing Indicator */}
                {currentConv.isTyping && (
                  <div className="flex items-center gap-2 text-dark-light text-xs italic">
                    <div className="flex gap-1 items-center bg-surface border border-surface-border px-3 py-1.5 rounded-full">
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
                    <span>{currentConv.sellerName} is typing a reply...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Pending Attachments Strip */}
              {pendingAttachments.length > 0 && (
                <div className="bg-surface-gray px-4 py-2 border-t border-surface-border flex items-center gap-2.5 overflow-x-auto shrink-0">
                  <span className="text-[10px] font-bold text-dark-light uppercase">
                    Attachments to send:
                  </span>
                  {pendingAttachments.map((att, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 bg-surface border border-surface-border pl-2 pr-1.5 py-1 text-xs text-dark shrink-0"
                    >
                      {att.type === 'video' ? (
                        <Video size={13} className="text-primary" />
                      ) : (
                        <ImageIcon size={13} className="text-emerald-600" />
                      )}
                      <span className="truncate max-w-[130px]">{att.name || 'Media'}</span>
                      <button
                        type="button"
                        onClick={() => handleRemovePendingAttachment(i)}
                        className="p-0.5 hover:text-primary transition-colors"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Sample Media & FAQ helper */}
              <div className="bg-surface-gray/50 px-4 py-1.5 border-t border-surface-border flex items-center justify-between text-[11px] text-dark-light shrink-0">
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline">Quick Test:</span>
                  <button
                    type="button"
                    onClick={() => handleAttachDemoMedia('image')}
                    className="hover:text-primary underline flex items-center gap-1"
                  >
                    <ImageIcon size={12} />
                    <span>+ Demo Photo</span>
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => handleAttachDemoMedia('video')}
                    className="hover:text-primary underline flex items-center gap-1"
                  >
                    <Video size={12} />
                    <span>+ Demo Video</span>
                  </button>
                </div>

                <span className="text-[10px]">Press Enter to send</span>
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSendMessage}
                className="p-3.5 bg-surface border-t border-surface-border flex items-center gap-2.5 shrink-0"
              >
                {/* Hidden File Pickers */}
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

                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  title="Share Image"
                  className="p-2 text-dark-light hover:text-primary hover:bg-surface-gray transition-colors rounded"
                >
                  <ImageIcon size={19} />
                </button>

                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  title="Share Video"
                  className="p-2 text-dark-light hover:text-primary hover:bg-surface-gray transition-colors rounded"
                >
                  <Video size={19} />
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Write a message to ${currentConv.sellerName}...`}
                  className="flex-1 h-10 px-3 text-xs bg-surface-gray border border-surface-border focus:border-primary focus:outline-none rounded-none text-dark"
                />

                <button
                  type="submit"
                  disabled={!inputText.trim() && pendingAttachments.length === 0}
                  className="sqr-btn !px-4 !py-2.5 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  <span>Send</span>
                  <Send size={13} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-dark-light">
              <MessageSquare size={36} className="text-dark-light/40 mb-3" />
              <h3 className="text-sm font-bold uppercase tracking-wide text-dark">
                No Conversation Selected
              </h3>
              <p className="text-xs text-dark-light max-w-sm mt-1">
                Choose a store from the list on the left to review your chat history or send a direct question to the seller.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox / Video Viewer Modal */}
      <MediaPreviewModal
        attachment={previewMedia}
        onClose={() => setPreviewMedia(null)}
      />
    </div>
  );
};
