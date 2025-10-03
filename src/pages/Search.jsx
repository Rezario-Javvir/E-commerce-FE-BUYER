import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";
import Cards from "../components/Cards";
import Navbar from "../components/Navbar";

// BASE URL API
const BASE_SEARCH_URL = "https://kfbt6z3d-3000.asse.devtunnels.ms/product/search/";

function Search() {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q"); // Teks pencarian
  const categoryId = searchParams.get("category_id"); // ID Kategori baru

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSearchResults = async () => {
      setLoading(true);
      setProducts([]); 

      if (!searchQuery && !categoryId) {
        setLoading(false);
        return;
      }

      try {
        let params = {};

        // Tambahkan query teks jika ada
        if (searchQuery) {
          params.q = searchQuery;
        }
        
        // Tambahkan filter kategori jika ada
        if (categoryId) {
          params.category_id = categoryId;
        }

        // Endpoint: /product/search/?q=query&category_id=id
        const response = await axios.get(BASE_SEARCH_URL, { params: params });
    
        // Asumsi respons produk adalah array atau array di properti 'product'
        const productsData = response.data.product || response.data;
        
        setProducts(productsData || []);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching search results:", err);
        setError("Failed to load search results. Please check the search API endpoint logic.");
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [searchQuery, categoryId]); 

  // Teks header dinamis
  const getHeaderText = () => {
    let text = "Search Results";
    if (searchQuery && categoryId) {
        text = `Results for "${searchQuery}" in Category ID ${categoryId}`;
    } else if (searchQuery) {
        text = `Results for "${searchQuery}"`;
    } else if (categoryId) {
        text = `Products in Category ID ${categoryId}`;
    }
    return text;
  }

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
    <div className="min-h-screen">
      <Navbar/> 
      <h1 className="text-2xl font-bold text-center mb-4">
        {getHeaderText()}
      </h1>
      {products.length > 0 ? (
        <Cards products={products} />
      ) : (
        <div className="text-center text-lg text-gray-500 mt-20">
          No products found.
        </div>
      )}
    </div>
  );
}

export default Search;