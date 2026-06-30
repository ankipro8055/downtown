"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

type Props = {
  amount: number;
  onSuccess: (paymentId: string, orderId: string) => void;
  onError?: (error: any) => void;
  disabled?: boolean;
};

export default function RazorpayButton({ amount, onSuccess, onError, disabled }: Props) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  const handlePayment = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, currency: "INR", receipt: `rcpt_${Date.now()}` }),
      });
      const orderData = await res.json();

      if (orderData.demo) {
        onSuccess(`demo_pay_${Date.now()}`, `demo_order_${Date.now()}`);
        setLoading(false);
        return;
      }

      if (!orderData.orderId) {
        throw new Error("Failed to create payment order");
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Downtown Pizza",
        description: "Restaurant Payment",
        image: "/logo.png",
        order_id: orderData.orderId,
        prefill: {
          name: (session?.user as any)?.name || "",
          email: session?.user?.email || "",
          contact: (session?.user as any)?.phone || "",
        },
        theme: { color: "#c9a961" },
        handler: function (response: any) {
          fetch("/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          })
            .then((r) => r.json())
            .then((verification) => {
              if (verification.verified) {
                onSuccess(response.razorpay_payment_id, response.razorpay_order_id);
              } else {
                throw new Error("Payment verification failed");
              }
            })
            .catch((err) => onError?.(err));
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        onError?.(response.error);
        setLoading(false);
      });
      rzp.open();
    } catch (err) {
      onError?.(err);
      setLoading(false);
    }
  }, [amount, session, onSuccess, onError]);

  return (
    <button
      onClick={handlePayment}
      disabled={disabled || loading}
      className={`w-full rounded py-3.5 text-sm font-semibold uppercase tracking-wider transition flex items-center justify-center gap-2 ${
        disabled || loading
          ? "opacity-40 cursor-not-allowed"
          : "bg-[#3399ff] hover:bg-[#1a8cff] text-white"
      }`}
    >
      {loading ? (
        <>
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          <span>Processing...</span>
        </>
      ) : (
        "Pay with Razorpay"
      )}
    </button>
  );
}
