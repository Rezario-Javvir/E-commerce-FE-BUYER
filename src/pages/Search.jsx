import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";
import Cards from "../components/Cards";

function Search() {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSearchResults = async () => {
      setLoading(true);
      if (!searchQuery) {
        setProducts([]);
        setLoading(false);
        return;
      }
      try {
        const response = await axios.get(
          `https://kfbt6z3d-3000.asse.devtunnels.ms/product/search/?q=${searchQuery}`
        );
        // ✅ PERBAIKAN: Akses data langsung dari response.data
        const productsData = response.data; 
        setProducts(productsData || []);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching search results:", err);
        setError("Failed to load search results. Please try again.");
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [searchQuery]);

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <Link to={'/'} className="p-2 bg-blue-400 text-white absolute right-0 top-0">Home</Link>
      <h1 className="text-2xl font-bold text-center mb-4">
        Showing results for "{searchQuery}"
      </h1>
      {products.length > 0 ? (
        <Cards products={products} />
      ) : (
        <div className="text-center text-lg text-gray-500">
          No products found.
        </div>
      )}
    </div>
  );
}

export default Search;