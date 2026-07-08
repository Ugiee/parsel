import { useState } from "react";
import { FEEDBACK_ENDPOINT } from "../config";
import { track } from "../lib/analytics";

type Status = "idle" | "sending" | "done" | "error";

export function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const reset = () => {
    setRating(0);
    setMessage("");
    setEmail("");
    setStatus("idle");
  };

  const close = () => {
    setOpen(false);
    setTimeout(reset, 200);
  };

  const submit = async () => {
    if (rating === 0 && !message.trim()) return;
    setStatus("sending");
    try {
      if (FEEDBACK_ENDPOINT) {
        const res = await fetch(FEEDBACK_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            rating,
            message,
            email,
            product: "Parsel",
            when: new Date().toISOString(),
          }),
        });
        if (!res.ok) throw new Error("bad status");
      }
      track("feedback_submitted", { rating });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      <button className="feedback-fab" onClick={() => setOpen(true)}>
        Geri bildirim
      </button>

      {open && (
        <div className="feedback-overlay" onClick={close}>
          <div className="feedback-modal" onClick={(e) => e.stopPropagation()}>
            <button className="feedback-close" onClick={close} aria-label="Kapat">
              ×
            </button>

            {status === "done" ? (
              <div className="feedback-done">
                <h3>Teşekkürler! 🙌</h3>
                <p className="muted">Geri bildirimin bize ulaştı.</p>
                <button className="btn btn-primary btn-sm" onClick={close}>
                  Kapat
                </button>
              </div>
            ) : (
              <>
                <h3>Parsel'i nasıl buldun?</h3>

                <div className="stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      className={`star ${n <= rating ? "on" : ""}`}
                      onClick={() => setRating(n)}
                      aria-label={`${n} yıldız`}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <textarea
                  placeholder="Ne beğendin, ne eksikti? (opsiyonel)"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                />
                <input
                  type="email"
                  placeholder="E-posta (opsiyonel)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                {!FEEDBACK_ENDPOINT && (
                  <p className="hint">
                    Not: Geri bildirim uç noktası henüz ayarlanmadı.
                  </p>
                )}
                {status === "error" && (
                  <p className="hint error">Gönderilemedi — tekrar dener misin?</p>
                )}

                <button
                  className="btn btn-primary"
                  onClick={submit}
                  disabled={status === "sending" || (rating === 0 && !message.trim())}
                >
                  {status === "sending" ? "Gönderiliyor…" : "Gönder"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
