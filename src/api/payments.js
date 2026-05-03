import { apiRequest, withRetry } from './client';
import { BRAND_NAME } from '../config/appConfig';

const RAZORPAY_CHECKOUT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

let razorpayScriptPromise = null;

export const createRazorpayOrder = async (orderId) => {
  return apiRequest('/payments/razorpay/create-order', {
    method: 'POST',
    body: { order_id: orderId },
    errorMessage: 'Payment initialization failed',
  });
};

export const verifyRazorpayPayment = async (paymentResponse) => {
  return apiRequest('/payments/razorpay/verify-payment', {
    method: 'POST',
    body: {
      razorpay_order_id: paymentResponse.razorpay_order_id,
      razorpay_payment_id: paymentResponse.razorpay_payment_id,
      razorpay_signature: paymentResponse.razorpay_signature,
    },
    errorMessage: 'Payment verification failed',
  });
};

export const loadRazorpayCheckout = () => {
  if (window.Razorpay) {
    return Promise.resolve();
  }

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = withRetry(() => new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = RAZORPAY_CHECKOUT_URL;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        razorpayScriptPromise = null;
        reject(new Error('Unable to load Razorpay Checkout. Please check your connection and try again.'));
      };
      document.body.appendChild(script);
    }), { retries: 2, retryDelay: 700 });
  }

  return razorpayScriptPromise;
};

export const openRazorpayCheckout = async ({ paymentSetup, order, customer }) => {
  await loadRazorpayCheckout();

  const providerOrder = paymentSetup.provider_order;

  if (!paymentSetup.razorpay_key_id || !providerOrder?.id) {
    throw new Error('Payment details are incomplete. Please try again.');
  }

  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: paymentSetup.razorpay_key_id,
      amount: providerOrder.amount,
      currency: providerOrder.currency || 'INR',
      name: BRAND_NAME,
      description: order?.order_number ? `Payment for ${order.order_number}` : 'Bakery order payment',
      order_id: providerOrder.id,
      prefill: {
        name: customer?.name || order?.customer_name || '',
        contact: customer?.phone || order?.customer_phone || '',
        email: customer?.email || order?.customer_email || '',
      },
      notes: {
        order_id: order?.id,
        order_number: order?.order_number,
      },
      theme: {
        color: '#E4553F',
      },
      handler: resolve,
      modal: {
        ondismiss: () => reject(new Error('Payment was not completed. You can retry without placing the order again.')),
      },
    });

    checkout.on('payment.failed', (response) => {
      reject(new Error(response?.error?.description || 'Payment failed. Please try another method or retry.'));
    });

    checkout.open();
  });
};
