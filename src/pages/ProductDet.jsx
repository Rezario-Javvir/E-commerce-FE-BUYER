import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";

function ProductDet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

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

    axios
      .get(`https://kfbt6z3d-3000.asse.devtunnels.ms/product/${productId}`)
      .then((response) => {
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
          image: cleanedImagePath
            ? `https://kfbt6z3d-3000.asse.devtunnels.ms/${cleanedImagePath}`
            : "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgZmlsbD0iI2UzZTNlMyIvPjx0ZXh0IHg9IjI1MCIgeT0iMjUwIiBkb21pbm5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSI+T25lIHN0ZXAgYmV0d2VlbiBtYWdpYyBhbmQgcmVhbGl0eS48L3RleHQ+PC9zdmc+",
        };
        setProduct(processedProduct);
        setLoading(false);
      })
      .catch((error) => {
        console.error("❌ Error fetching product:", error);
        setError("Failed to load product. Please try again.");
        setLoading(false);
      });
  }, [id]);

  const handleBuyNow = async () => {
    if (!user) {
      alert("Anda harus login untuk melakukan transaksi.");
      navigate("/SignIn");
      return;
    }
    if (!product || quantity <= 0) {
      alert("Kuantitas produk tidak valid.");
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
        alert("Transaksi berhasil!");
        navigate("/history");
      }
    } catch (err) {
      console.error("Error during transaction:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Gagal memproses transaksi. Silakan coba lagi.";
      alert(`Transaksi gagal: ${errorMessage}`);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      alert("Anda harus login untuk menambahkan produk ke keranjang.");
      navigate("/SignIn");
      return;
    }
    if (!product || quantity <= 0) {
      alert("Kuantitas produk tidak valid.");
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

      if (response.status === 200) {
        alert(`${quantity} item(s) dari ${product.product_name} berhasil ditambahkan ke keranjang!`);
      } else {
        alert("Gagal menambahkan produk ke keranjang.");
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
      alert("Gagal menambahkan produk ke keranjang. Silakan coba lagi.");
    }
  };
  
  const handleQuantityChange = (e) => {
    setQuantity(parseInt(e.target.value) || 1);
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
        {/* Image Section */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-4 md:p-8 bg-white md:bg-transparent">
          <div className="w-full max-w-md bg-white p-4 rounded-lg shadow-lg md:shadow-none">
            <img
              src={product.image}
              alt={product.product_name}
              className="w-full h-auto max-h-96 object-contain rounded-lg"
              onError={(e) => {
                e.target.src =
                  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgZmlsbD0iI2UzZTNlMyIvPjx0ZXh0IHg9IjI1MCIgeT0iMjUwIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0ibW9ub3NwYWNlIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5Ij5FcnJvciBMb2FkaW5nPC90ZXh0Pjwvc3ZnPg==";
              }}
            />
          </div>
        </div>

        {/* Details Section */}
        <div className="w-full md:w-1/2 flex items-center justify-center">
          <div className="h-full w-full max-w-full bg-white p-6 shadow-xl flex items-start flex-col justify-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4 text-gray-800">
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
    </div>
  );
}

export default ProductDet;