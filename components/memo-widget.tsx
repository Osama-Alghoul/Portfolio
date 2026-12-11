"use client";

// Memo chat: only the floating button ships with the page. The chat window (AI SDK, schema
// code, Cairo font) is a separate chunk, fetched when the visitor shows intent: hover or focus
// on the button starts the download, a click opens it. Once loaded it stays mounted, so the
// conversation survives closing and reopening.
import dynamic from "next/dynamic";
import { useState } from "react";
import { MessageCircle, X } from "lucide-react";

const loadPanel = () => import("./memo-chat-panel");
const MemoChatPanel = dynamic(loadPanel, { ssr: false });

export default function MemoWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);

  const toggle = () => {
    setHasOpened(true);
    setHasNewMessage(false);
    setIsOpen((prev) => !prev);
  };

  return (
    <>
      <style jsx global>{`
        .memo-widget {
          direction: rtl;
          text-align: right;
        }

        .memo-bubble-btn {
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .memo-bubble-btn:hover {
          transform: scale(1.08);
        }

        /* Pulse ring: animates transform and opacity only, so it stays on the compositor
           (animating box-shadow repaints every frame). */
        .memo-bubble-btn.memo-pulse::after {
          content: "";
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.45);
          animation: memoPulse 2.5s ease-in-out infinite;
          pointer-events: none;
        }

        @keyframes memoPulse {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          70%,
          100% {
            transform: scale(1.35);
            opacity: 0;
          }
        }

        .memo-badge {
          animation: memoBadgePop 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes memoBadgePop {
          from {
            transform: scale(0);
          }
          to {
            transform: scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .memo-bubble-btn.memo-pulse::after,
          .memo-badge {
            animation: none;
          }
        }
      `}</style>

      <div className="memo-widget fixed bottom-4 right-4 z-50">
        {hasOpened && (
          <MemoChatPanel
            open={isOpen}
            onClose={() => setIsOpen(false)}
            onReplyWhileClosed={() => setHasNewMessage(true)}
          />
        )}

        <button
          type="button"
          onClick={toggle}
          onPointerEnter={loadPanel}
          onFocus={loadPanel}
          onTouchStart={loadPanel}
          className={isOpen ? "memo-bubble-btn" : "memo-bubble-btn memo-pulse"}
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "50%",
            background: isOpen
              ? "linear-gradient(135deg, #4f46e5, #7c3aed)"
              : "linear-gradient(135deg, #6366f1, #8b5cf6)",
            border: "2px solid rgba(255,255,255,0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            position: "relative",
          }}
          aria-label={isOpen ? "إغلاق ميمو" : "فتح ميمو للدردشة"}
          aria-expanded={isOpen}
          id="memo-toggle-button"
        >
          {isOpen ? (
            <X size={24} color="white" />
          ) : (
            <MessageCircle size={24} color="white" />
          )}

          {/* New message badge */}
          {hasNewMessage && !isOpen && (
            <div
              className="memo-badge"
              style={{
                position: "absolute",
                top: "-2px",
                left: "-2px",
                width: "14px",
                height: "14px",
                borderRadius: "50%",
                background: "#ef4444",
                border: "2px solid #0f0f1a",
              }}
            />
          )}
        </button>
      </div>
    </>
  );
}
