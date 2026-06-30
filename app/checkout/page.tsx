"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { useApp, useCartTotals } from "@/app/providers/AppProvider";
import { menu } from "@/app/lib/data";
import Reveal from "@/app/components/Reveal";
import PaymentModal from "@/app/components/PaymentModal";

const paymentOptions = [
  { id: "cash", label: "Cash on Delivery" },
  { id: "razorpay", label: "Pay with Razorpay (Cards, UPI, Wallets)" },
  { id: "card", label: "Simulated Card Payment" },
  { id: "apple-pay", label: "Simulated Apple Pay" },
] as const;

export default function CheckoutPage() {
  const { state, placeOrder, addLoyaltyPoints, clearCart } = useApp();
  const totals = useCartTotals();
  const { data: session, status } = useSession();
  const router = useRouter();
  const [payment, setPayment] = useState<"cash" | "card" | "apple-pay" | "razorpay">("cash");
  const [placed, setPlaced] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/checkout");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <main className="relative max-w-full overflow-hidden pt-32 pb-24">
        <div className="flex h-[50vh] items-center justify-center">
          <div className="text-center">
            <div className="relative mx-auto h-12 w-12">
              <div className="absolute inset-0 rounded-full border-2 border-white/10" />
              <div className="absolute inset-0 rounded-full border-2 border-t-[#c9a961] animate-spin" />
            </div>
            <p className="mt-4 text-sm text-white/55">Checking authentication...</p>
          </div>
        </div>
      </main>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  const address = state.user.addresses.find((a) => a.id === state.cart.addressId) ?? state.user.addresses.find((a) => a.isDefault);

  const executePlaceOrder = async (method: "cash" | "card" | "apple-pay" | "razorpay", paid = false, razorpayDetails?: { paymentId: string; orderId: string }) => {
    if (state.cart.items.length === 0) return;
    try {
      const orderPayload: any = {
        type: state.cart.mode,
        customerName: state.user.name,
        customerPhone: state.user.phone,
        items: state.cart.items,
        subtotal: totals.subtotal,
        discount: totals.discount,
        deliveryFee: totals.deliveryFee,
        tip: totals.tip,
        total: totals.total,
        paymentMethod: method,
        paymentStatus: paid ? "paid" : "pending",
        address: address,
        specialInstructions: state.cart.specialInstructions,
        scheduledFor: state.cart.scheduledFor,
        tableId: state.cart.tableId,
      };
      if (razorpayDetails) {
        orderPayload.razorpayOrderId = razorpayDetails.orderId;
        orderPayload.razorpayPaymentId = razorpayDetails.paymentId;
      }
      await placeOrder(orderPayload);
      addLoyaltyPoints(Math.floor(totals.total * 0.1));
      clearCart();
      setPlaced(true);
    } catch (e) {
      console.error("Failed to place order:", e);
    }
  };

  const handlePlaceOrder = () => {
    if (state.cart.items.length === 0) return;
    if (payment === "card" || payment === "apple-pay" || payment === "razorpay") {
      setIsPaymentOpen(true);
      return;
    }
    executePlaceOrder("cash", false);
  };

  if (placed) {
    return (
      <main className="relative max-w-full overflow-hidden pt-32 pb-24">
        <section className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto max-w-md text-center"
          >
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#c9a961]/15">
              <svg className="h-10 w-10 text-[#c9a961]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                <path d="M22 4L12 14.01l-3-3" />
              </svg>
            </div>
            <h1 className="font-display text-3xl text-[#f5efe6]">Order Placed!</h1>
            <p className="mt-3 text-sm text-white/60">
              Your order has been confirmed. You will receive a WhatsApp confirmation shortly.
            </p>
            <div className="mt-8 flex w-full flex-col gap-3">
              <Link href="/account" className="btn-gold w-full">
                <span>Track Order</span>
              </Link>
              <Link href="/menu" className="btn-ghost w-full">
                <span>Order More</span>
              </Link>
            </div>
          </motion.div>
        </section>
      </main>
    );
  }

  return (
    <main className="relative pt-32 pb-24">
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="eyebrow">Checkout</div>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="mt-5 font-display text-[clamp(2rem,5vw,3.5rem)] font-medium leading-[1] text-[#f5efe6]">
            Complete your order
          </h1>
        </Reveal>

        <div className="mt-6 flex flex-col gap-6 sm:mt-8 sm:gap-8 lg:mt-10 lg:grid lg:grid-cols-[1fr_400px] lg:gap-10">
          <div className="order-2 w-full max-w-full space-y-6 sm:space-y-8 lg:order-1">
            {/* Order Summary */}
            <Reveal delay={150}>
              <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
                <h2 className="font-display text-lg text-[#f5efe6]">Order Summary</h2>
                <div className="mt-4 space-y-3">
                  {state.cart.items.map((item) => {
                    return (
                      <div key={item.cartId || item.dishId} className="flex items-start justify-between border-b border-white/5 pb-3 last:border-0">
                        <div>
                          <p className="text-sm text-[#f5efe6]">{item.name}</p>
                          {item.customizationSummary && (
                            <p className="mt-0.5 text-[10px] text-[#c9a961]/70">{item.customizationSummary}</p>
                          )}
                          <p className="mt-0.5 text-xs text-white/45">
                            Qty: {item.quantity}
                            {item.customizationExtra ? ` · ₹${item.basePrice} + ₹${item.customizationExtra} each` : ""}
                          </p>
                        </div>
                        <p className="text-sm text-[#c9a961] shrink-0">₹{item.price * item.quantity}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>

            {/* Payment Method */}
            <Reveal delay={200}>
              <div className="rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
                <h2 className="font-display text-lg text-[#f5efe6]">Payment Method</h2>
                <div className="mt-4 space-y-3">
                  {paymentOptions.map((opt) => (
                    <label
                      key={opt.id}
                      className="flex cursor-pointer items-center gap-3 rounded-md border border-white/8 p-4 transition hover:border-[#c9a961]/40"
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={opt.id}
                        checked={payment === opt.id}
                        onChange={() => setPayment(opt.id as typeof payment)}
                        className="accent-[#c9a961]"
                      />
                      <span className="text-sm text-[#f5efe6]">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Sidebar */}
          <Reveal delay={250}>
            <div className="sticky top-28 rounded-lg border border-white/8 bg-[#0a0a0a] p-6">
              <h2 className="font-display text-lg text-[#f5efe6]">Total</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-white/60">
                  <dt>Subtotal</dt>
                  <dd>₹{totals.subtotal}</dd>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <dt>Discount</dt>
                    <dd>−₹{totals.discount}</dd>
                  </div>
                )}
                {state.cart.mode === "delivery" && (
                  <div className="flex justify-between text-white/60">
                    <dt>Delivery</dt>
                    <dd>{totals.deliveryFee === 0 ? "Free" : `₹${totals.deliveryFee}`}</dd>
                  </div>
                )}
                {totals.tip > 0 && (
                  <div className="flex justify-between text-[#c9a961]">
                    <dt>Driver Tip</dt>
                    <dd>₹{totals.tip}</dd>
                  </div>
                )}
                <div className="border-t border-white/10 pt-2">
                  <div className="flex justify-between font-display text-lg text-[#c9a961]">
                    <dt>Total</dt>
                    <dd>₹{totals.total}</dd>
                  </div>
                </div>
              </dl>

              <button onClick={handlePlaceOrder} disabled={state.cart.items.length === 0} className="btn-gold mt-6 w-full disabled:opacity-40">
                <span>Place Order · ₹{totals.total}</span>
              </button>
              <p className="mt-3 max-w-full truncate text-center text-[10px] uppercase tracking-[0.18em] text-white/40">
                {address ? `Delivering to ${address.line1}` : "Add a delivery address"}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        amount={totals.total}
        onSuccess={(method, razorpayDetails) => {
          executePlaceOrder(method, true, razorpayDetails);
        }}
      />
    </main>
  );
}
