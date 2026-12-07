import api from "../api/axios";

/**
 * Opens Razorpay checkout for the given booking amount, verifies signature on backend,
 * and resolves with { paymentId, orderId } once verified.
 */
export async function processRazorpayPayment({
  amount,
  description,
  patientName,
  patientEmail,
  patientPhone,
}) {
  if (typeof window === "undefined" || !window.Razorpay) {
    throw new Error(
      "Razorpay Checkout SDK is not loaded. Please check your connection and refresh."
    );
  }

  const orderRes = await api.post("/api/payment/create-order", { amount });
  const { order, keyId } = orderRes.data || {};

  if (!order?.id || !keyId) {
    throw new Error("Unable to initialize Razorpay order.");
  }

  return new Promise((resolve, reject) => {
    let settled = false;

    const rzp = new window.Razorpay({
      key: keyId,
      amount: order.amount,
      currency: order.currency || "INR",
      name: "MediCare Hospital",
      description: description || "MediCare Appointment Booking",
      order_id: order.id,
      prefill: {
        name: patientName || "",
        email: patientEmail || "",
        contact: patientPhone || "",
      },
      theme: {
        color: "#0f766e",
      },
      modal: {
        ondismiss: () => {
          if (!settled) {
            settled = true;
            reject(new Error("Payment was cancelled."));
          }
        },
      },
      handler: async (response) => {
        try {
          const verifyRes = await api.post("/api/payment/verify", {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          if (!verifyRes.data?.success) {
            throw new Error(
              verifyRes.data?.message || "Payment verification failed."
            );
          }

          if (!settled) {
            settled = true;
            resolve({
              paymentId: verifyRes.data.paymentId,
              orderId: verifyRes.data.orderId,
            });
          }
        } catch (err) {
          if (!settled) {
            settled = true;
            reject(
              new Error(
                err.response?.data?.message ||
                  err.message ||
                  "Payment verification failed."
              )
            );
          }
        }
      },
    });

    rzp.on("payment.failed", (response) => {
      if (!settled) {
        settled = true;
        reject(
          new Error(
            response?.error?.description ||
              "Payment failed. Please try again or pay at the clinic."
          )
        );
      }
    });

    rzp.open();
  });
}
