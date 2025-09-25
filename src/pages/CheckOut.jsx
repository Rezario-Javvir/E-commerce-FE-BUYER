import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

function Checkout() {
  const [user, setUser] = useState(null);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Ambil data produk dan kuantitas dari state navigasi
  const { product: productData, quantity } = location.state || {};

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) {
      navigate("/SignIn");
      return;
    }
    const userData = JSON.parse(savedUser);
    setUser(userData);

    if (productData) {
      setProduct(productData);
      setLoading(false);
    } else {
      setError("Product data is missing. Please return to the product page.");
      setLoading(false);
    }
  }, [productData, navigate]);

  const handleOrder = async () => {
    if (!user || !product) {
      alert("Authentication or product data is missing.");
      return;
    }

    try {
      const response = await axios.post(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/transaction/checkout",
        {
          product_id: product.id,
          quantity: quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      if (response.status === 201) {
        alert("Transaction successful!");
        navigate("/history");
      }
    } catch (err) {
      console.error("Error during transaction:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Failed to process transaction. Please try again.";
      alert(`Transaction failed: ${errorMessage}`);
    }
  };

  if (loading) {
    return (
      <section className="h-screen flex items-center justify-center">
        Loading...
      </section>
    );
  }

  if (error) {
    return (
      <section className="h-screen flex flex-col items-center justify-center text-red-500 text-center">
        <p>{error}</p>
        <Link to="/" className="text-blue-500 mt-4">
          Go to Home
        </Link>
      </section>
    );
  }

  const totalPrice = product.price * quantity;
  const imagePath = product.image
    ? product.image.replace(/\\/g, "/").replace("public/", "")
    : "";
  const fullImagePath = imagePath
    ? `https://kfbt6z3d-3000.asse.devtunnels.ms/${imagePath}`
    : "data:image/svg+xml;base64,..."; // Placeholder

  return (
    <section className="h-screen flex items-center justify-center py-15 px-30 flex-col">
      <Link
        to="/"
        className="text-4xl text-white bg-blue-400 font-semibold py-2 px-4 absolute right-0 top-0"
      >
        Home
      </Link>
      <div className="border-4 border-blue-400 h-full w-full relative flex items-center justify-center">
        <div className="bg-blue-400 text-white font-bold p-3 absolute text-5xl -top-10">
          Checkout
        </div>
        <div className="w-4/10 h-full p-10">
          <img
            src={fullImagePath}
            alt={product.product_name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="w-6/10 h-full text-4xl flex flex-col justify-between p-10">
          <div className="w-full flex flex-col gap-4 font-semibold py-5">
            <h1 className="font-bold">{product.product_name}</h1>
            <h1>Price: ${product.price}</h1>
            <h1>Amount: {quantity}</h1>
            <h1>Balance</h1>
            <button className="border-4 border-blue-400 text-blue-400 p-2">
              Balance: ${user?.balance || "0"}
            </button>
          </div>
          <div className="w-full flex justify-between">
            <h1 className="font-bold">Total: ${totalPrice}</h1>
            <button
              onClick={handleOrder}
              className="text-4xl text-white bg-blue-400 font-semibold py-2 px-4"
            >
              Order
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Checkout;