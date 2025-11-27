import { useEffect, useRef } from 'react';
import crypto from 'crypto-js';
import Axios from 'axios';

const loadScript = src => new Promise((resolve) => {
  const script = document.createElement('script');
  script.src = src;
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

const RenderRazorpay = ({
  orderId,
  keyId,
  keySecret,
  currency,
  amount,
}) => {

  const baseURL = process.env.REACT_APP_BASE_URL;

  const paymentId = useRef(null);
  const paymentMethod = useRef(null);

  const displayRazorpay = async (options) => {
    const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');

    if (!res) {
      alert('Razorpay SDK failed to load. Check your connection.');
      return;
    }

    const rzp1 = new window.Razorpay(options);

    rzp1.on('payment.submit', (response) => {
      paymentMethod.current = response.method;
    });

    rzp1.on('payment.failed', (response) => {
      paymentId.current = response.error.metadata.payment_id;
    });

    rzp1.open();
  };

  // 💡 Place this HERE ⬇️ (Before useEffect)
  const options = {
    key: keyId,
    amount,
    currency,
    name: 'My Test App',
    order_id: orderId,
    handler: (response) => {
      console.log('Payment Success:', response);
      paymentId.current = response.razorpay_payment_id;

      const succeeded = crypto.HmacSHA256(
        `${orderId}|${response.razorpay_payment_id}`,
        keySecret
      ).toString() === response.razorpay_signature;

      if (succeeded) {
        handlePayment('succeeded', {
          orderId,
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
        });
      } else {
        handlePayment('failed', {
          orderId,
          paymentId: response.razorpay_payment_id,
        });
      }
    },
    modal: {
      confirm_close: true,
      ondismiss: (reason) => {
        if (!reason) handlePayment('cancelled');
        else if (reason === 'timeout') handlePayment('timedout');
        else handlePayment('failed');
      },
    },
    retry: { enabled: false },
    timeout: 900,
  };

  const handlePayment = async (status, details) => {
    console.log('Informing backend:', status, details);
    await Axios.post(baseURL + "api/v1/razorpay/payment", {
      status,
      details,
    });
  };

  useEffect(() => {
    console.log('Initiating Razorpay with options:', options);
    displayRazorpay(options);
  }, []);

  return null;
};

export default RenderRazorpay;
