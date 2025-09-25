import { useState, useEffect } from "react";
import ProdCart from "../components/ProdCart";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) {
      navigate("/SignIn");
      return;
    }
    const userData = JSON.parse(savedUser);
    setUser(userData);
    fetchCartItems(userData.token);
  }, [navigate]);

  const fetchCartItems = async (token) => {
    setLoading(true);
    setError(null);
    if (!token) {
      setError("User not authenticated.");
      setLoading(false);
      return;
    }
    try {
      const response = await axios.get(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/cart/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const responseData = response.data.Cart;
      if (responseData && responseData.cart_items) {
        setCartItems(responseData.cart_items);
      } else {
        setCartItems([]);
        console.warn("API response does not contain cart items as expected.");
      }
      setLoading(false);
    } catch (err) {
      console.error("Error fetching cart items:", err);
      setLoading(false);
      if (err.response?.status === 401) {
        navigate("/SignIn");
        setError("Session expired. Please log in again.");
      } else {
        setError("Failed to load cart items. Please try again.");
      }
    }
  };

  const handleUpdateQuantity = async (productId, updateBy) => {
    try {
      const token = user.token;
      await axios.post(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/cart/add",
        {
          product_id: productId,
          quantity: updateBy,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      await fetchCartItems(token);
    } catch (err) {
      console.error("Error updating cart quantity:", err);
      setError("Failed to update item quantity. Please try again.");
    }
  };

  const handleRemoveItem = async (cartItemId) => {
    try {
      const token = user.token;
      await axios.delete(
        `https://kfbt6z3d-3000.asse.devtunnels.ms/cart/${cartItemId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      await fetchCartItems(token);
    } catch (err) {
      console.error("Error removing item:", err);
      setError("Failed to remove item from cart.");
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      alert("Anda harus login untuk melakukan checkout.");
      navigate("/SignIn");
      return;
    }
    if (cartItems.length === 0) {
      alert("Keranjang Anda kosong.");
      return;
    }

    try {
      const response = await axios.post(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/transaction/cart/checkout",
        {},
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      if (response.status === 200) {
        alert("Checkout berhasil! Transaksi sedang menunggu konfirmasi.");
        navigate("/history");
      }
    } catch (err) {
      console.error("Error during checkout:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Gagal memproses checkout. Silakan coba lagi.";
      alert(`Checkout gagal: ${errorMessage}`);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce(
      (total, item) =>
        total + parseFloat(item.product.price) * (item.quantity || 1),
      0
    );
  };

  const calculateItemCount = () => {
    return cartItems.reduce((total, item) => total + (item.quantity || 1), 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 py-8 text-center flex items-center justify-center">
        Loading cart...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 py-8 text-center flex items-center justify-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <Link
        className="top-4 right-4 bg-blue-400 text-white font-bold p-3 absolute hover:bg-blue-500 transition-colors"
        to="/"
      >
        Home
      </Link>
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-8 text-blue-600">
          Your Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <div className="text-center text-xl text-gray-600 py-16">
            Your cart is empty~<br />
            <Link
              to="/"
              className="text-blue-500 hover:text-blue-700 mt-4 inline-block"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {cartItems.map((item) => (
                <ProdCart
                  key={item.id}
                  product={item}
                  onRemove={handleRemoveItem}
                  onUpdateQuantity={handleUpdateQuantity}
                />
              ))}
            </div>

            <div className="mt-8 p-6 bg-white border-4 border-blue-400 rounded-lg">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">
                  Total Items: {calculateItemCount()}
                </h2>
                <h2 className="text-2xl font-bold text-blue-600">
                  Total:{" "}
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(calculateTotal())}
                </h2>
              </div>

              <div className="flex justify-between items-center mb-4 p-2 rounded-md inset-shadow-sm bg-gray-100">
                <h2 className="text-2xl font-bold text-black">Your Balance</h2>
                <h2 className="text-2xl font-bold text-black">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(user?.balance || "0")}
                </h2>
              </div>

              <div className="flex space-x-4">
                <Link
                  to="/"
                  className="flex-1 bg-gray-500 text-white py-3 rounded-lg text-xl font-semibold hover:bg-gray-600 transition-colors text-center"
                >
                  Continue Shopping
                </Link>
                <button
                  onClick={handleCheckout}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg text-xl font-semibold hover:bg-blue-700 transition-colors"
                >
                  Checkout
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Cart;