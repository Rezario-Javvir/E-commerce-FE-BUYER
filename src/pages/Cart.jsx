import { useState, useEffect, useCallback, useMemo } from "react";
import ProdCart from "../components/ProdCart";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

// Fungsi pembantu untuk memformat harga
const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(price);
};

function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // Digunakan HANYA untuk loading awal
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // URL dasar API
    const API_BASE_URL = "https://kfbt6z3d-3000.asse.devtunnels.ms";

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

// -------------------------------------------------------------------

    // Fungsi fetchCartItems: HANYA untuk memuat data awal
    const fetchCartItems = useCallback(async (token) => {
        setLoading(true); // Tetap di sini untuk loading awal
        setError(null);
        if (!token) {
            setError("User not authenticated.");
            setLoading(false);
            return;
        }
        try {
            const response = await axios.get(
                `${API_BASE_URL}/cart/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const responseData = response.data.Cart;
            if (responseData && responseData.cart_items) {
                setCartItems(responseData.cart_items);
                // Perbarui data user jika API mengembalikan data baru (opsional)
                // Misalnya, jika API mengembalikan balance terbaru:
                // if (response.data.User) { setUser(prev => ({...prev, balance: response.data.User.balance})) }
            } else {
                setCartItems([]);
                console.warn("API response does not contain cart items as expected.");
            }
        } catch (err) {
            console.error("Error fetching cart items:", err);
            if (err.response?.status === 401) {
                navigate("/SignIn");
                setError("Session expired. Please log in again.");
            } else {
                setError("Failed to load cart items. Please try again.");
            }
        } finally {
            // PENTING: Pindahkan setLoading(false) ke finally
            setLoading(false);
        }
    }, [navigate]);

// -------------------------------------------------------------------
// FUNGSI UPDATE TANPA LOADING (Optimistic Update)
// -------------------------------------------------------------------

    const handleUpdateQuantity = async (productId, updateBy) => {
        const token = user?.token;
        if (!token) {
            navigate("/SignIn");
            return;
        }

        const itemToUpdate = cartItems.find(item => item.product.id === productId);
        if (!itemToUpdate) return;
        
        const currentQuantity = itemToUpdate.quantity || 1;
        const newQuantity = currentQuantity + updateBy;
        
        // Pencegahan: Jika kuantitas baru kurang dari 1, hentikan operasi
        if (newQuantity < 1) return;

        // Simpan state lama
        const prevCartItems = cartItems;

        // 1. OPTIMISTIC UPDATE: Perbarui state UI (Instan)
        const updatedCartItems = cartItems.map(item => 
            item.product.id === productId ? { ...item, quantity: newQuantity } : item
        );
        setCartItems(updatedCartItems); 

        // 2. Panggil API untuk sinkronisasi
        try {
            await axios.post(
                `${API_BASE_URL}/cart/add`,
                {
                    product_id: productId,
                    quantity: updateBy,
                },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            // Jika Anda yakin API Anda akan mengembalikan data keranjang yang benar setelah update,
            // Anda bisa memanggil fetchCartItems(token) di sini.
            // Namun, karena tujuannya adalah TIDAK ADA RELOAD, kita biarkan saja.

        } catch (err) {
            console.error("Error updating cart quantity:", err);
            // REVERT: Kembalikan state jika API gagal
            setCartItems(prevCartItems);
            setError("Gagal memperbarui kuantitas. Silakan coba lagi.");
        }
    };

    const handleRemoveItem = async (cartItemId) => {
        const token = user?.token;
        if (!token) {
            navigate("/SignIn");
            return;
        }

        // Simpan state lama
        const prevCartItems = cartItems;

        // 1. OPTIMISTIC UPDATE: Hapus item dari state UI (Instan)
        const updatedCartItems = cartItems.filter(item => item.id !== cartItemId);
        setCartItems(updatedCartItems);

        // 2. Panggil API untuk sinkronisasi
        try {
            await axios.delete(
                `${API_BASE_URL}/cart/${cartItemId}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
        } catch (err) {
            console.error("Error removing item:", err);
            // REVERT: Kembalikan state jika API gagal
            setCartItems(prevCartItems);
            setError("Gagal menghapus item dari keranjang. Silakan coba lagi.");
        }
    };

// -------------------------------------------------------------------
// PERHITUNGAN TOTAL (Menggunakan useMemo untuk performa)
// -------------------------------------------------------------------

    const { total, itemCount } = useMemo(() => {
        const calculatedTotal = cartItems.reduce(
            (sum, item) => sum + parseFloat(item.product.price) * (item.quantity || 1),
            0
        );
        const calculatedItemCount = cartItems.reduce(
            (sum, item) => sum + (item.quantity || 1),
            0
        );
        return { total: calculatedTotal, itemCount: calculatedItemCount };
    }, [cartItems]);
    
    
    // Fungsi Checkout (tidak diubah, tetap perlu fetch API)
    const handleCheckout = async () => {
        // ... (Kode Checkout Anda, tidak perlu diubah karena memang perlu API)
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
                `${API_BASE_URL}/transaction/cart/checkout`,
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


    // -------------------------------------------------------------------
    // RENDER
    // -------------------------------------------------------------------

    if (loading) {
        return (
            // Bagian ini hanya muncul saat memuat keranjang PERTAMA kali
            <div className="min-h-screen bg-gray-100 py-8 text-center flex items-center justify-center text-xl font-semibold">
                Loading products...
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
                    Your Shopping Cart 🛒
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
                                    Total Items: {itemCount}
                                </h2>
                                <h2 className="text-2xl font-bold text-blue-600">
                                    Total:{" "}
                                    {formatPrice(total)}
                                </h2>
                            </div>

                            <div className="flex justify-between items-center mb-4 p-2 rounded-md inset-shadow-sm bg-gray-100">
                                <h2 className="text-2xl font-bold text-black">Your Balance</h2>
                                <h2 className="text-2xl font-bold text-black">
                                    {formatPrice(user?.balance || 0)}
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