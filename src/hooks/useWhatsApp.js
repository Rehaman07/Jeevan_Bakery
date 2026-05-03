import useCartStore from '../store/cartStore';
import { BRAND_NAME } from '../config/appConfig';

const WHATSAPP_NUMBER = '919493229319';

const useWhatsApp = () => {
  const items = useCartStore((state) => state.items);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);

  const formatOrder = (customerInfo = {}) => {
    const { name = '', phone = '', address = '', deliveryType = 'delivery' } = customerInfo;
    const orderType = deliveryType === 'delivery' ? 'Home Delivery' : 'Self Pickup';

    let message = `*New Order - ${BRAND_NAME}*\\n\\n`;

    if (name) message += `Name: ${name}\\n`;
    if (phone) message += `Phone: ${phone}\\n`;
    if (address && deliveryType === 'delivery') message += `Address: ${address}\\n`;
    message += `Type: ${orderType}\\n`;
    message += '\\n----------------\\n';
    message += '*Order Details*\\n\\n';

    items.forEach((item, index) => {
      const discountedPrice = item.finalPrice;

      message += `${index + 1}. ${item.name}\\n`;
      message += `   Qty: ${item.quantity} x Rs ${Math.round(discountedPrice)} = Rs ${Math.round(
        discountedPrice * item.quantity,
      )}\\n\\n`;
    });

    message += '----------------\\n';
    message += `*Total: Rs ${Math.round(getTotalPrice())}*\\n\\n`;
    message += 'Thank you for ordering!';

    return message;
  };

  const sendToWhatsApp = (customerInfo = {}) => {
    const message = formatOrder(customerInfo);
    const encodedMessage = encodeURIComponent(message);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return { sendToWhatsApp, formatOrder };
};

export default useWhatsApp;
