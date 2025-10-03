import { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";

const CATEGORY_API_URL = "https://kfbt6z3d-3000.asse.devtunnels.ms/category";

// --- Komponen Notifikasi Toast Sederhana ---
const Toast = ({ message, type, onClose }) => {
  const baseClasses = "fixed bottom-5 right-5 p-4 rounded-lg shadow-xl text-white font-semibold transition-opacity duration-300 z-50";
  let typeClasses = "";

  switch (type) {
    case 'success':
      typeClasses = "bg-green-500";
      break;
    case 'error':
      typeClasses = "bg-red-500";
      break;
    case 'info':
    default:
      typeClasses = "bg-blue-500";
      break;
  }

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className={`${baseClasses} ${typeClasses}`}>
      {message}
      <button onClick={onClose} className="ml-4 font-bold">×</button>
    </div>
  );
};

function ProductDet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [categories, setCategories] = useState([]); 
  
  const [toast, setToast] = useState({ message: '', type: '' });

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  const closeToast = () => {
    setToast({ message: '', type: '' });
  };

  const fetchCategories = useCallback(async () => {
    try {
  
      const response = await axios.get(CATEGORY_API_URL);
      const fetchedCategories = response.data.Categories || [];
      if (Array.isArray(fetchedCategories)) {
        setCategories(fetchedCategories);
      } else {
        console.warn("Category data is not an array (Expected response.data.Categories).");
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  }, []); 

  // const getCategoryName = (categoryId) => {
  //   const category = categories.find(cat => cat.id === categoryId);
  //   return category ? category.category_name : 'N/A';
  // };

  const getCategoryName = (categoryId) => {
    const idToFind = String(categoryId); 
    
    const category = categories.find(cat => String(cat.id) === idToFind); 
    
    return category ? category.category_name : 'N/A';
  }

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const productId = parseInt(id);
    if (isNaN(productId)) {
      setError("Invalid product ID.");
      setLoading(false);
      return;
    }

    fetchCategories();

    const fetchProduct = async () => {
        try {
            const response = await axios.get(`https://kfbt6z3d-3000.asse.devtunnels.ms/product/${productId}`);
            
            const productData =
              response.data.Product || response.data.product || response.data;
      
            if (!productData || Object.keys(productData).length === 0) {
              throw new Error("Product data is empty");
            }
      
            let cleanedImagePath = productData.image;
            if (cleanedImagePath) {
              cleanedImagePath = cleanedImagePath
                .replace(/\\/g, "/")
                .replace("public/", "");
            }
      
            const processedProduct = {
              ...productData,
              id: productData.product_id || productData.id,
           
              category_id: productData.category_id, 
              image: cleanedImagePath
                ? `https://kfbt6z3d-3000.asse.devtunnels.ms/${cleanedImagePath}`
                : "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgZmlsbD0iI2UzZTNlMyIvPjx0ZXh0IHg9IjI1MCIgeT0iMjUwIiBkb21pbm5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSI+T25lIHN0ZXAgYmV0d2VlbiBtYWdpYyBhbmQgcmVhbGl0eS48L3RleHQ+PC9zdmc+",
            };
            setProduct(processedProduct);
        } catch (error) {
            console.error("Error fetching product:", error);
            setError("Failed to load product. Please try again.");
        } finally {
            setLoading(false);
        }
    };
    
    fetchProduct();
  }, [id, fetchCategories]); 

  const handleBuyNow = async () => {
    if (!user) {
      showToast("Anda harus login untuk melakukan transaksi.", 'info');
      navigate("/SignIn");
      return;
    }
    if (!product || quantity <= 0) {
      showToast("Kuantitas produk tidak valid.", 'error');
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
        showToast("Transaction Sucess.", 'success');
        setTimeout(() => navigate("/history"), 1500);
      }
    } catch (err) {
      console.error("Error during transaction:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Gagal memproses transaksi. Silakan coba lagi.";
      showToast(`Transaksi gagal: ${errorMessage}`, 'error');
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      showToast("Anda harus login untuk menambahkan produk ke keranjang.", 'info');
      navigate("/SignIn");
      return;
    }
    if (!product || quantity <= 0) {
      showToast("Kuantitas produk tidak valid.", 'error');
      return;
    }

    try {
      const response = await axios.post(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/cart/add",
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
      
      if (response.status === 200 || response.status === 201) {
        showToast(`${quantity} item(s) dari ${product.product_name} berhasil ditambahkan/diperbarui di keranjang!`, 'success');
      } else {
        showToast("Gagal menambahkan produk ke keranjang (Status tidak dikenal).", 'error');
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
      showToast("Failed add to cart. Please try again.", 'error');
    }
  };
    
  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    setQuantity(value > 0 ? value : 1);
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading product details...
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        {error}
      </div>
    );
  if (!product)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Product not found
      </div>
    );

  return (
    <div className="min-h-screen bg-blue-400 relative">
      <Link
        to="/"
        className="absolute bg-blue-600 text-white p-2 right-0 font-semibold"
      >
        Home
      </Link>
      <div className="flex flex-col md:flex-row min-h-screen">
  
        <div className="w-full md:w-1/2 flex items-center justify-center p-4 md:p-8 bg-white md:bg-transparent">
          <div className="w-full max-w-md bg-white p-4 rounded-lg shadow-lg md:shadow-none">
            <img
              src={product.image}
              alt={product.product_name}
              className="w-full h-auto max-h-96 object-contain rounded-lg"
              onError={(e) => {
                e.target.src =
                  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgZmlsbD0iI2UzZTNlMyIvPjx0ZXh0IHg9IjI1MCIgeT0iMjUwIiBkb21pbm5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSI+RXJyb3IgTG9hZGluZzwvdGV4dD48L3N2Zz4=";
              }}
            />
          </div>
        </div>

        {/* Details Section */}
        <div className="w-full md:w-1/2 flex items-center justify-center">
          <div className="h-full w-full max-w-full bg-white p-6 shadow-xl flex items-start flex-col justify-center">
            
            <span className="text-sm font-semibold text-blue-500 bg-blue-100 px-3 py-1 rounded-full mb-2">
                Category: {getCategoryName(product.category_id)}
            </span>
          

            <h1 className="text-3xl md:text-4xl font-bold mb-2 text-gray-800">
              {product.product_name || "No Name"}
            </h1>

            <h2 className="text-2xl md:text-3xl font-bold text-blue-600 mb-4">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(product.price)}
            </h2>

            <p className="text-gray-700 mb-6 leading-relaxed">
              {product.description || "No description available"}
            </p>
            <div className="mb-4">
                <label htmlFor="quantity" className="block text-gray-700 font-bold mb-2">Quantity:</label>
                <input
                    type="number"
                    id="quantity"
                    min="1"
                    value={quantity}
                    onChange={handleQuantityChange}
                    className="w-24 p-2 border rounded-md"
                />
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleAddToCart}
                className="bg-blue-500 text-white py-3 px-6 text-center font-semibold hover:bg-blue-600 transition-colors text-lg"
              >
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                className="bg-green-500 text-white py-3 px-6 text-center font-semibold hover:bg-green-600 transition-colors text-lg"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Komponen Toast ditambahkan di sini */}
      <Toast message={toast.message} type={toast.type} onClose={closeToast} />
    </div>
  );
}

export default ProductDet;