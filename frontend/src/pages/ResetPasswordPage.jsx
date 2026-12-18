import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Lock, Eye, EyeOff, Loader2, MessageSquare, CheckCircle2 } from "lucide-react";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

export default function ResetPasswordPage() {
  const [params]              = useSearchParams();
  const token                 = params.get("token") || "";
  const navigate              = useNavigate();
  const [password, setPass]   = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShow]   = useState(false);
  const [busy, setBusy]       = useState(false);
  const [done, setDone]       = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { toast.error("Passwords do not match"); return; }
    setBusy(true);
    try {
      const res = await axiosInstance.post("/auth/reset-password", { token, password });
      setDone(true);
      toast.success(res.data?.message || "Password updated");
      setTimeout(() => navigate("/login", { replace: true }), 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not reset the password");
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
    padding: "12px 44px 12px 44px",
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
          <h1 className="text-2xl font-bold text-white">Set a new password</h1>
          <p className="text-sm mt-1.5" style={{ color: "#71717A" }}>
            Choose a new password for your account. You'll be asked to sign in again.
          </p>
        </div>

        {!token ? (
          <div className="space-y-4">
            <div className="rounded-2xl p-4 text-sm"
              style={{ background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.25)", color: "#FCA5A5" }}>
              This link is missing its token. Open the link from your email again, or request a new one.
            </div>
            <Link to="/forgot-password"
              className="block w-full text-center py-3 rounded-2xl text-sm font-semibold"
              style={{ background: "linear-gradient(135deg,#6D5DFC,#8B5CF6)", color: "#fff" }}>
              Request a new reset link
            </Link>
          </div>
        ) : done ? (
          <div className="rounded-2xl p-5 text-sm flex items-start gap-3"
            style={{ background: "rgba(34,197,94,0.10)", border: "1px solid rgba(34,197,94,0.25)", color: "#86EFAC" }}>
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Password updated</p>
              <p className="mt-1">Redirecting you to sign in…</p>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {[
              { label: "New password", value: password, set: setPass },
              { label: "Confirm password", value: confirm, set: setConfirm },
            ].map(({ label, value, set }) => (
              <div key={label}>
                <label className="block text-xs font-semibold mb-2" style={{ color: "#A1A1AA" }}>{label}</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                    style={{ color: "#52525B" }} strokeWidth={1.8} />
                  <input type={showPass ? "text" : "password"} value={value}
                    onChange={(e) => set(e.target.value)} required minLength={6}
                    placeholder="Min. 6 characters" style={inputStyle} onFocus={focusIn} onBlur={focusOut}
                    className="placeholder-zinc-600" />
                  <button type="button" onClick={() => setShow(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 hover:text-white transition-colors"
                    style={{ color: "#52525B" }}>
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}

            <button type="submit" disabled={busy}
              className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white rounded-2xl transition-all duration-150 disabled:opacity-60 mt-2"
              style={{ background: "linear-gradient(135deg,#6D5DFC,#8B5CF6)", boxShadow: "0 4px 24px rgba(109,93,252,0.30)" }}>
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {busy ? "Saving…" : "Set new password"}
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
