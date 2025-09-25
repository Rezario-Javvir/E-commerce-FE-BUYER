import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { format } from "date-fns";

function History() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) {
      navigate("/SignIn");
      return;
    }
    const userData = JSON.parse(savedUser);
    setUser(userData);
    fetchHistory(userData.token);
  }, [navigate]);

  const fetchHistory = async (token) => {
    try {
      const response = await axios.get(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/transaction/history",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setTransactions(response.data.Transaction);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching transaction history:", err);
      setError("Failed to fetch transaction history. Please try again.");
      setLoading(false);
    }
  };

  const handleConfirmTransaction = async (transactionId) => {
    try {
      await axios.post(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/transaction/confirm",
        {
          transaction_id: transactionId,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      alert("Transaction confirmed successfully!");
      fetchHistory(user.token);
    } catch (err) {
      console.error("Error confirming transaction:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Failed to confirm transaction. Please try again.";
      alert(errorMessage);
    }
  };

  const handleCancelTransaction = async (transactionId) => {
    if (!window.confirm("Are you sure you want to cancel this transaction?")) {
      return;
    }
    try {
      await axios.post(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/transaction/cancel-by-seller",
        {
          transaction_id: transactionId,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      alert("Transaction canceled successfully!");
      fetchHistory(user.token);
    } catch (err) {
      console.error("Error canceling transaction:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Failed to cancel transaction. Please try again.";
      alert(errorMessage);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading transaction history...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        {error}
      </div>
    );
  }

  const renderTransactionDetails = (details) => {
    return (
      <ul className="list-disc list-inside ml-4">
        {details.map((detail) => (
          <li key={detail.id} className="text-sm text-gray-700">
            {detail.product.product_name} - Qty: {detail.quantity} | Subtotal: $
            {parseFloat(detail.subtotal).toFixed(2)}
          </li>
        ))}
      </ul>
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "success":
        return "text-green-600";
      case "canceled":
        return "text-red-600";
      case "pending":
        return "text-yellow-600";
      default:
        return "text-gray-600";
    }
  };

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
          Transaction History
        </h1>

        {transactions.length === 0 ? (
          <div className="text-center text-xl text-gray-600 py-16">
            You don't have any transaction history yet.
          </div>
        ) : (
          <div className="space-y-6">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="p-6 bg-white border-4 border-blue-400 rounded-lg shadow-lg"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                      Transaction ID: {transaction.id}
                    </h2>
                    <p className="text-md text-gray-500">
                      Date: {format(new Date(transaction.created_at), "PPP p")}
                    </p>
                    <p className="text-md font-semibold mt-2">
                      Status:{" "}
                      <span className={getStatusColor(transaction.transaction_status)}>
                        {transaction.transaction_status.toUpperCase()}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <h2 className="text-2xl font-bold text-blue-600">
                      Total:{" "}
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(parseFloat(transaction.total_price))}
                    </h2>
                    {user?.role === "seller" && transaction.user && (
                      <p className="text-sm text-gray-500 mt-1">
                        Buyer: {transaction.user.username}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-xl font-semibold mb-2 text-gray-700">
                    Items:
                  </h3>
                  {renderTransactionDetails(transaction.details)}
                </div>

                {/* Seller's Action Buttons */}
                {user?.role === "seller" && transaction.transaction_status === "pending" && (
                  <div className="flex space-x-4 mt-6">
                    <button
                      onClick={() => handleConfirmTransaction(transaction.id)}
                      className="flex-1 bg-green-500 text-white py-2 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                    >
                      Confirm Order
                    </button>
                    <button
                      onClick={() => handleCancelTransaction(transaction.id)}
                      className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 transition-colors"
                    >
                      Cancel Order
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default History;