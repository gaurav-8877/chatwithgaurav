import { useState } from "react";
import { Link } from "react-router";
import { Mail, Loader2, MessageSquare, ArrowLeft } from "lucide-react";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [email, setEmail]   = useState("");
  const [busy, setBusy]     = useState(false);
  const [sent, setSent]     = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await axiosInstance.post("/auth/forgot-password", { email });
      setSent(true);
      toast.success(res.data?.message || "Check your inbox for the reset link");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not send the reset link");
    } finally {
      setBusy(false);
    }
  };

  const inputStyle = {
    background: "#18181B",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 16,
    color: "#FAFAFA",
    fontSize: 14,
    outline: "none",
    width: "100%",
    padding: "12px 16px 12px 44px",
    transition: "border-color 0.15s, box-shadow 0.15s",
  };
  const focusIn  = (e) => { e.target.style.borderColor = "rgba(109,93,252,0.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(109,93,252,0.10)"; };
  const focusOut = (e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: "#09090B" }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#6D5DFC,#8B5CF6)" }}>
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white">Chatify</span>
        </div>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Forgot password?</h1>
          <p className="text-sm mt-1.5" style={{ color: "#71717A" }}>
            Enter your account email and we'll send you a link to set a new password.
          </p>
        </div>

        {sent ? (
          <div className="space-y-4">
            <div className="rounded-2xl p-4 text-sm"
              style={{ background: "rgba(34,197,94,0.10)", border: "1px solid rgba(34,197,94,0.25)", color: "#86EFAC" }}>
              If an account exists for <span className="font-semibold">{email}</span>, a reset link is on its way.
              The link is valid for 30 minutes.
            </div>
            <Link to="/login"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold transition-all hover:bg-white/5"
              style={{ background: "#18181B", color: "#A1A1AA", border: "1px solid rgba(255,255,255,0.08)" }}>
              <ArrowLeft className="w-4 h-4" /> Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: "#A1A1AA" }}>Email address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                  style={{ color: "#52525B" }} strokeWidth={1.8} />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  placeholder="you@example.com" style={inputStyle} onFocus={focusIn} onBlur={focusOut}
                  className="placeholder-zinc-600" />
              </div>
            </div>

            <button type="submit" disabled={busy}
              className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white rounded-2xl transition-all duration-150 disabled:opacity-60 mt-2"
              style={{ background: "linear-gradient(135deg,#6D5DFC,#8B5CF6)", boxShadow: "0 4px 24px rgba(109,93,252,0.30)" }}>
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {busy ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="text-xs font-semibold" style={{ color: "#6D5DFC" }}>Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
