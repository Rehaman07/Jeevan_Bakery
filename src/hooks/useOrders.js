import { useCallback, useMemo, useState } from 'react';
import { getFriendlyErrorMessage } from '../api/client';
import { createOrder } from '../api/orders';
import { createRazorpayOrder, openRazorpayCheckout, verifyRazorpayPayment } from '../api/payments';

const getSubmitLabel = ({ paymentMethod, submitStep, hasPaymentRetry }) => {
  if (submitStep === 'validating-cart') return 'Checking Cart...';
  if (submitStep === 'creating-order') return 'Creating Order...';
  if (submitStep === 'creating-payment') return 'Starting Payment...';
  if (submitStep === 'opening-checkout') return 'Opening Razorpay...';
  if (submitStep === 'verifying-payment') return 'Verifying Payment...';
  if (hasPaymentRetry) return 'Retry Payment';
  return paymentMethod === 'upi' ? 'Pay with Razorpay' : 'Place Order';
};

const validateCheckoutDetails = ({ formData, deliveryType, cartItems, hasPaymentRetry, notifyInfo }) => {
  if (!formData.name || !formData.phone) {
    notifyInfo?.('Please fill in your name and phone number before placing the order.', 'Missing details');
    return false;
  }

  if (deliveryType === 'delivery' && !formData.address) {
    notifyInfo?.('Please enter your delivery address before placing the order.', 'Missing address');
    return false;
  }

  if (cartItems.length === 0 && !hasPaymentRetry) {
    notifyInfo?.('Your cart is empty. Please add items before checking out.', 'Cart is empty');
    return false;
  }

  return true;
};

const useOrders = ({
  formData,
  deliveryType,
  paymentMethod,
  cartItems,
  validateBeforeCheckout,
  clearCart,
  notifyInfo,
  notifyError,
  notifySuccess,
}) => {
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentSetup, setPaymentSetup] = useState(null);
  const [verifiedPayment, setVerifiedPayment] = useState(null);
  const [orderError, setOrderError] = useState('');
  const [submitStep, setSubmitStep] = useState('idle');

  const isSubmitting = submitStep !== 'idle';
  const hasPaymentRetry = paymentMethod === 'upi' && placedOrder && paymentSetup && !orderPlaced;

  const completeOrder = useCallback(({ order, payment = null }) => {
    setPlacedOrder(order);
    setVerifiedPayment(payment);
    setOrderPlaced(true);
    clearCart();
    notifySuccess?.(
      payment
        ? 'Payment was verified and your order is confirmed.'
        : 'Your order was placed successfully.',
    );
  }, [clearCart, notifySuccess]);

  const runRazorpayFlow = useCallback(async ({ order, payment }) => {
    setSubmitStep('opening-checkout');
    const checkoutResponse = await openRazorpayCheckout({
      paymentSetup: payment,
      order,
      customer: formData,
    });

    setSubmitStep('verifying-payment');
    const verification = await verifyRazorpayPayment(checkoutResponse);
    completeOrder({ order, payment: verification.payment });
  }, [completeOrder, formData]);

  const placeOrder = useCallback(async () => {
    if (!validateCheckoutDetails({
      formData,
      deliveryType,
      cartItems,
      hasPaymentRetry,
      notifyInfo,
    })) {
      return;
    }

    setOrderError('');

    try {
      if (hasPaymentRetry) {
        await runRazorpayFlow({ order: placedOrder, payment: paymentSetup });
        return;
      }

      setSubmitStep('validating-cart');
      const validation = await validateBeforeCheckout();

      if (!validation.isValid) {
        const message = 'Your cart was refreshed with current menu prices. Please review it once and place the order again.';
        setOrderError(message);
        notifyInfo?.(message, 'Cart updated');
        return;
      }

      setSubmitStep('creating-order');
      const order = await createOrder({
        formData,
        deliveryType,
        items: validation.validatedItems,
        paymentMethod,
      });
      setPlacedOrder(order);

      if (paymentMethod === 'upi') {
        setSubmitStep('creating-payment');
        const payment = await createRazorpayOrder(order.id);
        setPaymentSetup(payment);
        await runRazorpayFlow({ order, payment });
        return;
      }

      completeOrder({ order });
    } catch (error) {
      const message = getFriendlyErrorMessage(error);
      setOrderError(message);
      notifyError?.(message, hasPaymentRetry || paymentMethod === 'upi' ? 'Payment issue' : 'Order issue');
    } finally {
      setSubmitStep('idle');
    }
  }, [
    cartItems,
    completeOrder,
    deliveryType,
    formData,
    hasPaymentRetry,
    notifyError,
    notifyInfo,
    paymentMethod,
    paymentSetup,
    placedOrder,
    runRazorpayFlow,
    validateBeforeCheckout,
  ]);

  return useMemo(() => ({
    orderPlaced,
    placedOrder,
    paymentSetup,
    verifiedPayment,
    orderError,
    submitStep,
    isSubmitting,
    hasPaymentRetry,
    submitLabel: getSubmitLabel({ paymentMethod, submitStep, hasPaymentRetry }),
    placeOrder,
  }), [
    hasPaymentRetry,
    isSubmitting,
    orderError,
    orderPlaced,
    paymentMethod,
    paymentSetup,
    placedOrder,
    placeOrder,
    submitStep,
    verifiedPayment,
  ]);
};

export default useOrders;
