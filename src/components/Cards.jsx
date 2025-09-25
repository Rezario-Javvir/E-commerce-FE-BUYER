import axios from "axios";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function Cards({ products: initialProducts }) {
  const [products, setProducts] = useState(initialProducts || []);
  const [loading, setLoading] = useState(!initialProducts);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialProducts) {
      setProducts(initialProducts);
      setLoading(false);
      return;
    }

    // Jika tidak ada prop, ambil data produk dari API untuk halaman Home
    const fetchAllProducts = async () => {
      try {
        const response = await axios.get(
          "https://kfbt6z3d-3000.asse.devtunnels.ms/product"
        );
        const productsData = response.data.product;
        const validProducts = productsData.filter(
          (product) => product.product_id || product.id
        );
        const limitedProducts = validProducts.slice(0, 6);
        setProducts(limitedProducts);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load products.");
        setLoading(false);
      }
    };

    fetchAllProducts();
  }, [initialProducts]);

  if (loading)
    return <div className="text-center py-8">Loading products...</div>;
  if (error)
    return <div className="text-center py-8 text-red-500">{error}</div>;

  return (
    <div className="flex flex-wrap items-center md:grid md:grid-cols-2 xl:grid-cols-3 gap-4 p-4 justify-center">
      {products.length > 0 ? (
        products.map((product) => {
          const productId = product.product_id || product.id;
          if (!productId) return null;

          const fixedImagePath = product.image
            .replace(/\\/g, "/")
            .replace("public/", "");

          return (
            <div
              key={productId}
              className="w-80 h-56 border-4 border-blue-400 relative flex items-center ml-15 rounded-xl inset-shadow-sm inset-shadow-gray-600 bg-gray-50"
            >
              {/* Image Section */}
              <div className="absolute left-0 top-1/2 -translate-y-1/2 -ml-18 h-48 w-48 bg-blue-400 border-4 border-blue-400 z-10 rounded-xl">
                <img
                  src={`https://kfbt6z3d-3000.asse.devtunnels.ms/${fixedImagePath}`}
                  alt={product.product_name}
                  className="h-full w-full object-cover aspect-square rounded-xl"
                  onError={(e) => {
                    e.target.src =
                      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2UzZTNlMyIvPjx0ZXh0IHg9IjEwMCIgeT0iMTUwIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0ibW9ub3NwYWNlIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5Ij5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=";
                  }}
                />
              </div>

              {/* Info Section */}
              <div className="h-full flex flex-col items-start justify-center flex-1 pl-32 px-2 relative">
                <h1 className="text-lg font-bold line-clamp-2">
                  {product.product_name}
                </h1>
                <p className="text-sm mt-1 line-clamp-3 text-gray-700">
                  {product.description}
                </p>

                <h1 className="text-xl font-bold mt-2">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(product.price)}
                </h1>
                <Link
                  to={`/product/${productId}`}
                  className="bg-blue-400 text-white p-2 absolute bottom-4 right-4 hover:bg-blue-500 transition-colors"
                >
                  View
                </Link>
              </div>
            </div>
          );
        })
      ) : (
        <div className="text-center text-lg text-gray-500">
          No products found.
        </div>
      )}
    </div>
  );
}

export default Cards;