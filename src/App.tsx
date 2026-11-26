import React, { useState, useEffect } from 'react';
import { 
  Share2, 
  AlertCircle, 
  CheckCircle2, 
  Download, 
  Copy, 
  Phone, 
  User, 
  MessageSquare, 
  Info, 
  ExternalLink,
  Sparkles,
  ClipboardCheck
} from 'lucide-react';

interface ShareDiagnostics {
  isSecureContext: boolean;
  hasNavigatorShare: boolean;
  hasCanShare: boolean;
  canShareFiles: boolean;
  tested: boolean;
}

export default function App() {
  const [recipientName, setRecipientName] = useState<string>('Rahul Sharma');
  const [whatsappNumber, setWhatsappNumber] = useState<string>('+91 84311 57922');
  const [message, setMessage] = useState<string>(
    'Hi Rahul Sharma, hope you are doing well! Please have a look at this information.'
  );

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info' | 'warning';
    text: string;
  } | null>(null);

  const [diagnostics, setDiagnostics] = useState<ShareDiagnostics>({
    isSecureContext: true,
    hasNavigatorShare: false,
    hasCanShare: false,
    canShareFiles: false,
    tested: false,
  });

  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [imageCopied, setImageCopied] = useState<boolean>(false);

  const posterPath = '/campaign-poster.png';
  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, '');

  // Check Web Share API capabilities on mount
  useEffect(() => {
    async function checkCapabilities() {
      const isSecure = typeof window !== 'undefined' ? window.isSecureContext : false;
      const hasShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
      const hasCanShare = typeof navigator !== 'undefined' && typeof navigator.canShare === 'function';
      let filesSupported = false;

      if (hasCanShare) {
        try {
          const testBlob = new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], { type: 'image/png' });
          const testFile = new File([testBlob], 'test.png', { type: 'image/png' });
          filesSupported = navigator.canShare({ files: [testFile] });
        } catch (e) {
          filesSupported = false;
        }
      }

      setDiagnostics({
        isSecureContext: isSecure,
        hasNavigatorShare: hasShare,
        hasCanShare: hasCanShare,
        canShareFiles: filesSupported,
        tested: true,
      });
    }

    checkCapabilities();
  }, []);

  const handleResetMessage = () => {
    setMessage(`Hi ${recipientName.trim() || 'there'}, hope you are doing well! Please have a look at this information.`);
  };

  /**
   * Solution 2: Copy Poster Image to Clipboard & Open Direct WhatsApp Chat
   */
  const handleCopyImageAndOpenWhatsApp = async () => {
    setIsProcessing(true);
    setStatusMessage(null);

    try {
      // 1. Fetch poster blob
      const response = await fetch(posterPath);
      if (!response.ok) {
        throw new Error('Could not load campaign poster.');
      }
      const blob = await response.blob();

      // 2. Copy image to system clipboard
      let didCopy = false;
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined' && navigator.clipboard.write) {
        try {
          const item = new ClipboardItem({ [blob.type || 'image/png']: blob });
          await navigator.clipboard.write([item]);
          didCopy = true;
          setImageCopied(true);
          setTimeout(() => setImageCopied(false), 4000);
        } catch (clipErr) {
          console.warn('Image clipboard write failed:', clipErr);
        }
      }

      // 3. Prepare direct WhatsApp link for Rahul Sharma
      const fullMessage = `${message}\n\n🖼️ Poster Link: ${window.location.origin}${posterPath}`;
      const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(fullMessage)}`;

      setStatusMessage({
        type: 'success',
        text: didCopy
          ? `📋 Poster copied to clipboard! Opening WhatsApp chat with ${recipientName}... Simply tap "Paste" in the chat box to send the poster.`
          : `Opening WhatsApp chat with ${recipientName}...`,
      });

      // 4. Redirect directly to WhatsApp chat (bypasses popup blockers)
      setTimeout(() => {
        window.location.href = waUrl;
      }, 500);

    } catch (err: any) {
      console.error(err);
      setStatusMessage({
        type: 'error',
        text: err.message || 'An error occurred while preparing WhatsApp chat.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Fallback 1: Native Share Sheet (File Only so WhatsApp always appears)
   */
  const handleNativeShare = async () => {
    setIsProcessing(true);
    setStatusMessage(null);

    try {
      if (!navigator.share) {
        throw new Error('Web Share API is not supported on this browser.');
      }

      const response = await fetch(posterPath);
      const blob = await response.blob();
      const imageFile = new File([blob], 'campaign-poster.png', {
        type: blob.type || 'image/png',
        lastModified: Date.now(),
      });

      // Also copy text to clipboard so user can paste caption
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(message);
        } catch (e) {
          // ignore
        }
      }

      // Share files directly - avoids Android WhatsApp disappearance bug
      await navigator.share({
        files: [imageFile],
      });

      setStatusMessage({
        type: 'success',
        text: 'Native share menu opened! Select WhatsApp and tap the contact to send.',
      });
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setStatusMessage({
          type: 'error',
          text: err.message || 'Share sheet failed.',
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyTextOnly = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch (e) {
      console.error('Copy failed', e);
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-12">
      {/* Top Accent Bar with #580C99 */}
      <div className="h-2 w-full bg-[#580C99]" />

      <main className="max-w-md mx-auto px-4 pt-6 sm:px-6">
        {/* Header */}
        <header className="mb-6">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-[#580C99] border border-purple-100 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            WhatsApp Direct Sharing
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            WhatsApp Image & Message Demo
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Copy the poster to clipboard and launch directly into <strong>{recipientName}</strong>'s chat with zero contact searching.
          </p>
        </header>

        {/* Card: Campaign Poster Image */}
        <section className="mb-5 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Campaign Poster Image
            </h2>
            <span className="text-[11px] font-medium text-[#580C99] bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
              PNG Asset
            </span>
          </div>

          <div className="relative rounded-xl overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center">
            <img
              src={posterPath}
              alt="Campaign Poster Sample"
              className="w-full h-auto max-h-72 object-contain rounded-lg"
              loading="eager"
            />
          </div>
          <p className="text-[11px] text-gray-400 mt-2 text-center">
            This image is copied to your clipboard and attached directly in WhatsApp.
          </p>
        </section>

        {/* Card: Recipient Details */}
        <section className="mb-5 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
            Target Recipient (Auto-Opened)
          </h2>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#580C99]" />
                Recipient Name
              </label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full text-sm font-medium px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#580C99] focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#580C99]" />
                WhatsApp Number
              </label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="e.g. +91 84311 57922"
                className="w-full text-sm font-mono font-medium px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#580C99] focus:bg-white transition"
              />
            </div>
          </div>
        </section>

        {/* Card: Editable Message */}
        <section className="mb-6 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#580C99]" />
              Personalized Message
            </label>
            <button
              type="button"
              onClick={handleResetMessage}
              className="text-[11px] font-medium text-[#580C99] hover:underline"
            >
              Reset Text
            </button>
          </div>

          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full text-sm px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#580C99] focus:bg-white transition resize-none leading-relaxed"
            placeholder="Type your message here..."
          />
        </section>

        {/* PRIMARY ACTION: Solution 2 Copy & Open */}
        <div className="mb-6 space-y-3">
          <button
            type="button"
            onClick={handleCopyImageAndOpenWhatsApp}
            disabled={isProcessing}
            className="w-full flex items-center justify-center gap-2.5 bg-[#580C99] hover:bg-[#450978] active:scale-[0.99] text-white font-semibold text-base py-4 px-6 rounded-2xl shadow-md transition disabled:opacity-60"
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Copying & Opening WhatsApp...
              </>
            ) : (
              <>
                <ClipboardCheck className="w-5 h-5 text-purple-200" />
                Copy Poster & Open WhatsApp Chat
              </>
            )}
          </button>

          {/* Quick Explanatory Helper Box */}
          <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl text-xs text-purple-900 leading-relaxed">
            <p className="font-semibold text-[#580C99] flex items-center gap-1.5 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              How Solution 2 Works:
            </p>
            <ol className="list-decimal list-inside space-y-0.5 text-gray-700">
              <li>Copies the campaign poster to your phone's clipboard.</li>
              <li>Opens <strong>{recipientName}</strong>'s WhatsApp chat directly with your message.</li>
              <li>Tap the chat input and select <strong>"Paste"</strong> to send the full image file!</li>
            </ol>
          </div>
        </div>

        {/* Status Notification */}
        {statusMessage && (
          <div
            className={`mb-5 p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
              statusMessage.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-900'
                : statusMessage.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-blue-50 border-blue-200 text-blue-900'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
            ) : statusMessage.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p className="leading-relaxed">{statusMessage.text}</p>
            </div>
          </div>
        )}

        {/* Alternative Sharing Methods */}
        <section className="mb-6 border-t border-gray-100 pt-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 text-center">
            Alternative Sharing Options
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2.5">
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex items-center justify-center gap-2 px-3 py-2.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-xl text-xs font-medium text-gray-800 transition"
            >
              <Share2 className="w-4 h-4 text-[#580C99]" />
              Share via Phone Menu
            </button>

            <a
              href={posterPath}
              download="campaign-poster.png"
              className="flex items-center justify-center gap-2 px-3 py-2.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-xl text-xs font-medium text-gray-800 transition"
            >
              <Download className="w-4 h-4 text-[#580C99]" />
              Download Poster File
            </a>
          </div>

          <a
            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message + '\n\n' + window.location.origin + posterPath)}`}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-white border border-purple-200 hover:bg-purple-50 rounded-xl text-xs font-semibold text-[#580C99] transition shadow-2xs"
          >
            <Phone className="w-3.5 h-3.5" />
            Open Chat Directly with Preview Link
          </a>
        </section>

        {/* Technical Diagnostics */}
        <footer className="pt-4 border-t border-gray-100 text-[11px] text-gray-400 space-y-1.5">
          <div className="flex justify-between items-center">
            <span>Direct Recipient Phone:</span>
            <span className="font-mono font-medium text-gray-700">+{cleanPhone}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Secure Context (HTTPS):</span>
            <span className={`font-mono font-medium ${diagnostics.isSecureContext ? 'text-green-600' : 'text-red-500'}`}>
              {diagnostics.isSecureContext ? 'Active' : 'No'}
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}
