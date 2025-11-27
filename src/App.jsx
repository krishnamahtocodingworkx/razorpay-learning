import { useState } from 'react';
import './App.css';
import axios from 'axios';
import RenderRazorpay from './components/RenderRazorpay';

function App() {
  console.log("RazorPay Setup");
  const testId = process.env.REACT_APP_TEST_KEY_ID;
  const testKey = process.env.REACT_APP_TEST_KEY_SECRET;
  const baseURL = process.env.REACT_APP_BASE_URL;

  const [displayRazorpay, setDisplayRazorpay] = useState(false);
  const [orderDetails, setOrderDetails] = useState({
    orderId: null,
    currency: null,
    amount: null,
  });

  console.log("Base URL:", baseURL);
  console.log("Test Key ID:", testId);
  console.log("Test Key Secret:", testKey);

  const handleCreateOrder = async () => {
    try {
      const res = await axios.post(baseURL+"api/v1/razorpay/create-order", {
        amount: 500,
        currency: 'INR',
        KeyId:testId,
        KeySecret:testKey
      });
      console.log("Order created:", res);

      const data = res?.data?.data;
      console.log("Order Data:", data);


      if(data && data.order_id){
        setOrderDetails({
          orderId: data.order_id,
          currency: data.currency,
          amount: data.amount,
        });
        setDisplayRazorpay(true);
      }
    } catch (error) {
      console.log("Error creating order:", error);
    }
  };

  console.log("Render App Component");

  return (
    <div className="App">
      <h2>RazorPay Setup</h2>
      <p>Test Key ID: {testId}</p>
      <p>Test Key Secret: {testKey}</p>

      <p>Rendered Razor pay : {JSON.stringify(displayRazorpay)}</p>


      <button onClick={handleCreateOrder}>Place Order</button>

      {displayRazorpay && 
        <RenderRazorpay
          amount={orderDetails.amount}
          currency={orderDetails.currency}
          orderId={orderDetails.orderId}
          keyId={process.env.REACT_APP_TEST_KEY_ID}
          keySecret={process.env.REACT_APP_TEST_KEY_SECRET}
        />
      }

    </div>
  );
}

export default App;
