"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import RazorpayButton from "./RazorpayButton";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  onSuccess: (paymentMethod: "card" | "apple-pay" | "cash" | "razorpay", razorpayDetails?: { paymentId: string; orderId: string }) => void;
};

const ease = [0.22, 1, 0.36, 1] as const;

export default function PaymentModal({ isOpen, onClose, amount, onSuccess }: Props) {
  const [method, setMethod] = useState<"card" | "upi" | "apple-pay" | "razorpay">("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isFlipped, setIsFlipped] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [step, setStep] = useState<"form" | "processing" | "otp" | "success">("form");
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(299); // 5 min for UPI

  // Mask card number for display on the card mockup
  const formatCardNumberDisplay = (num: string) => {
    const raw = num.replace(/\s?/g, "");
    const parts = [];
    for (let i = 0; i < 16; i += 4) {
      parts.push(raw.substring(i, i + 4));
    }
    return parts.filter(Boolean).join(" ") || "•••• •••• •••• ••••";
  };

  // Format card number input with spaces
  const handleCardNumberChange = (val: string) => {
    const clean = val.replace(/\D/g, "").slice(0, 16);
    const parts = [];
    for (let i = 0; i < clean.length; i += 4) {
      parts.push(clean.substring(i, i + 4));
    }
    setCardNumber(parts.join(" "));
  };

  // Format expiry (MM/YY)
  const handleExpiryChange = (val: string) => {
    const clean = val.replace(/\D/g, "").slice(0, 4);
    if (clean.length >= 3) {
      setCardExpiry(`${clean.slice(0, 2)}/${clean.slice(2, 4)}`);
    } else {
      setCardExpiry(clean);
    }
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (method === "card") {
      setStep("processing");
      setTimeout(() => {
        setStep("otp");
      }, 2000);
    } else if (method === "apple-pay") {
      setStep("processing");
      setTimeout(() => {
        setStep("success");
      }, 1500);
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("processing");
    setTimeout(() => {
      setStep("success");
    }, 1800);
  };

  const handleSimulateSuccess = () => {
    setStep("processing");
    setTimeout(() => {
      setStep("success");
    }, 1500);
  };

  useEffect(() => {
    if (step === "success") {
      const t = setTimeout(() => {
        onSuccess(method === "card" ? "card" : method === "apple-pay" ? "apple-pay" : "card"); // map to checkout types
        onClose();
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [step, method, onSuccess, onClose]);

  // UPI timer countdown
  useEffect(() => {
    if (method === "upi" && timer > 0 && step === "form") {
      const t = setInterval(() => setTimer((x) => x - 1), 1000);
      return () => clearInterval(t);
    }
  }, [method, timer, step]);

  const min = Math.floor(timer / 60);
  const sec = timer % 60;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 20, opacity: 0 }}
          transition={{ duration: 0.4, ease }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-lg overflow-hidden rounded-xl border border-[#c9a961]/25 bg-[#0a0a0a] shadow-2xl"
        >
          {/* Header */}
          <div className="border-b border-white/8 px-6 py-4 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#c9a961]">Secure checkout</p>
              <h3 className="mt-1 font-display text-xl text-[#f5efe6]">Payment Gateway</h3>
            </div>
            <button
              onClick={onClose}
              className="text-white/40 hover:text-white/70 flex h-8 w-8 items-center justify-center rounded-full border border-white/10"
            >
              ✕
            </button>
          </div>

          <div className="p-6">
            {step === "form" && (
              <div>
                {/* Method selector */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
                  {(["card", "upi", "apple-pay", "razorpay"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={`rounded border py-3 text-[10px] font-medium uppercase tracking-wider transition ${
                        method === m
                          ? "border-[#c9a961] bg-[#c9a961]/10 text-[#c9a961]"
                          : "border-white/8 text-white/50 hover:border-white/20"
                      }`}
                    >
                      {m === "card" ? "💳 Card" : m === "upi" ? "📲 UPI" : m === "apple-pay" ? "🍎 Apple Pay" : "💰 Razorpay"}
                    </button>
                  ))}
                </div>

                {/* CARD PAYMENT */}
                {method === "card" && (
                  <form onSubmit={handlePay} className="space-y-5">
                    {/* Visual Card Display */}
                    <div className="relative mx-auto h-36 w-60 sm:h-44 sm:w-72 [perspective:1000px]">
                      <motion.div
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ duration: 0.6, ease }}
                        className="relative h-full w-full rounded-xl border border-white/10 bg-gradient-to-br from-[#1c1c1c] via-[#0d0d0d] to-[#121212] p-5 shadow-2xl [transform-style:preserve-3d] backface-hidden"
                      >
                        {/* Front Side */}
                        <div className={`absolute inset-0 p-5 flex flex-col justify-between backface-hidden ${isFlipped ? "pointer-events-none opacity-0" : "opacity-100"}`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono tracking-widest text-white/40">DOWNTOWN PLATINUM</span>
                            <div className="h-6 w-9 rounded bg-white/10 flex items-center justify-center font-bold text-[9px] text-white/30">VISA</div>
                          </div>
                          <div className="h-4 w-7 rounded bg-amber-400/80 my-2" />
                          <p className="font-mono text-[clamp(0.75rem,3vw,1rem)] tracking-widest text-[#f5efe6]">
                            {formatCardNumberDisplay(cardNumber)}
                          </p>
                          <div className="flex justify-between items-end mt-2">
                            <div className="min-w-0">
                              <p className="text-[7px] uppercase tracking-wider text-white/30">Card Holder</p>
                              <p className="font-mono text-[clamp(8px,2vw,10px)] tracking-wider text-white/85 truncate max-w-[140px]">
                                {cardName.toUpperCase() || "NAME SURNAME"}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-[7px] uppercase tracking-wider text-white/30">Expires</p>
                              <p className="font-mono text-[clamp(8px,2vw,10px)] tracking-wider text-white/85">
                                {cardExpiry || "MM/YY"}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Back Side */}
                        <div className={`absolute inset-0 p-5 flex flex-col justify-between backface-hidden rotateY-180 ${!isFlipped ? "pointer-events-none opacity-0" : "opacity-100"}`}>
                          <div className="w-full h-8 bg-black -mx-5 mt-2" />
                          <div className="mt-3">
                            <p className="text-[7px] uppercase tracking-wider text-white/30 text-right">CVV</p>
                            <div className="w-full bg-white text-black font-mono text-right pr-3 py-1 text-xs rounded mt-1 font-bold">
                              {cardCvv || "•••"}
                            </div>
                          </div>
                          <p className="text-[6px] text-white/30 leading-tight">
                            This card is a simulated payment instrument. Security testing is strictly active under sandbox.
                          </p>
                        </div>
                      </motion.div>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-3">
                      <div>
                        <span className="text-[9px] uppercase tracking-[0.18em] text-white/40">Card Number</span>
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          placeholder="4111 2222 3333 4444"
                          onChange={(e) => handleCardNumberChange(e.target.value)}
                          onFocus={() => { setIsFlipped(false); setFocusedField("number"); }}
                          className="mt-1 w-full rounded border border-white/8 bg-black/40 px-3.5 py-2.5 text-sm text-[#f5efe6] font-mono outline-none focus:border-[#c9a961]"
                        />
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-[0.18em] text-white/40">Cardholder Name</span>
                        <input
                          type="text"
                          required
                          placeholder="RAHUL SHARMA"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          onFocus={() => { setIsFlipped(false); setFocusedField("name"); }}
                          className="mt-1 w-full rounded border border-white/8 bg-black/40 px-3.5 py-2.5 text-sm text-[#f5efe6] outline-none focus:border-[#c9a961]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="text-[9px] uppercase tracking-[0.18em] text-white/40">Expiry</span>
                          <input
                            type="text"
                            required
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={(e) => handleExpiryChange(e.target.value)}
                            onFocus={() => { setIsFlipped(false); setFocusedField("expiry"); }}
                            className="mt-1 w-full rounded border border-white/8 bg-black/40 px-3.5 py-2.5 text-sm text-[#f5efe6] font-mono outline-none focus:border-[#c9a961]"
                          />
                        </div>
                        <div>
                          <span className="text-[9px] uppercase tracking-[0.18em] text-white/40">CVV</span>
                          <input
                            type="password"
                            required
                            placeholder="•••"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                            onFocus={() => { setIsFlipped(true); setFocusedField("cvv"); }}
                            onBlur={() => setIsFlipped(false)}
                            className="mt-1 w-full rounded border border-white/8 bg-black/40 px-3.5 py-2.5 text-sm text-[#f5efe6] font-mono outline-none focus:border-[#c9a961]"
                          />
                        </div>
                      </div>
                    </div>

                    <button type="submit" className="btn-gold mt-6 w-full">
                      <span>Pay ₹{amount.toLocaleString()} Securely</span>
                    </button>
                  </form>
                )}

                {/* UPI / QR CODE */}
                {method === "upi" && (
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="relative rounded-lg border border-[#c9a961]/20 bg-white p-4 shadow-xl">
                      {/* Simulated QR Code */}
                      <svg width="180" height="180" viewBox="0 0 100 100" className="mx-auto">
                        {/* QR Box outline */}
                        <path d="M5,5 H25 V25 H5 Z M5,75 H25 V95 H5 Z M75,5 H95 V25 H75 Z" fill="none" stroke="#000" strokeWidth="6" />
                        <rect x="10" y="10" width="10" height="10" fill="#000" />
                        <rect x="10" y="80" width="10" height="10" fill="#000" />
                        <rect x="80" y="10" width="10" height="10" fill="#000" />
                        {/* Randomized QR pixels */}
                        <path d="M35,10 H45 V20 H35 Z M50,15 H65 V25 H50 Z M80,45 H90 V55 H80 Z M45,45 H55 V55 H45 Z M10,40 H20 V50 H10 Z M60,75 H70 V90 H60 Z M75,60 H90 V70 H75 Z M30,65 H45 V75 H30 Z" fill="#000" />
                        <circle cx="50" cy="50" r="10" fill="#c9a961" />
                        {/* Pizza slice emblem in center */}
                        <path d="M50,47 L53,53 H47 Z" fill="#0a0a0a" />
                      </svg>
                      <div className="absolute inset-0 bg-[#0a0a0a]/5 flex items-center justify-center" />
                    </div>

                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#c9a961]">Scan with BHIM UPI / GPay / Paytm</p>
                      <p className="mt-1 text-sm text-white/55">Amount: <span className="font-display text-base text-[#f5efe6] font-bold">₹{amount}</span></p>
                      <p className="mt-1.5 text-xs text-white/35 font-mono">
                        QR expires in {min}:{sec.toString().padStart(2, "0")}
                      </p>
                    </div>

                    <button
                      onClick={handleSimulateSuccess}
                      className="btn-gold mt-4 w-full"
                    >
                      <span>Simulate Scan & Pay Success</span>
                    </button>
                  </div>
                )}

                {/* APPLE PAY */}
                {method === "apple-pay" && (
                  <div className="text-center py-6 space-y-6">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/5 border border-white/10 text-2xl text-white">
                      
                    </div>
                    <div>
                      <p className="text-sm text-[#f5efe6]">Simulated Apple Pay Device Check</p>
                      <p className="mt-1.5 text-xs text-white/45">Tap below to authenticate with TouchID / FaceID</p>
                    </div>
                    <button
                      onClick={handlePay}
                      className="w-full bg-[#f5efe6] text-black font-semibold rounded py-3.5 text-sm uppercase tracking-wider hover:bg-white transition flex items-center justify-center gap-2"
                    >
                      <span>Pay with Pay</span>
                    </button>
                  </div>
                )}

                {/* RAZORPAY */}
                {method === "razorpay" && (
                  <div className="text-center py-4 space-y-5">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#3399ff]/10 border border-[#3399ff]/20 text-2xl text-[#3399ff] font-bold">
                      ₹
                    </div>
                    <div>
                      <p className="text-sm text-[#f5efe6]">Pay with Razorpay</p>
                      <p className="mt-1.5 text-xs text-white/45">Credit Cards, Debit Cards, UPI, Net Banking, Wallets</p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2">
                      {["Visa", "Mastercard", "UPI", "Net Banking"].map((m) => (
                        <span key={m} className="rounded border border-white/10 px-2.5 py-1 text-[9px] uppercase tracking-wider text-white/40">{m}</span>
                      ))}
                    </div>
                    <RazorpayButton
                      amount={amount}
                      onSuccess={(paymentId, orderId) => {
                        onSuccess("razorpay", { paymentId, orderId });
                      }}
                      onError={(err) => console.error("Razorpay error:", err)}
                    />
                    <p className="text-[9px] text-white/30">Secured by Razorpay · PCI DSS Compliant</p>
                  </div>
                )}
              </div>
            )}

            {step === "processing" && (
              <div className="flex flex-col items-center justify-center py-10 space-y-4 text-center">
                <div className="relative h-12 w-12">
                  <div className="absolute inset-0 rounded-full border-2 border-white/10" />
                  <div className="absolute inset-0 rounded-full border-2 border-t-[#c9a961] animate-spin" />
                </div>
                <p className="text-sm text-[#f5efe6]">Securing connection...</p>
                <p className="text-[10px] uppercase tracking-wider text-white/40">Verifying security parameters</p>
              </div>
            )}

            {step === "otp" && (
              <form onSubmit={handleOtpSubmit} className="space-y-5">
                <div className="rounded-lg bg-white/[0.02] border border-white/5 p-4 text-center">
                  <p className="text-xs text-white/70">
                    We sent a simulated 4-digit code to your registered mobile number:
                  </p>
                  <p className="mt-2 text-sm text-[#c9a961] font-bold font-mono">
                    OTP: 4821
                  </p>
                </div>

                <div>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-white/40">Enter OTP</span>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    placeholder="••••"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    className="mt-1 w-full text-center tracking-[1em] rounded border border-white/8 bg-black/40 px-3.5 py-2.5 text-lg text-[#f5efe6] font-mono outline-none focus:border-[#c9a961]"
                  />
                </div>

                <button type="submit" className="btn-gold w-full">
                  <span>Submit Authentication Code</span>
                </button>
              </form>
            )}

            {step === "success" && (
              <div className="flex flex-col items-center justify-center py-10 space-y-4 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#c9a961]/15 text-3xl text-[#c9a961]">
                  ✓
                </div>
                <h4 className="font-display text-2xl text-[#f5efe6]">Payment Approved</h4>
                <p className="text-xs text-white/45 uppercase tracking-wider">Transaction ID: TXN-{Date.now().toString().slice(-6)}</p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
