"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { menu, experiences, getDishCustomizations, type Dish } from "@/app/lib/data";
import { useApp } from "@/app/providers/AppProvider";
import type { Order, OrderStatus, OrderEvent } from "@/app/types";

type Msg = {
  role: "user" | "concierge";
  text: string;
  cta?: { label: string; href: string }[];
  context?: string;
  chips?: string[];
  orderTimeline?: {
    status: OrderStatus;
    events: OrderEvent[];
  };
};

type Memory = {
  messages: Msg[];
  knownFacts: Record<string, string>;
  lastTopic?: string;
  sessionCount: number;
  reorderSuggestions: string[];
};

// ── User Memory Store ──

const MEMORY_KEY_PREFIX = "aria-memory-";

function loadMemory(userId: string): Memory {
  try {
    const raw = localStorage.getItem(MEMORY_KEY_PREFIX + userId);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { messages: [], knownFacts: {}, sessionCount: 0, reorderSuggestions: [] };
}

function saveMemory(userId: string, mem: Memory) {
  try {
    localStorage.setItem(MEMORY_KEY_PREFIX + userId, JSON.stringify(mem));
  } catch {}
}

// ── Fact Extraction Heuristic ──

function extractFacts(text: string, currentFacts: Record<string, string>): Record<string, string> {
  const newFacts = { ...currentFacts };
  const lower = text.toLowerCase();

  // 1. Name detection
  const nameMatch = lower.match(/(?:my name is|call me|i am|i'm)\s+([a-z\s]+)/i);
  if (nameMatch) {
    const rawName = nameMatch[1].trim();
    const words = rawName.split(/\s+/);
    if (words.length > 0 && !["vegetarian", "veg", "nonveg", "hungry", "allergic", "sad", "happy"].includes(words[0])) {
      const name = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      newFacts.name = name;
    }
  }

  // 2. Dietary preference detection
  if (lower.includes("vegetarian") || lower.includes("am veg") || (lower.includes("veg") && (lower.includes("only") || lower.includes("prefer")))) {
    newFacts.diet = "veg";
  } else if (lower.includes("non-veg") || lower.includes("non veg") || lower.includes("eat chicken") || lower.includes("eat meat")) {
    newFacts.diet = "non-veg";
  }

  // 3. Dislikes/allergies detection
  const dislikeMatch = lower.match(/(?:don't like|do not like|hate|no|allergic to)\s+([a-z]+)/);
  if (dislikeMatch) {
    const ingredient = dislikeMatch[1].trim();
    const commonIngredients = ["mushroom", "paneer", "onion", "capsicum", "olive", "corn", "cheese", "chicken"];
    const matched = commonIngredients.find((ing) => ingredient.includes(ing));
    if (matched) {
      newFacts.dislikes = matched;
    }
  }

  // 4. Favorites detection
  const favMatch = lower.match(/(?:favorite is|love|fav is)\s+([a-z\s]+)/);
  if (favMatch) {
    const query = favMatch[1].trim();
    const dish = findDish(query);
    if (dish) {
      newFacts.favorite = dish.name;
    }
  }

  // 5. Address detection
  const addrMatch = lower.match(/(?:deliver to|my address is|i live in|i live at)\s+([a-z0-9\s,]+)/);
  if (addrMatch) {
    newFacts.address = addrMatch[1].trim().split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  }

  return newFacts;
}

// ── Intent Parser ──

type Intent =
  | "greeting"
  | "order"
  | "recommend"
  | "menu_question"
  | "reservation"
  | "account"
  | "vip"
  | "track"
  | "loyalty"
  | "hours"
  | "contact"
  | "customize"
  | "reorder"
  | "feedback"
  | "unknown";

function classifyIntent(text: string): Intent {
  const t = text.toLowerCase();
  if (t.match(/^(hi|hello|hey|good\s*(morning|afternoon|evening)|yo|sup|howdy|namaste)/)) return "greeting";
  if (t.match(/order|delivery|add\s*(to\s*)?cart|i want|i'?d\s+like|send|place\s+order|buy|get\s+me/)) return "order";
  if (t.match(/recommend|suggest|what\s*(should|do)\s*(i|you)|surprise|chef.*choose|mood|craving|feeling\s+(like|for)/)) return "recommend";
  if (t.match(/what(\s*'?s)?\s*(in|on|the|a)|ingredient|price|cost|how\s+much|calorie|vegan|spicy|contains|menu/)) return "menu_question";
  if (t.match(/reserve|table|book|dine.?in|seat|party\s*of|guest/)) return "reservation";
  if (t.match(/account|profile|my\s+info|name|email|phone|address|password/)) return "account";
  if (t.match(/vip|secret|hidden|exclusive|member.*only/)) return "vip";
  if (t.match(/track|where\s*(is|are)|status|live|delivery\s*status|order\s*status|eta/)) return "track";
  if (t.match(/loyalty|points|reward|tier|gold|platinum|member|benefit|perk/)) return "loyalty";
  if (t.match(/hour|open|close|timing|when|today|now/)) return "hours";
  if (t.match(/contact|call|phone|email|message|reach|address|location|map/)) return "contact";
  if (t.match(/customize|modify|change|extra|add.?on|topping|crust|dip|special\s*request/)) return "customize";
  if (t.match(/again|reorder|repeat|same\s*order|last\s*time|previous/)) return "reorder";
  if (t.match(/good|great|love|amazing|bad|terrible|issue|problem|complaint|feedback|review/)) return "feedback";
  return "unknown";
}

// ── Dish Search ──

function findDish(query: string): Dish | undefined {
  const q = query.toLowerCase();
  return menu.find(
    (d) =>
      d.name.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q) ||
      d.category.replace("-", " ").includes(q) ||
      d.tags.some((t) => t.includes(q))
  );
}

function getPersonalizedGreeting(userName: string, mem: Memory): string {
  const name = mem.knownFacts.name || userName.split(" ")[0];
  const visit = mem.sessionCount;

  let greeting = `Hi${name ? `, ${name}` : ""}! 👋 I'm your Robo Assistant. `;

  const diet = mem.knownFacts.diet;
  const dislikes = mem.knownFacts.dislikes;
  const address = mem.knownFacts.address;

  if (diet === "veg") {
    greeting += "I remember you prefer vegetarian options! ";
  }
  if (dislikes) {
    greeting += `Avoiding dishes containing ${dislikes}. `;
  }
  if (address) {
    greeting += `All set for delivery to ${address}. `;
  }

  if (visit === 0) {
    greeting += "I can help you recommend dishes, place orders, reserve tables, check loyalty points, or find delivery status. What can I do for you today?";
  } else {
    greeting += "Welcome back! What are you craving today?";
  }

  return greeting;
}

// ── Main Component ──

export default function Concierge() {
  const { state, addToCart } = useApp();
  const userId = state.user.id;

  const [open, setOpen] = useState(false);
  const [memory, setMemory] = useState<Memory>(() => loadMemory(userId));
  const [messages, setMessages] = useState<Msg[]>(memory.messages.length > 1 ? memory.messages : []);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [flow, setFlow] = useState<{
    type: "recommendation" | "tracking" | null;
    stage: number;
    tempFacts: Record<string, string>;
  }>({ type: null, stage: 0, tempFacts: {} });
  const scrollRef = useRef<HTMLDivElement>(null);

  // Persist memory on change
  useEffect(() => {
    saveMemory(userId, memory);
  }, [memory, userId]);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing]);

  // Greet on first open per session
  useEffect(() => {
    if (open && messages.length === 0) {
      const greeting = getPersonalizedGreeting(state.user.name, memory);
      const initial: Msg = { role: "concierge", text: greeting, context: "greeting" };
      setMessages([initial]);
      setMemory((m) => ({ ...m, messages: [initial], sessionCount: m.sessionCount + 1 }));
    }
  }, [open]);

  // ── Intent Handlers ──

  const handleRecommend = useCallback(
    (input: string, facts: Record<string, string>): Msg => {
      const lower = input.toLowerCase();
      const diet = facts.diet;
      const dislikes = facts.dislikes;

      // Filter menu based on memory
      let availableMenu = menu;
      if (diet === "veg") {
        availableMenu = availableMenu.filter((d) => {
          if (d.category === "nonveg-pizza" || d.category === "chicken") return false;
          if (d.name.toLowerCase().includes("chicken")) return false;
          return true;
        });
      }

      if (dislikes) {
        availableMenu = availableMenu.filter((d) => {
          return !d.description.toLowerCase().includes(dislikes) && !d.name.toLowerCase().includes(dislikes);
        });
      }

      // Craving category detection
      const cravings: { keywords: string[]; category: Dish["category"]; label: string }[] = [
        { keywords: ["pizza", "slice", "pie"], category: "nonveg-pizza", label: "pizza" },
        { keywords: ["veg pizza", "vegetable pizza", "cheese pizza", "margherita"], category: "veg-pizza", label: "veg pizza" },
        { keywords: ["chicken", "non.?veg", "meat", "tikka", "pepperoni"], category: "nonveg-pizza", label: "non-veg" },
        { keywords: ["pasta", "spaghetti", "macaroni", "noodle", "penne"], category: "pasta", label: "pasta" },
        { keywords: ["burger", "sandwich", "patty"], category: "burgers", label: "burger" },
        { keywords: ["fries", "appetizer", "snack", "starter", "garlic bread", "momo"], category: "appetizers", label: "appetizer" },
        { keywords: ["wrap", "roll"], category: "wraps", label: "wrap" },
        { keywords: ["shake", "drink", "beverage", "mocktail", "coffee", "juice"], category: "beverages", label: "drink" },
        { keywords: ["spicy", "hot", "peri"], category: "nonveg-pizza", label: "spicy" },
      ];

      for (const craving of cravings) {
        if (craving.keywords.some((k) => lower.includes(k))) {
          let options = availableMenu.filter((d) => {
            if (craving.category === "nonveg-pizza") {
              return d.category === "veg-pizza" || d.category === "nonveg-pizza";
            }
            return d.category === craving.category;
          });

          if (craving.category === "nonveg-pizza" && diet === "veg") {
            options = availableMenu.filter((d) => d.category === "veg-pizza");
          }

          const pick = options.length > 0 ? options[Math.floor(Math.random() * options.length)] : null;
          if (pick) {
            return {
              role: "concierge",
              text: `Here's a personalized recommendation for you: **${pick.name}** at ₹${pick.price}. ${pick.description}. Shall I add it to your order?`,
              cta: [
                { label: `Add ${pick.name.split("(")[0].trim()}`, href: "/menu" },
                { label: "View all options", href: `/menu` },
              ],
              context: "recommendation",
            };
          }
        }
      }

      // Mood-based recommendations
      const moods: { keywords: string[]; text: string; tag: string }[] = [
        { keywords: ["romantic", "date", "candle", "anniversary"], text: "For a romantic evening, I'd suggest our Farmhouse Pizza with a Blue Berry Shake — a classic pairing.", tag: "popular" },
        { keywords: ["spicy", "hot", "kick", "peri"], text: "Feeling the heat? Try our Peri Peri Chicken Pizza or the Spicy Tripple Tango. They pack a punch!", tag: "spicy" },
        { keywords: ["light", "healthy", "fresh", "salad"], text: "For something lighter, our Veg Wrap or Pasta White Sauce are fresh and satisfying without being heavy.", tag: "vegan" },
        { keywords: ["indulge", "rich", "decadent", "cheat"], text: "Indulge yourself! Our Something Meaty Pizza or Sizzlin Brownie are absolutely decadent.", tag: "protein" },
        { keywords: ["budget", "cheap", "affordable", "cheapest"], text: "Best value picks: Aloo Tikki Burger at ₹59, Veg Pocket at ₹59, or our Tomato Pizza at ₹79!", tag: "budget" },
      ];

      for (const mood of moods) {
        if (mood.keywords.some((k) => lower.includes(k))) {
          let suggestionText = mood.text;
          if (diet === "veg") {
            if (mood.tag === "spicy") {
              suggestionText = "For spicy veg options, I'd recommend the Peppy Paneer or Spicy Triple Tango Pizza!";
            } else if (mood.tag === "protein") {
              suggestionText = "For high-protein veg, try our Paneer Momo (Crispy) or Peppy Paneer Pizza with extra paneer!";
            }
          }
          return { role: "concierge", text: suggestionText, cta: [{ label: `Browse ${mood.tag} items`, href: "/menu" }], context: "recommendation" };
        }
      }

      // Default recommendations
      const options = availableMenu.filter((d) => d.popular || d.signature);
      const signature = options.length > 0 ? options[0] : availableMenu[0];
      if (signature) {
        return {
          role: "concierge",
          text: `I highly recommend our signature **${signature.name}** (₹${signature.price})! ${signature.description}. Shall I open it for you?`,
          cta: [
            { label: "Customize & add", href: "/menu" },
            { label: "See menu", href: "/menu" },
          ],
          context: "recommendation",
        };
      }

      return {
        role: "concierge",
        text: "I can help you choose! Tell me if you prefer vegetarian, spicy, high protein, or a specific craving.",
        cta: [{ label: "Browse menu", href: "/menu" }],
        context: "recommendation",
      };
    },
    []
  );

  const handleOrder = useCallback(
    (input: string): Msg => {
      const lower = input.toLowerCase();

      const dish = findDish(input);
      if (dish) {
        addToCart({
          dishId: dish.id,
          name: dish.name,
          price: dish.price,
          basePrice: dish.price,
          image: dish.image,
          quantity: 1,
        });
        const cust = getDishCustomizations(dish);
        const hasCustomizations = cust.length > 0;
        setMemory((m) => {
          const existing = new Set(m.reorderSuggestions);
          existing.add(dish.id);
          return { ...m, reorderSuggestions: Array.from(existing).slice(-5) };
        });
        return {
          role: "concierge",
          text: hasCustomizations
            ? `I've opened **${dish.name}** (₹${dish.price}) for you. Would you like to customize it with extra toppings or a different crust before I add it to your cart?`
            : `I've added **${dish.name}** (₹${dish.price}) to your cart! ${dish.description}. Anything else you'd like?`,
          cta: hasCustomizations
            ? [
                { label: `Customize ${dish.name.split("(")[0].trim()}`, href: "/menu" },
                { label: "View cart", href: "#" },
              ]
            : [
                { label: "View cart", href: "#" },
                { label: "Order more", href: "/menu" },
              ],
          context: "order",
        };
      }

      if (lower.includes("customize") || lower.includes("modify") || lower.includes("extra") || lower.includes("topping") || lower.includes("crust")) {
        return {
          role: "concierge",
          text: "You can customize any item with extra toppings, cheese burst crust, spice level, and more. Which dish would you like to customize? Just tell me the name!",
          cta: [{ label: "Browse & customize", href: "/menu" }],
          context: "customize",
        };
      }

      return {
        role: "concierge",
        text: "I'd be happy to help you order! Tell me what you're craving — a pizza, pasta, burger, or something else — and I'll find it for you.",
        cta: [
          { label: "Browse menu", href: "/menu" },
          { label: "View combos", href: "/experience" },
        ],
        context: "order",
      };
    },
    [addToCart]
  );

  const handleMenuQuestion = useCallback((input: string, facts: Record<string, string>): Msg => {
    const lower = input.toLowerCase();
    const diet = facts.diet;

    const dish = findDish(input);
    if (dish) {
      const tags = dish.tags.map((t: string) => t).join(", ") || "Classic";
      const cust = getDishCustomizations(dish);
      return {
        role: "concierge",
        text: `**${dish.name}** — ₹${dish.price}\n${dish.description}\n_Category:_ ${dish.subcategory ?? dish.category.replace("-", " ")}\n_Tags:_ ${tags}\n_Customization options:_ ${cust.length} available\n${dish.signature ? "\n★ Signature item" : ""}${dish.popular ? "\n🔥 Popular tonight" : ""}`,
        cta: [
          { label: `Add to cart · ₹${dish.price}`, href: "/menu" },
          { label: "Customize", href: "/menu" },
        ],
        context: "info",
      };
    }

    if (lower.includes("vegan") || lower.includes("vegetarian") || lower.includes("veg") || diet === "veg") {
      const veg = menu.filter((d) => d.tags.includes("vegan") || d.category === "veg-pizza").slice(0, 5);
      return {
        role: "concierge",
        text: `Here are some of our popular vegetarian options: ${veg.map((d) => `${d.name} (₹${d.price})`).join(", ")}. All freshly prepared!`,
        cta: [{ label: "See all veg", href: "/menu" }],
        context: "info",
      };
    }

    const priceMatch = lower.match(/(\d+)\s*(rs|₹)?/);
    if (lower.includes("under") && priceMatch) {
      const maxPrice = parseInt(priceMatch[1]);
      let affordable = menu.filter((d) => d.price <= maxPrice);
      if (diet === "veg") {
        affordable = affordable.filter((d) => d.category !== "nonveg-pizza" && d.category !== "chicken" && !d.name.toLowerCase().includes("chicken"));
      }
      affordable = affordable.slice(0, 5);
      if (affordable.length > 0) {
        return {
          role: "concierge",
          text: `Here are items under ₹${maxPrice}: ${affordable.map((d) => `${d.name} (₹${d.price})`).join(", ")}. Would you like to check them out?`,
          cta: [{ label: "View budget options", href: "/menu" }],
          context: "info",
        };
      }
    }

    return {
      role: "concierge",
      text: "I can look up items on our menu! Ask me about ingredients, prices, or recommendations (e.g. 'what's under 150?').",
      cta: [{ label: "See full menu", href: "/menu" }],
      context: "info",
    };
  }, []);

  const handleReservation = useCallback((input: string): Msg => {
    const lower = input.toLowerCase();
    const partyMatch = lower.match(/(\d+)\s*(people|person|guest|pax)/);
    const partySize = partyMatch ? parseInt(partyMatch[1]) : 2;

    return {
      role: "concierge",
      text: `I'd love to help you reserve a table${partyMatch ? ` for ${partySize} guests` : ""}! You can browse our interactive table map and pick your perfect spot. We have zones for every mood — romantic candlelight, vibrant main hall, cozy private cabins, and our rooftop section.`,
      cta: [
        { label: "Choose a table", href: "/reserve" },
        { label: "View private dining", href: "/private-dining" },
      ],
      context: "reservation",
    };
  }, []);

  const handleTrack = useCallback((): Msg => {
    const activeOrders = state.orders.filter((o) => !["delivered", "cancelled", "served"].includes(o.status));
    if (activeOrders.length === 0) {
      return {
        role: "concierge",
        text: "You don't have any active orders right now. Would you like to place a new one?",
        cta: [
          { label: "Order delivery", href: "/delivery" },
          { label: "Dine in", href: "/dine-in" },
        ],
        context: "track",
      };
    }
    const order = activeOrders[0];
    return {
      role: "concierge",
      text: `Your order **${order.id}** is **${order.status.replace("-", " ")}**! ${order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}. ${order.driverName ? `${order.driverName} is on the way!` : "We'll update you as it progresses."}`,
      cta: [
        { label: "Track live", href: "/account#orders" },
        { label: "Contact support", href: "/contact" },
      ],
      context: "track",
    };
  }, [state.orders]);

  const handleLoyalty = useCallback((): Msg => {
    const user = state.user;
    const nextTier = user.loyaltyTier === "silver" ? { name: "Gold", pointsNeeded: 2000 - user.loyaltyPoints }
      : user.loyaltyTier === "gold" ? { name: "Platinum", pointsNeeded: 5000 - user.loyaltyPoints }
      : null;

    return {
      role: "concierge",
      text: `You're currently **${user.loyaltyTier.toUpperCase()}** tier with **${user.loyaltyPoints.toLocaleString()} points**.${nextTier ? ` You need ${nextTier.pointsNeeded} more points to reach **${nextTier.name}**.` : " You're at our highest tier — enjoy your Platinum perks!"} Spend to date: ₹${user.totalSpend.toLocaleString()} across ${user.visits} visits.${user.vipUnlocked ? "\n\n✨ VIP menu unlocked!" : ""}`,
      cta: [
        { label: "View rewards", href: "/loyalty" },
        { label: "VIP menu", href: "/vip" },
      ],
      context: "loyalty",
    };
  }, [state.user]);

  const handleAccount = useCallback((): Msg => {
    return {
      role: "concierge",
      text: `Here's what I know about you:\n• **Name:** ${state.user.name}\n• **Email:** ${state.user.email}\n• **Phone:** ${state.user.phone}\n• **Tier:** ${state.user.loyaltyTier.toUpperCase()}\n• **Points:** ${state.user.loyaltyPoints.toLocaleString()}\n• **Visits:** ${state.user.visits}\n• **Member since:** ${new Date(state.user.memberSince).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}\n• **Addresses:** ${state.user.addresses.length} saved\n\nYou can update your profile in your account settings.`,
      cta: [
        { label: "Edit profile", href: "/account" },
        { label: "Order history", href: "/account#orders" },
      ],
      context: "account",
    };
  }, [state.user]);

  const handleVIP = useCallback((): Msg => {
    if (state.user.vipUnlocked) {
      return {
        role: "concierge",
        text: "Your Platinum status unlocks our exclusive VIP menu! Tonight's special selections are available — limited quantities, order soon.",
        cta: [
          { label: "View VIP menu", href: "/vip" },
          { label: "Order now", href: "/delivery" },
        ],
        context: "vip",
      };
    }
    return {
      role: "concierge",
      text: `The VIP menu is available for Gold and Platinum members. You're currently **${state.user.loyaltyTier.toUpperCase()}** with ${state.user.loyaltyPoints.toLocaleString()} points. Keep ordering to unlock exclusive perks!`,
      cta: [
        { label: "View rewards", href: "/loyalty" },
        { label: "See menu", href: "/menu" },
      ],
      context: "vip",
    };
  }, [state.user]);

  const handleHours = useCallback((): Msg => {
    return {
      role: "concierge",
      text: "We're open **Mon – Sun, 11:00 AM – 11:00 PM**. Come on in for lunch, dinner, or a late-evening bite!",
      cta: [
        { label: "Contact us", href: "/contact" },
        { label: "Reserve a table", href: "/reserve" },
      ],
      context: "hours",
    };
  }, []);

  const handleContact = useCallback((): Msg => {
    return {
      role: "concierge",
      text: `You can reach us at:\n• **Phone:** ${state.user.phone || "94 700 18 603"}\n• **Email:** contact@downtownpizza.in\n• **Address:** 2nd Floor, Pragati Tower, Opp. St. Karen's Secondary School, Khagaul Road, Patna\n\nOr visit our contact page to send a message directly.`,
      cta: [
        { label: "Contact form", href: "/contact" },
        { label: "Get directions", href: "/contact" },
      ],
      context: "contact",
    };
  }, []);

  const handleReorder = useCallback((): Msg => {
    if (memory.reorderSuggestions.length > 0) {
      const ids = memory.reorderSuggestions.slice(-3);
      const dishes = ids.map((id) => menu.find((d) => d.id === id)).filter(Boolean) as Dish[];
      if (dishes.length > 0) {
        dishes.forEach((d) => {
          addToCart({ dishId: d.id, name: d.name, price: d.price, basePrice: d.price, image: d.image, quantity: 1 });
        });
        return {
          role: "concierge",
          text: `I remember! Adding your favorites to the cart: ${dishes.map((d) => d.name).join(", ")}. All set — want anything else?`,
          cta: [
            { label: "View cart", href: "#" },
            { label: "Checkout", href: "/checkout" },
          ],
          context: "reorder",
        };
      }
    }
    const past = state.orders.filter((o) => ["delivered", "served"].includes(o.status));
    if (past.length > 0) {
      const lastItems = past[past.length - 1].items;
      lastItems.forEach((i) => {
        addToCart({ dishId: i.dishId, name: i.name, price: i.price, basePrice: i.basePrice, image: i.image, quantity: 1 });
      });
      return {
        role: "concierge",
        text: `Reordering your last order: ${lastItems.map((i) => `${i.quantity}× ${i.name}`).join(", ")}. Added to cart!`,
        cta: [
          { label: "View cart", href: "#" },
          { label: "Checkout", href: "/checkout" },
        ],
        context: "reorder",
      };
    }
    return {
      role: "concierge",
      text: "I don't have any previous orders to reorder from. Let's start fresh! What are you in the mood for?",
      cta: [{ label: "Browse menu", href: "/menu" }],
      context: "reorder",
    };
  }, [memory.reorderSuggestions, state.orders, addToCart]);

  const handleFeedback = useCallback((): Msg => {
    return {
      role: "concierge",
      text: "We'd love to hear your thoughts! Your feedback helps us serve you better. You can leave a review or report any issues through our contact page.",
      cta: [
        { label: "Leave a review", href: "/contact" },
        { label: "Report an issue", href: "/contact" },
      ],
      context: "feedback",
    };
  }, []);

  // ── Main Send Function ──

  const send = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      const userMsg: Msg = { role: "user", text };
      setMessages((m) => [...m, userMsg]);
      setInput("");
      setTyping(true);

      setTimeout(() => {
        const updatedFacts = extractFacts(text, memory.knownFacts);
        const intent = classifyIntent(text);
        let reply: Msg;

        // ── flow interceptor ──
        if (flow.type === "recommendation") {
          if (flow.stage === 1) {
            // Category Selected
            const categoryMatch = text.toLowerCase();
            let categoryKey: Dish["category"] | "all" = "all";
            if (categoryMatch.includes("pizza")) categoryKey = "veg-pizza";
            else if (categoryMatch.includes("burger")) categoryKey = "burgers";
            else if (categoryMatch.includes("pasta")) categoryKey = "pasta";
            else if (categoryMatch.includes("drink") || categoryMatch.includes("dessert") || categoryMatch.includes("shake")) categoryKey = "beverages";
            else if (categoryMatch.includes("side") || categoryMatch.includes("momo") || categoryMatch.includes("fries") || categoryMatch.includes("pocket") || categoryMatch.includes("garlic")) categoryKey = "appetizers";

            const nextFacts = { ...flow.tempFacts, category: categoryKey };
            reply = {
              role: "concierge",
              text: "Got it! Next: Do you have any dietary preferences (like Vegetarian 🌱 or Non-Vegetarian 🍗) or any toppings/ingredients you want to avoid?",
              chips: ["🌱 Vegetarian", "🍗 Non-Veg", "No Mushrooms 🍄", "No Paneer 🧀", "🍃 No Preference"],
              context: "recommendation",
            };
            setFlow({ type: "recommendation", stage: 2, tempFacts: nextFacts });
          } else if (flow.stage === 2) {
            // Dietary constraints selected
            const cleanText = text.toLowerCase();
            let diet = flow.tempFacts.diet || "";
            let dislikes = flow.tempFacts.dislikes || "";

            if (cleanText.includes("vegetarian") || (cleanText.includes("veg") && !cleanText.includes("non"))) {
              diet = "veg";
            } else if (cleanText.includes("non-veg") || cleanText.includes("non veg")) {
              diet = "non-veg";
            }

            const commonIngredients = ["mushroom", "paneer", "onion", "capsicum", "olive", "corn", "cheese", "chicken"];
            const matchedDislike = commonIngredients.find((ing) => cleanText.includes(ing));
            if (matchedDislike) {
              dislikes = matchedDislike;
            }

            const nextFacts = { ...flow.tempFacts, diet, dislikes };
            reply = {
              role: "concierge",
              text: "Understood! Lastly, what flavor profile are you craving today?",
              chips: ["Spicy 🔥", "Extra Cheesy 🧀", "Rich & Creamy 🥛", "Mild & Fresh 🍃"],
              context: "recommendation",
            };
            setFlow({ type: "recommendation", stage: 3, tempFacts: nextFacts });
          } else if (flow.stage === 3) {
            // Taste Profile Selected
            const taste = text.toLowerCase();
            const category = flow.tempFacts.category;
            const diet = flow.tempFacts.diet;
            const dislikes = flow.tempFacts.dislikes;

            let availableMenu = menu;
            if (diet === "veg") {
              availableMenu = availableMenu.filter((d) => {
                if (d.category === "nonveg-pizza" || d.category === "chicken") return false;
                if (d.name.toLowerCase().includes("chicken")) return false;
                return true;
              });
            }
            if (dislikes) {
              availableMenu = availableMenu.filter((d) => {
                return !d.description.toLowerCase().includes(dislikes) && !d.name.toLowerCase().includes(dislikes);
              });
            }
            if (category && category !== "all") {
              availableMenu = availableMenu.filter((d) => {
                if (category === "veg-pizza") {
                  return d.category === "veg-pizza" || d.category === "nonveg-pizza";
                }
                return d.category === category;
              });
              if (category === "veg-pizza" && diet === "veg") {
                availableMenu = availableMenu.filter((d) => d.category === "veg-pizza");
              }
            }

            let flavorMatches = availableMenu;
            if (taste.includes("spicy")) {
              flavorMatches = availableMenu.filter((d) => d.tags.includes("spicy") || d.name.toLowerCase().includes("spicy") || d.name.toLowerCase().includes("peri") || d.name.toLowerCase().includes("chilli"));
            } else if (taste.includes("cheese") || taste.includes("cheesy")) {
              flavorMatches = availableMenu.filter((d) => d.name.toLowerCase().includes("cheese") || d.description.toLowerCase().includes("cheese") || d.name.toLowerCase().includes("paneer"));
            } else if (taste.includes("creamy") || taste.includes("rich")) {
              flavorMatches = availableMenu.filter((d) => d.description.toLowerCase().includes("creamy") || d.name.toLowerCase().includes("white sauce") || d.description.toLowerCase().includes("white sauce") || d.description.toLowerCase().includes("makhani"));
            } else if (taste.includes("mild") || taste.includes("fresh")) {
              flavorMatches = availableMenu.filter((d) => !d.tags.includes("spicy") && !d.name.toLowerCase().includes("chilli"));
            }

            const finalOptions = flavorMatches.length > 0 ? flavorMatches : availableMenu;
            const pick = finalOptions[Math.floor(Math.random() * finalOptions.length)];

            if (pick) {
              const matchesText = [];
              if (diet === "veg") matchesText.push("Vegetarian 🌱");
              if (dislikes) matchesText.push(`No ${dislikes} 🚫`);
              matchesText.push(`${taste.split(" ")[0]} flavor`);

              reply = {
                role: "concierge",
                text: `I've found the perfect match for your cravings (${matchesText.join(", ")}):\n\n**${pick.name}** at ₹${pick.price}.\n${pick.description}.\n\nWould you like to customize it or add it straight to your cart?`,
                cta: [
                  { label: `Add ${pick.name.split("(")[0].trim()}`, href: "/menu" },
                  { label: "Check menu", href: "/menu" },
                ],
                context: "recommendation",
              };
            } else {
              reply = {
                role: "concierge",
                text: "I couldn't find a matching dish, but our Chef highly recommends the **Farmhouse (M)** pizza! Shall I add it to your order?",
                cta: [{ label: "Order Farmhouse", href: "/menu" }],
                context: "recommendation",
              };
            }

            // Save facts permanently
            const finalFacts = { ...memory.knownFacts, ...flow.tempFacts };
            setMemory((mem) => ({ ...mem, knownFacts: finalFacts }));
            setFlow({ type: null, stage: 0, tempFacts: {} });
          }
        } else if (flow.type === "tracking") {
          const searchInput = text.toLowerCase().trim().replace(/\s+/g, "");
          const matches = state.orders.filter((o) => {
            const cleanPhone = o.customerPhone.replace(/\s+/g, "");
            const cleanEmail = (o.customerEmail || "").toLowerCase().trim();
            const cleanName = o.customerName.toLowerCase().replace(/\s+/g, "");
            const cleanId = o.id.toLowerCase().trim();

            return (
              cleanId.includes(searchInput) ||
              cleanPhone.includes(searchInput) ||
              cleanEmail.includes(searchInput) ||
              cleanName.includes(searchInput)
            );
          });

          if (matches.length === 1) {
            const match = matches[0];
            reply = {
              role: "concierge",
              text: `Found your order **${match.id}**! Here is your real-time status and delivery details:\n\n• **Items:** ${match.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}\n• **Mode:** ${match.type.toUpperCase()}\n• **Estimated Time:** ${match.estimatedTime || "15 mins"}\n• **Total Paid:** ₹${match.total}\n• **Status:** ${match.status.toUpperCase()}`,
              orderTimeline: {
                status: match.status,
                events: match.timeline || [],
              },
              cta: [
                { label: "Live map tracking", href: `/track/${match.id}` },
                { label: "Support center", href: "/contact" },
              ],
              context: "track",
            };
            setFlow({ type: null, stage: 0, tempFacts: {} });
          } else if (matches.length > 1) {
            reply = {
              role: "concierge",
              text: `I found ${matches.length} orders matching your details. Please click one below to track:`,
              chips: matches.map((o) => o.id),
              context: "track",
            };
          } else {
            reply = {
              role: "concierge",
              text: `I couldn't find any orders matching **"${text}"**. Please double check the details and try again, or enter your registered phone number/email:`,
              chips: state.orders.slice(-3).map((o) => o.id),
              context: "track",
            };
          }
        } else {
          // Standard intents
          switch (intent) {
            case "greeting":
              reply = {
                role: "concierge",
                text: `Hi ${updatedFacts.name || state.user.name.split(" ")[0]}! 🤖 I'm your Robo Assistant. I can recommend dishes, take your order, help with reservations, check your loyalty status, or answer questions about our menu. What would you like?`,
                cta: [
                  { label: "Recommend something", href: "/menu" },
                  { label: "Track my order", href: "/account#orders" },
                  { label: "Check rewards", href: "/loyalty" },
                ],
                context: "greeting",
              };
              break;
            case "order":
              reply = handleOrder(text);
              break;
            case "recommend":
              reply = {
                role: "concierge",
                text: "I'd love to help you find the perfect dish! Let's find your preference step-by-step.\n\nFirst, what category of food are you craving today?",
                chips: ["🍕 Pizza", "🍔 Burgers", "🍝 Pasta", "🍹 Shakes & Drinks", "🍟 Sides"],
                context: "recommendation",
              };
              setFlow({ type: "recommendation", stage: 1, tempFacts: {} });
              break;
            case "menu_question":
              reply = handleMenuQuestion(text, updatedFacts);
              break;
            case "reservation":
              reply = handleReservation(text);
              break;
            case "account":
              reply = handleAccount();
              break;
            case "vip":
              reply = handleVIP();
              break;
            case "track":
              const activeOrders = state.orders.filter((o) => !["delivered", "cancelled", "served"].includes(o.status));
              const trackerChips = state.orders.slice(-3).map((o) => o.id);
              reply = {
                role: "concierge",
                text: activeOrders.length > 0
                  ? "I can track your orders! Please enter your Order ID, Phone Number, or Email, or click one of your recent orders below to track it live:"
                  : "Let's lookup your order status. Please enter your Order ID, Phone Number, or Email address associated with your order:",
                chips: trackerChips,
                context: "track",
              };
              setFlow({ type: "tracking", stage: 1, tempFacts: {} });
              break;
            case "loyalty":
              reply = handleLoyalty();
              break;
            case "hours":
              reply = handleHours();
              break;
            case "contact":
              reply = handleContact();
              break;
            case "customize":
              reply = {
                role: "concierge",
                text: "You can customize any pizza with extra toppings (+₹20-50), choose your crust (Normal, Thin, or Cheese Burst +₹50), and set your spice level. For other items, add-ons like extra cheese, patty, or dips are available. Which dish would you like to customize?",
                cta: [
                  { label: "Browse menu", href: "/menu" },
                  { label: "See customization options", href: "/menu" },
                ],
                context: "customize",
              };
              break;
            case "reorder":
              reply = handleReorder();
              break;
            case "feedback":
              reply = handleFeedback();
              break;
            default:
              reply = {
                role: "concierge",
                text: "I'm not sure I understood that, but I'm always learning! Here's what I can help with: **ordering**, **recommendations**, **reservations**, **tracking orders**, **loyalty points**, **menu info**, or **contact details**. What are you looking for?",
                cta: [
                  { label: "Help me choose", href: "/menu" },
                  { label: "View my account", href: "/account" },
                  { label: "Reserve a table", href: "/reserve" },
                ],
                context: "unknown",
              };
          }
        }

        setMessages((m) => [...m, reply]);
        setMemory((mem) => {
          const updated = {
            ...mem,
            messages: [...mem.messages, userMsg, reply],
            knownFacts: updatedFacts,
            lastTopic: reply.context ?? intent,
          };
          return updated;
        });
        setTyping(false);
      }, 700 + Math.random() * 600);
    },
    [
      state.orders,
      state.user,
      memory.knownFacts,
      flow,
      handleOrder,
      handleRecommend,
      handleMenuQuestion,
      handleReservation,
      handleAccount,
      handleVIP,
      handleTrack,
      handleLoyalty,
      handleHours,
      handleContact,
      handleReorder,
      handleFeedback,
    ]
  );

  return (
    <>
      {/* Trigger Button - Robot Assistant with Hi */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 left-3 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-[#c9a961]/30 bg-gradient-to-br from-[#0a0a0a] to-[#1a1a1a] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.6)] backdrop-blur-md transition-all duration-300 hover:border-[#c9a961] hover:shadow-[0_0_30px_-5px_rgba(201,169,97,0.3)] sm:left-5 sm:h-16 sm:w-16"
        aria-label="Toggle Robo Assistant"
      >
        <motion.div
          animate={{ rotate: open ? 180 : 0, scale: open ? 0.85 : 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="relative flex h-full w-full items-center justify-center"
        >
          {open ? (
            <svg className="h-6 w-6 text-[#c9a961]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          ) : (
            <>
              <div className="relative flex h-full w-full items-center justify-center">
                {/* Robot Face */}
                <svg className="h-8 w-8 text-[#c9a961]" viewBox="0 0 40 40" fill="none">
                  <rect x="8" y="12" width="24" height="18" rx="4" stroke="currentColor" strokeWidth="1.5" fill="rgba(201,169,97,0.1)" />
                  <rect x="12" y="4" width="6" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
                  <rect x="22" y="4" width="6" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
                  <circle cx="16" cy="21" r="2" fill="currentColor" />
                  <circle cx="24" cy="21" r="2" fill="currentColor" />
                  <path d="M 17 27 Q 20 30 23 27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  <circle cx="20" cy="10" r="1.5" fill="currentColor" />
                </svg>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
                </span>
                <span className="absolute -top-1 -left-1 text-[8px] font-bold text-emerald-400 bg-black/80 px-1 rounded-full">Hi</span>
              </div>
            </>
          )}
        </motion.div>
      </button>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ duration: 0.4 }}
            className="fixed bottom-24 left-3 z-[65] flex h-[70vh] max-h-[560px] w-[calc(100vw-1.5rem)] sm:w-[380px] max-w-full flex-col overflow-hidden rounded-lg border border-[#c9a961]/30 bg-[#0a0a0a]/95 shadow-2xl backdrop-blur-xl sm:left-5 sm:max-w-[calc(100vw-2.5rem)]"
          >
            {/* Header - Robot Assistant */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#e8c87a] via-[#c9a961] to-[#b08d3e]"
                >
                  <svg className="h-6 w-6 text-[#0a0a0a]" viewBox="0 0 40 40" fill="none">
                    <rect x="8" y="12" width="24" height="18" rx="4" stroke="currentColor" strokeWidth="1.5" fill="rgba(0,0,0,0.15)" />
                    <rect x="12" y="4" width="6" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
                    <rect x="22" y="4" width="6" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
                    <circle cx="16" cy="21" r="2" fill="currentColor" />
                    <circle cx="24" cy="21" r="2" fill="currentColor" />
                    <path d="M 17 27 Q 20 30 23 27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  </svg>
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
                  </span>
                </motion.div>
                <div>
                  <p className="font-display text-sm text-[#f5efe6]">Robo Assistant</p>
                  <p className="text-[9px] uppercase tracking-[0.22em] text-emerald-300">Online · Smart concierge</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden text-[8px] uppercase tracking-wider text-white/30 sm:inline">
                  {state.user.loyaltyTier.toUpperCase()}
                </span>
                <button
                  onClick={() => setOpen(false)}
                  className="text-white/45 transition hover:text-[#f5efe6]"
                  aria-label="Close"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Memory Indicator Banner */}
            {Object.keys(memory.knownFacts).length > 0 && (
              <div className="bg-[#c9a961]/10 border-b border-[#c9a961]/25 px-5 py-2.5 flex items-center justify-between text-[10px] text-[#d4b876]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold uppercase tracking-wider">🤖 I remember:</span>
                  {memory.knownFacts.name && <span className="bg-black/30 px-1.5 py-0.5 rounded border border-white/5">Name: {memory.knownFacts.name}</span>}
                  {memory.knownFacts.diet && <span className="bg-black/30 px-1.5 py-0.5 rounded border border-white/5">Diet: {memory.knownFacts.diet === "veg" ? "Vegetarian 🌱" : "Non-Veg 🍗"}</span>}
                  {memory.knownFacts.dislikes && <span className="bg-black/30 px-1.5 py-0.5 rounded border border-white/5">No {memory.knownFacts.dislikes} 🚫</span>}
                  {memory.knownFacts.favorite && <span className="bg-black/30 px-1.5 py-0.5 rounded border border-white/5">Fav: {memory.knownFacts.favorite}</span>}
                  {memory.knownFacts.address && <span className="bg-black/30 px-1.5 py-0.5 rounded border border-white/5 truncate max-w-[120px]">To: {memory.knownFacts.address}</span>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMemory((m) => ({ ...m, knownFacts: {} }));
                  }}
                  className="underline hover:text-white transition ml-2 shrink-0 text-[8px] uppercase tracking-wider"
                >
                  Clear
                </button>
              </div>
            )}

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed break-words ${
                      m.role === "user"
                        ? "rounded-br-sm bg-[#c9a961] text-[#0a0a0a]"
                        : "rounded-bl-sm border border-white/10 bg-white/[0.04] text-white/85"
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>
                    
                    {/* Render Interactive Selection Chips */}
                    {m.chips && m.chips.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5 justify-start">
                        {m.chips.map((chip) => (
                          <button
                            key={chip}
                            onClick={() => send(chip)}
                            className="rounded-full border border-[#c9a961] bg-[#c9a961]/10 px-2.5 py-1 text-[10px] text-[#c9a961] transition hover:bg-[#c9a961]/25 font-medium min-h-[44px]"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Render Custom Graphical Timeline for Order Tracking */}
                    {m.orderTimeline && (
                      <div className="mt-4 rounded-xl border border-white/5 bg-black/40 p-4">
                        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                          <span className="text-[10px] uppercase tracking-wider text-white/45 font-semibold">Status Timeline</span>
                          <span className="text-[10px] font-bold text-[#c9a961] uppercase tracking-wider">
                            {m.orderTimeline.status.replace("-", " ")}
                          </span>
                        </div>
                        
                        <div className="relative pl-6 space-y-4">
                          <div className="absolute left-2.5 top-1.5 bottom-1.5 w-0.5 bg-white/10" />
                          
                          {(() => {
                            const statuses: { id: OrderStatus; label: string }[] = [
                              { id: "placed", label: "Order Placed" },
                              { id: "confirmed", label: "Confirmed by Kitchen" },
                              { id: "preparing", label: "Preparing Food" },
                              { id: "ready", label: "Food Ready" },
                              { id: "on-the-way", label: "On the Way" },
                              { id: "delivered", label: "Delivered" },
                            ];
                            
                            const currentIndex = statuses.findIndex((s) => s.id === m.orderTimeline?.status);
                            
                            return statuses.map((s, idx) => {
                              const isCompleted = idx <= currentIndex;
                              const isCurrent = s.id === m.orderTimeline?.status;
                              
                              return (
                                <div key={s.id} className="relative flex flex-col justify-start">
                                  <div 
                                    className={`absolute -left-[23px] top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border text-[8px] transition ${
                                      isCurrent 
                                        ? "border-[#c9a961] bg-black text-[#c9a961] shadow-[0_0_8px_rgba(201,169,97,0.4)]" 
                                        : isCompleted 
                                          ? "border-emerald-500 bg-emerald-500 text-black font-bold" 
                                          : "border-white/10 bg-zinc-900 text-white/20"
                                    }`}
                                  >
                                    {isCompleted && !isCurrent ? "✓" : idx + 1}
                                  </div>
                                  
                                  <span className={`text-[11px] font-medium transition ${isCurrent ? "text-[#c9a961]" : isCompleted ? "text-white/80" : "text-white/35"}`}>
                                    {s.label}
                                  </span>
                                  
                                  {isCurrent && m.orderTimeline?.events.find((e) => e.status === s.id) && (
                                    <span className="text-[9px] text-white/45 mt-0.5 leading-tight">
                                      {m.orderTimeline.events.find((e) => e.status === s.id)?.message}
                                    </span>
                                  )}
                                </div>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    )}

                    {m.cta && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {m.cta.map((c, ci) => {
                          const isCartAction = c.href === "#";
                          return isCartAction ? (
                            <button
                              key={ci}
                              onClick={() => {
                                window.dispatchEvent(new Event("open-cart"));
                                setOpen(false);
                              }}
                              className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#c9a961]/40 bg-[#c9a961]/10 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] text-[#c9a961] hover:bg-[#c9a961]/20"
                            >
                              {c.label} →
                            </button>
                          ) : (
                            <Link
                              key={ci}
                              href={c.href}
                              onClick={() => setOpen(false)}
                              className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#c9a961]/40 bg-[#c9a961]/10 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] text-[#c9a961] hover:bg-[#c9a961]/20"
                            >
                              {c.label} →
                            </Link>
                          );
                        })}
                      </div>
                    )}
                    {m.role === "concierge" && m.context && (
                      <div className="mt-2 flex items-center gap-1.5 opacity-40">
                        <svg className="h-2.5 w-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" />
                          <path d="M12 6v6l4 2" />
                        </svg>
                        <span className="text-[7px] uppercase tracking-wider">{m.context}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.04] px-4 py-3">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-[#c9a961]"
                        style={{ animation: `pulse-soft 1.4s ease-in-out ${i * 0.2}s infinite` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick suggestions */}
            <div className="flex flex-wrap gap-1.5 border-t border-white/10 px-5 py-3">
              {memory.reorderSuggestions.length > 0 && (
                <button onClick={() => send("Reorder my favorites")} className="rounded-full border border-[#c9a961]/30 bg-[#c9a961]/5 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-[#c9a961] transition hover:bg-[#c9a961]/15 min-h-[44px]">
                  🔄 Reorder
                </button>
              )}
              {["Recommend", "Track order", "My rewards", "Reserve table"].map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-white/10 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-white/60 transition hover:border-[#c9a961] hover:text-[#c9a961] min-h-[44px]"
                >
                  {s}
                </button>
              ))}
              {(Object.keys(memory.knownFacts).length > 0 || flow.type) && (
                <button
                  onClick={() => {
                    setMemory((m) => ({ ...m, knownFacts: {}, messages: [] }));
                    setFlow({ type: null, stage: 0, tempFacts: {} });
                    setMessages([{ role: "concierge", text: "Memory and chat history cleared! How can I help you today?", context: "system" }]);
                  }}
                  className="rounded-full border border-rose-500/20 bg-rose-500/5 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-rose-400 transition hover:bg-rose-500/15 min-h-[44px]"
                >
                  🗑️ Clear Memory
                </button>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 border-t border-white/10 px-5 py-4"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={flow.type === "tracking" ? "Enter Order ID, Phone or Email..." : `Ask me, ${memory.knownFacts.name || state.user.name.split(" ")[0]}...`}
                className="flex-1 bg-transparent text-sm text-[#f5efe6] outline-none placeholder:text-white/30"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c9a961] text-[#0a0a0a] transition hover:bg-[#e8c87a] disabled:opacity-40"
                aria-label="Send"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
