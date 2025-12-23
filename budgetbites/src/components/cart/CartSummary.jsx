import React, { useEffect, useState } from "react";
import { useCart } from "../../contexts/CartContext";
import { formatPrice } from "../../utils/helpers";

const CartSummary = ({ user }) => {
  const { items, removeFromCart, updateQuantity, getTotalPrice } = useCart();
  const [payHereLoaded, setPayHereLoaded] = useState(false);

  // ✅ Load PayHere script once
  useEffect(() => {
    if (!window.payhere) {
      const script = document.createElement("script");
      script.src = "https://www.payhere.lk/lib/payhere.js";
      script.async = true;
      script.onload = () => setPayHereLoaded(true);
      document.body.appendChild(script);
    } else {
      setPayHereLoaded(true);
    }
  }, []);

  const handleCheckout = async () => {
    if (items.length === 0) return;

    const orderId = "Order_" + Date.now();
    const amount = getTotalPrice().toFixed(2);

    try {
      // 1️⃣ Save order in backend
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/payment/create`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_id: orderId,
            amount,
            currency: "LKR",
            first_name: user?.firstName || "Test",
            last_name: user?.lastName || "User",
            email: user?.email || "test@example.com",
            phone: user?.phone || "0771234567",
            items: items.map((i) => i.name).join(","),
          }),
        }
      );

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const paymentData = await response.json();

      // 2️⃣ Start PayHere payment
      if (window.payhere && payHereLoaded) {
        window.payhere.startPayment(paymentData);
      } else {
        alert("PayHere script not loaded yet!");
      }
    } catch (err) {
      console.error("Checkout failed:", err);
      alert("Checkout failed. Check console for details.");
    }
  };

  return (
    <div className="fixed right-5 bottom-5 w-80 bg-gradient-to-br from-green-100 via-white to-green-50 rounded-2xl shadow-2xl p-5 border border-green-200">
      <h2 className="text-2xl font-bold text-green-700 mb-4 flex items-center gap-2">
        <span className="text-xl">🛒</span> Shopping Cart
      </h2>

      {items.length === 0 && (
        <p className="text-gray-500 text-center py-6 italic">
          Your cart is empty
        </p>
      )}

      <div className="max-h-60 overflow-y-auto mt-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center py-3 border-b"
          >
            <div className="flex flex-col">
              <span className="font-medium text-gray-800">{item.name}</span>
              <span className="text-sm text-gray-500">
                {formatPrice(item.price)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  updateQuantity(item.id, Math.max(1, item.quantity - 1))
                }
                className="bg-red-100 hover:bg-red-200 text-red-600 px-2 rounded"
              >
                -
              </button>
              <span className="font-medium">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="bg-green-100 hover:bg-green-200 text-green-600 px-2 rounded"
              >
                +
              </button>
              <button
                onClick={() => removeFromCart(item.id)}
                className="text-red-500 hover:text-red-700 ml-2"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {items.length > 0 && (
        <>
          <h3 className="text-right font-bold text-lg mt-3 text-green-700">
            Total: {formatPrice(getTotalPrice())}
          </h3>
          <button
            onClick={handleCheckout}
            className="mt-4 w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg font-medium shadow-md transition"
          >
            Checkout ({formatPrice(getTotalPrice())})
          </button>
        </>
      )}
    </div>
  );
};

export default CartSummary;
