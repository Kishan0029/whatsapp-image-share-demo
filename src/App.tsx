import React, { useState, useEffect } from 'react';
import { Share2, AlertCircle, CheckCircle2, Download, Copy, Phone, User, MessageSquare, Info, ShieldAlert } from 'lucide-react';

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

  const [isSharing, setIsSharing] = useState<boolean>(false);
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

  const [showFallbackOptions, setShowFallbackOptions] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  const posterPath = '/campaign-poster.png';

  // Check Web Share API capabilities on mount
  useEffect(() => {
    async function checkCapabilities() {
      const isSecure = typeof window !== 'undefined' ? window.isSecureContext : false;
      const hasShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
      const hasCanShare = typeof navigator !== 'undefined' && typeof navigator.canShare === 'function';
      let filesSupported = false;

      if (hasCanShare) {
        try {
          // Test with a dummy 1x1 png blob to check if browser accepts files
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

      if (!hasShare || !filesSupported) {
        setShowFallbackOptions(true);
      }
    }

    checkCapabilities();
  }, []);

  // Sync recipient name into default message template if user wants
  const handleResetMessage = () => {
    setMessage(`Hi ${recipientName.trim() || 'there'}, hope you are doing well! Please have a look at this information.`);
  };

  const handleShare = async () => {
    setStatusMessage(null);
    setIsSharing(true);

    try {
      // 1. Verify basic share support
      if (typeof navigator === 'undefined' || !navigator.share) {
        throw new Error(
          'Web Share API is not supported on this browser or platform. Try opening this page in Chrome or Safari on an Android or iOS device over HTTPS or localhost.'
        );
      }

      // 2. Fetch the campaign image
      const response = await fetch(posterPath);
      if (!response.ok) {
        throw new Error(`Failed to load poster image (${response.status} ${response.statusText}).`);
      }

      const blob = await response.blob();

      // 3. Convert it into a JavaScript File object
      const imageFile = new File([blob], 'campaign-poster.png', {
        type: blob.type || 'image/png',
        lastModified: Date.now(),
      });

      // 4. Combine image and message into share data
      const shareData: ShareData = {
        title: 'Campaign Poster',
        text: message,
        files: [imageFile],
      };

      // 5. Use navigator.canShare() to verify image-sharing support
      if (navigator.canShare) {
        const canShareResult = navigator.canShare(shareData);
        if (!canShareResult) {
          // If files + text together fail, check if files alone are rejected
          const canShareFilesOnly = navigator.canShare({ files: [imageFile] });
          if (!canShareFilesOnly) {
            throw new Error(
              'Your browser does not support sharing image files via the Web Share API. You can use the fallback options below.'
            );
          } else {
            throw new Error(
              'Your browser does not allow sharing files combined with text. You can share the file or copy text separately.'
            );
          }
        }
      }

      // 6. Invoke navigator.share() to open native phone share menu
      await navigator.share(shareData);

      setStatusMessage({
        type: 'success',
        text: 'Native share menu opened! Select WhatsApp and choose your recipient to complete sending.',
      });
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setStatusMessage({
          type: 'info',
          text: 'Share sheet dismissed by user without sending.',
        });
      } else {
        console.error('Share error:', err);
        setStatusMessage({
          type: 'error',
          text: err.message || 'An error occurred while attempting to share.',
        });
        setShowFallbackOptions(true);
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch (e) {
      console.error('Copy failed', e);
    }
  };

  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-12">
      {/* Top Accent Bar with #580C99 */}
      <div className="h-2 w-full bg-[#580C99]" />

      <main className="max-w-md mx-auto px-4 pt-6 sm:px-6">
        {/* Header */}
        <header className="mb-6">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-[#580C99] border border-purple-100 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#580C99] animate-pulse"></span>
            Web Share API
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            WhatsApp Image Sharing Demo
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Test sharing an actual image file with personalized text directly to WhatsApp using the browser's native share sheet.
          </p>
        </header>

        {/* Security / Compatibility Warning if not secure or unsupported */}
        {diagnostics.tested && (!diagnostics.isSecureContext || !diagnostics.canShareFiles) && (
          <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-800">
                {!diagnostics.isSecureContext
                  ? 'HTTPS or Localhost Required'
                  : 'Desktop Browser Notice'}
              </p>
              <p className="mt-0.5 text-amber-700">
                {!diagnostics.isSecureContext
                  ? 'Web Share API requires a secure origin (HTTPS) or localhost. On non-secure HTTP, file sharing is disabled.'
                  : 'Your current browser does not support file sharing via Web Share API. For the real WhatsApp experience, test on a mobile phone (Android Chrome or iOS Safari). Fallback actions are provided below.'}
              </p>
            </div>
          </div>
        )}

        {/* Card: Campaign Poster Image */}
        <section className="mb-5 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Campaign Poster Image
            </h2>
            <span className="text-[11px] font-medium text-[#580C99] bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
              PNG File Asset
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
            This actual image file is converted into a JavaScript <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-700">File</code> object before sharing.
          </p>
        </section>

        {/* Card: Recipient Details */}
        <section className="mb-5 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
            Recipient Details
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
          <div className="flex justify-between items-center mt-1.5 text-[11px] text-gray-400">
            <span>Sent as caption with the image</span>
            <span>{message.length} characters</span>
          </div>
        </section>

        {/* Primary Action Button */}
        <div className="mb-5">
          <button
            type="button"
            onClick={handleShare}
            disabled={isSharing}
            className="w-full flex items-center justify-center gap-2.5 bg-[#580C99] hover:bg-[#450978] active:scale-[0.99] text-white font-semibold text-base py-3.5 px-6 rounded-2xl shadow-sm transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSharing ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Preparing Image & Share Sheet...
              </>
            ) : (
              <>
                <Share2 className="w-5 h-5 text-purple-200" />
                Share Image + Message
              </>
            )}
          </button>
          <p className="text-[11px] text-gray-500 text-center mt-2">
            Opens native phone share menu. Pick WhatsApp, then select <strong>{recipientName || 'Rahul Sharma'}</strong>.
          </p>
        </div>

        {/* Status Notification */}
        {statusMessage && (
          <div
            className={`mb-5 p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
              statusMessage.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-900'
                : statusMessage.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : statusMessage.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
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

        {/* Fallback Section (Displayed if requested or unsupported) */}
        {(showFallbackOptions || !diagnostics.canShareFiles) && (
          <section className="mb-6 bg-purple-50/50 border border-purple-100 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#580C99] mb-1">
              Manual Fallback Options
            </h3>
            <p className="text-xs text-gray-600 mb-3 leading-relaxed">
              If your current device or browser blocks file sharing via Web Share API, you can use these direct alternatives:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                href={posterPath}
                download="campaign-poster.png"
                className="flex items-center justify-center gap-2 px-3 py-2.5 bg-white border border-gray-200 hover:border-purple-300 rounded-xl text-xs font-medium text-gray-800 shadow-2xs hover:bg-purple-50/30 transition"
              >
                <Download className="w-4 h-4 text-[#580C99]" />
                Download Poster
              </a>

              <button
                type="button"
                onClick={handleCopyText}
                className="flex items-center justify-center gap-2 px-3 py-2.5 bg-white border border-gray-200 hover:border-purple-300 rounded-xl text-xs font-medium text-gray-800 shadow-2xs hover:bg-purple-50/30 transition"
              >
                <Copy className="w-4 h-4 text-[#580C99]" />
                {copiedText ? 'Text Copied!' : 'Copy Message'}
              </button>
            </div>

            <a
              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-white border border-purple-200 hover:bg-purple-50/60 rounded-xl text-xs font-semibold text-[#580C99] shadow-2xs transition"
            >
              <Phone className="w-4 h-4" />
              Open WhatsApp with Text Only ({whatsappNumber})
            </a>
          </section>
        )}

        {/* Technical Specs & Diagnostics Footer */}
        <footer className="pt-4 border-t border-gray-100 text-[11px] text-gray-400 space-y-1.5">
          <div className="flex justify-between items-center">
            <span>Secure Context (HTTPS/localhost):</span>
            <span className={`font-mono font-medium ${diagnostics.isSecureContext ? 'text-green-600' : 'text-red-500'}`}>
              {diagnostics.isSecureContext ? 'Yes' : 'No'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>Web Share API Support:</span>
            <span className={`font-mono font-medium ${diagnostics.hasNavigatorShare ? 'text-green-600' : 'text-amber-600'}`}>
              {diagnostics.hasNavigatorShare ? 'Supported' : 'Not Supported'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>File Sharing Support (canShare):</span>
            <span className={`font-mono font-medium ${diagnostics.canShareFiles ? 'text-green-600' : 'text-amber-600'}`}>
              {diagnostics.canShareFiles ? 'Supported' : 'Not Supported'}
            </span>
          </div>
          <p className="pt-2 text-[10px] text-gray-400 leading-normal text-center">
            Note: Mobile browsers (Chrome on Android, Safari on iOS) provide full native WhatsApp integration with image + caption attachment.
          </p>
        </footer>
      </main>
    </div>
  );
}
