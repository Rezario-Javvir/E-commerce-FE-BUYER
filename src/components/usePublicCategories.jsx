// usePublicCategories.js (Buyer FE - Perbaikan)
import { useState, useEffect } from "react";
import axios from "axios";

const CATEGORY_API_URL = "https://kfbt6z3d-3000.asse.devtunnels.ms/category";

/**
 * Custom hook untuk mengambil daftar kategori untuk Buyer/Public
 * Catatan: Asumsi endpoint kategori sudah PUBLIC (tidak perlu token).
 * @returns {Array} Array kategori.
 */
export const usePublicCategories = () => {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                // Hapus pengiriman token di header jika endpoint sudah public
                const response = await axios.get(CATEGORY_API_URL); 
                
                const fetchedCategories = response.data.Categories; 
                
                if (Array.isArray(fetchedCategories)) {
                    // Tambahkan opsi 'Semua' di awal array untuk reset filter
                    const allOption = { id: null, category_name: "Semua Kategori" };
                    setCategories([allOption, ...fetchedCategories]); 
                } else {
                     console.error("Category data is not in expected array format (Expected response.data.Categories).");
                }
            } catch (err) {
                console.error("Error fetching public categories:", err);
            }
        };

        fetchCategories();
    }, []);

    return categories;
};

// import { useState, useEffect } from "react";
// import axios from "axios";

// const CATEGORY_API_URL = "https://kfbt6z3d-3000.asse.devtunnels.ms/category";

// const getAuthToken = () => {
//     const user = localStorage.getItem("user");
//     if (!user) return null;
//     try {
//         const userData = JSON.parse(user);
//         const token = userData.token || userData.Token || userData.responsData?.Token; 
//         return token || null;
//     } catch (e) {
//         return e;
//     }
// };

// /**
//  * Custom hook untuk mengambil daftar kategori untuk Buyer/Public
//  * @returns {Array} Array kategori.
//  */
// export const usePublicCategories = () => {
//     const [categories, setCategories] = useState([]);

//     useEffect(() => {
//         const fetchCategories = async () => {
//             const token = getAuthToken();
            
//             if (!token) {
//                 console.warn("Category fetch failed: Authentication token is missing. Buyer must be logged in.");
//                 return; 
//             }

//             try {
//                 const response = await axios.get(
//                     CATEGORY_API_URL,
//                     {
//                         headers: {
//                             Authorization: `Bearer ${token}`, 
//                         },
//                     }
//                 );
                
//                 const fetchedCategories = response.data.Categories; 
                
//                 if (Array.isArray(fetchedCategories)) {
//                     setCategories(fetchedCategories); 
//                 } else {
//                      console.error("DEBUG: Category data is not in expected array format (Expected response.data.Categories).");
//                 }
//             } catch (err) {
//                 console.error("Error fetching public categories:", err);
//             }
//         };

//         fetchCategories();
//     }, []);

//     return categories;
// };