import { useEffect, useState } from "react";

export default function UnlockModal({ onUnlock, onReset , isSetup = false }) {
  const [masterPassword, setMasterPassword] = useState("");

  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(null);

  const [lockedTime, setLockedTime] = useState(null);
  const [isLocked, setIsLocked] = useState(false);

  const [loading, setLoading] = useState(false);

  const [showReset, setShowReset] = useState(false);

  /* ===================== HANDLE SUBMIT ===================== */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!masterPassword.trim()) {
      setError("Enter master password");
      return;
    }

    if (isLocked) return;

    try {
      setLoading(true);

      // Reset UI
      setError("");
      setRemaining(null);

      const result = await onUnlock(masterPassword);

      /* ✅ SUCCESS */
      if (result?.success) {
        return;
      }

      /* 🔒 LOCKED */
      if (result?.locked) {
        setIsLocked(true);
        setError(result.message);

        if (result.minutes !== undefined) {
          setLockedTime({
            minutes: result.minutes,
            seconds: result.seconds,
          });
        }

        setMasterPassword("");
        return;
      }

      /* ❌ WRONG PASSWORD */
      if (result?.remaining !== undefined) {
        setRemaining(result.remaining);
        setError(result.message);
        setMasterPassword("");
        return;
      }

      setError("Verification failed");
    } catch (err) {
      console.error("Unlock error:", err);
      setError("Server error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ===================== COUNTDOWN ===================== */

  useEffect(() => {
    if (!lockedTime) return;

    const timer = setInterval(() => {
      setLockedTime((prev) => {
        if (!prev) return null;

        if (prev.seconds > 0) {
          return {
            ...prev,
            seconds: prev.seconds - 1,
          };
        }

        if (prev.minutes > 0) {
          return {
            minutes: prev.minutes - 1,
            seconds: 59,
          };
        }

        // Unlock when time finishes
        setIsLocked(false);
        setError("");
        return null;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [lockedTime]);

  /* ===================== UI ===================== */

  return (
    <>
      {/* RESET MODAL */}
      {showReset ? (
        <div className="fixed inset-0 grove flex items-center justify-center z-50">
          <div className="paper p-6 w-80">
            <h3 className="font-bold text-lg text-center mb-3">
              ⚠️ Reset Vault
            </h3>

            <p className="text-sm muted mb-4 text-center">
              This will permanently delete all saved passwords. This action
              cannot be undone.
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setShowReset(false)}
                className="w-1/2 outline-action py-2"
              >
                Cancel
              </button>

              <button
                onClick={async () => {
                  await onReset();
                  setMasterPassword("");
                  setError("");
                  setRemaining(null);
                  setLockedTime(null);
                  setShowReset(false);
                  setIsLocked(false);
                }}
                className="w-1/2 destructive py-2"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* UNLOCK MODAL */
        <div className="fixed inset-0 grove flex items-center justify-center z-50 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="paper p-6 w-80"
          >
            <h2 className="text-xl font-bold mb-4 text-center">
              {isSetup ? "🆕 Set Master Password" : "🔐 Unlock Vault"}
            </h2>

            {/* Error */}
            {error && (
              <p className="danger text-sm mb-2 text-center">{error}</p>
            )}

            {/* Attempts */}
            {remaining !== null && !isLocked && (
              <p className="warning text-xs mb-2 text-center">
                Attempts left: {remaining}
              </p>
            )}

            {/* Timer */}
            {lockedTime && (
              <p className="warning text-xs mb-2 text-center">
                Try again in {lockedTime.minutes}m {lockedTime.seconds}s
              </p>
            )}

            {/* Input */}
            <input
              type="password"
              aria-label={isSetup ? "Create Master Password" : "Enter Master Password"} value={masterPassword}
              onChange={(e) => setMasterPassword(e.target.value)}
              placeholder={
                isSetup ? "Create Master Password" : "Enter Master Password"
              }
              className="field w-full mb-4"
              autoFocus
              disabled={loading || isLocked}
            />

            {/* Button */}
            <button
              type="submit"
              disabled={loading || isLocked}
              className="primary w-full py-2"
            >
              {loading ? "Checking..." : isLocked ? "Locked" : "Unlock"}
            </button>

            {/* Reset Link */}
            {!isSetup && (
              <button type="button" className="mt-3 text-xs w-full accent hover:underline" onClick={() => setShowReset(true)}>Forgot master password?</button>
            )}
          </form>
        </div>
      )}
    </>
  );
}
