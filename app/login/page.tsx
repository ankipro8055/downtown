"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const ease = [0.22, 1, 0.36, 1] as const;

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/account";

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => { setError(""); }, [mode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: email.trim().toLowerCase(),
        password,
      });
      if (res?.error) {
        setError(res.error);
      } else {
        setSuccess(true);
        setTimeout(() => { router.push(callbackUrl); router.refresh(); }, 800);
      }
    } catch { setError("An unexpected error occurred"); }
    setLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password, phone: phone.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Signup failed"); setLoading(false); return; }
      const loginRes = await signIn("credentials", { redirect: false, email: email.trim().toLowerCase(), password });
      if (loginRes?.error) { setError("Account created but login failed. Please try logging in."); setMode("login"); }
      else { setSuccess(true); setTimeout(() => { router.push(callbackUrl); router.refresh(); }, 800); }
    } catch { setError("An unexpected error occurred"); }
    setLoading(false);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-32 max-w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[600px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c9a961]/[0.03] blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[500px] w-[600px] translate-x-1/4 translate-y-1/4 rounded-full bg-[#6b1d2e]/[0.04] blur-[100px]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="relative w-full max-w-sm sm:max-w-md">
        <div className="mb-6 text-center sm:mb-8">
          <Link href="/" className="inline-block">
            <img src="/logo.png" alt="Downtown Pizza" className="mx-auto h-16 w-auto object-contain drop-shadow-[0_0_16px_rgba(201,169,97,0.4)] sm:h-20 sm:drop-shadow-[0_0_20px_rgba(201,169,97,0.4)]" />
          </Link>
          <h1 className="mt-3 font-display text-2xl text-[#f5efe6] sm:mt-4 sm:text-3xl">{mode === "login" ? "Welcome Back" : "Join Downtown"}</h1>
          <p className="mt-1 text-xs text-white/50 sm:mt-2 sm:text-sm">{mode === "login" ? "Sign in to your account to continue" : "Create your account and start ordering"}</p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#c9a961]/20 bg-[#0a0a0a]/90 shadow-2xl backdrop-blur-xl">
          <div className="flex border-b border-white/8">
            {(["login", "signup"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`relative flex-1 py-4 text-[10px] font-medium uppercase tracking-[0.24em] transition ${mode === m ? "text-[#c9a961]" : "text-white/45 hover:text-white/70"}`}>
                {m === "login" ? "Sign In" : "Sign Up"}
                {mode === m && <motion.span layoutId="auth-tab" className="absolute bottom-0 left-0 right-0 h-px bg-[#c9a961]" transition={{ duration: 0.3, ease }} />}
              </button>
            ))}
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-8">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#c9a961]/15">
                    <svg className="h-8 w-8 text-[#c9a961]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><path d="M22 4L12 14.01l-3-3" />
                    </svg>
                  </div>
                  <p className="mt-4 font-display text-xl text-[#f5efe6]">{mode === "login" ? "Signed in!" : "Account created!"}</p>
                  <p className="mt-1 text-xs text-white/50">Redirecting...</p>
                </motion.div>
              ) : mode === "login" ? (
                <motion.form key="login" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }} onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Email</label>
                    <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com"
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#f5efe6] outline-none placeholder:text-white/25 transition focus:border-[#c9a961]/60 focus:bg-white/[0.05]" />
                  </div>
                  <div>
                    <label className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Password</label>
                    <div className="relative mt-1.5">
                      <input type={showPassword ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                        className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3.5 pr-12 text-sm text-[#f5efe6] outline-none placeholder:text-white/25 transition focus:border-[#c9a961]/60 focus:bg-white/[0.05]" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] uppercase tracking-wider text-white/40 hover:text-[#c9a961] min-h-[44px] min-w-[44px] flex items-center justify-center">{showPassword ? "Hide" : "Show"}</button>
                    </div>
                  </div>
                  {error && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-rose-400/20 bg-rose-500/5 px-4 py-2.5 text-xs text-rose-300">{error}</motion.p>}
                  <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50"><span>{loading ? "Signing in..." : "Sign In"}</span></button>
                  <div className="text-center">
                    <button type="button" onClick={() => setForgotOpen(true)} className="text-[10px] uppercase tracking-wider text-white/40 hover:text-[#c9a961] min-h-[44px]">Forgot password?</button>
                  </div>
                </motion.form>
              ) : (
                <motion.form key="signup" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} onSubmit={handleSignup} className="space-y-4">
                  <div>
                    <label className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Full Name</label>
                    <input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Rahul Sharma"
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#f5efe6] outline-none placeholder:text-white/25 transition focus:border-[#c9a961]/60" />
                  </div>
                  <div>
                    <label className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Email</label>
                    <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com"
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#f5efe6] outline-none placeholder:text-white/25 transition focus:border-[#c9a961]/60" />
                  </div>
                  <div>
                    <label className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Phone (optional)</label>
                    <input type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#f5efe6] outline-none placeholder:text-white/25 transition focus:border-[#c9a961]/60" />
                  </div>
                  <div>
                    <label className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/45">Password</label>
                    <div className="relative mt-1.5">
                      <input type={showPassword ? "text" : "password"} required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                        className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 pr-12 text-sm text-[#f5efe6] outline-none placeholder:text-white/25 transition focus:border-[#c9a961]/60" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] uppercase tracking-wider text-white/40 hover:text-[#c9a961]">{showPassword ? "Hide" : "Show"}</button>
                    </div>
                    <ul className="mt-1.5 space-y-0.5">
                      <li className={`text-[9px] ${password.length >= 8 ? "text-emerald-400" : "text-white/35"}`}>{password.length >= 8 ? "✓" : "○"} At least 8 characters</li>
                      <li className={`text-[9px] ${/[A-Z]/.test(password) ? "text-emerald-400" : "text-white/35"}`}>{/[A-Z]/.test(password) ? "✓" : "○"} One uppercase letter</li>
                      <li className={`text-[9px] ${/[a-z]/.test(password) ? "text-emerald-400" : "text-white/35"}`}>{/[a-z]/.test(password) ? "✓" : "○"} One lowercase letter</li>
                      <li className={`text-[9px] ${/[0-9]/.test(password) ? "text-emerald-400" : "text-white/35"}`}>{/[0-9]/.test(password) ? "✓" : "○"} One number</li>
                    </ul>
                  </div>
                  {error && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-rose-400/20 bg-rose-500/5 px-4 py-2.5 text-xs text-rose-300">{error}</motion.p>}
                  <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50"><span>{loading ? "Creating account..." : "Create Account"}</span></button>
                  <p className="text-center text-[10px] text-white/35">By signing up, you agree to our Terms of Service and Privacy Policy.</p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-white/40">
          <Link href="/" className="text-[#c9a961] hover:underline">← Back to Downtown Pizza</Link>
        </p>
      </motion.div>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal open={forgotOpen} onClose={() => setForgotOpen(false)} />
    </main>
  );
}

function ForgotPasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const isEmail = contact.includes("@");

  const handleSendOtp = async () => {
    setLoading(true); setMsg("");
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEmail ? { email: contact } : { phone: contact }),
      });
      const data = await res.json();
      if (res.ok) { setStep("reset"); setMsg("OTP sent! Check your " + (isEmail ? "email" : "phone") + "."); }
      else { setMsg(data.error || "Failed to send OTP"); }
    } catch { setMsg("An error occurred"); }
    setLoading(false);
  };

  const handleReset = async () => {
    if (otp.length !== 6) { setMsg("Enter the 6-digit OTP"); return; }
    if (newPassword.length < 8) { setMsg("Password must be at least 8 characters"); return; }
    setLoading(true); setMsg("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEmail ? { email: contact } : { phone: contact }),
          otp,
          password: newPassword,
        }),
      });
      if (res.ok) { setStep("done"); setMsg(""); }
      else { const d = await res.json(); setMsg(d.error || "Password reset failed"); }
    } catch { setMsg("An error occurred"); }
    setLoading(false);
  };

  const handleClose = () => {
    setStep("email"); setContact(""); setOtp(""); setNewPassword(""); setMsg(""); onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md" onClick={handleClose}>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="mx-4 w-full max-w-sm rounded-xl border border-[#c9a961]/25 bg-[#0a0a0a] p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            {step === "done" ? (
              <div className="text-center py-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15">
                  <svg className="h-6 w-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><path d="M22 4L12 14.01l-3-3" /></svg>
                </div>
                <p className="mt-3 font-display text-lg text-[#f5efe6]">Password Reset</p>
                <p className="mt-1 text-xs text-white/50">Your password has been updated.</p>
                <button onClick={handleClose} className="mt-5 btn-gold"><span>Sign In</span></button>
              </div>
            ) : (
              <>
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Reset Password</p>

                {step === "email" && (
                  <div className="mt-4 space-y-3">
                    <p className="mt-1 text-xs text-white/50">Enter your email or phone to receive an OTP.</p>
                    <input value={contact} onChange={e => setContact(e.target.value)} placeholder="email@example.com or +91 98765 43210"
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]/60" />
                    <button onClick={handleSendOtp} disabled={loading || !contact.trim()} className="btn-gold w-full disabled:opacity-50"><span>{loading ? "Sending..." : "Send OTP"}</span></button>
                  </div>
                )}

                {step === "reset" && (
                  <div className="mt-4 space-y-3">
                    <p className="text-xs text-white/50">Enter the OTP sent to <span className="text-[#c9a961]">{contact}</span> and your new password.</p>
                    <input value={otp} onChange={e => setOtp(e.target.value)} placeholder="6-digit OTP" maxLength={6}
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]/60 text-center tracking-widest" />
                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="New password (min 8 chars, uppercase, lowercase, number)"
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]/60" />
                    <button onClick={handleReset} disabled={loading || otp.length !== 6 || newPassword.length < 8} className="btn-gold w-full disabled:opacity-50"><span>{loading ? "Resetting..." : "Reset Password"}</span></button>
                    <button onClick={handleSendOtp} className="w-full py-2.5 text-[10px] text-white/40 hover:text-[#c9a961] min-h-[44px]">Resend OTP</button>
                  </div>
                )}

                {msg && <p className={`mt-3 text-[10px] ${msg.includes("successful") || msg.includes("sent") ? "text-emerald-400" : "text-rose-400"}`}>{msg}</p>}
                <button onClick={handleClose} className="mt-3 w-full text-center text-[10px] text-white/40 hover:text-white/70">Cancel</button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
