import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Balance() {
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (!savedUser) {
      navigate('/SignIn');
      return;
    }
    const userData = JSON.parse(savedUser);
    setUser(userData);
  }, [navigate]);

  const handleTopUp = async () => {
    if (!user || !user.token) {
      setError('Anda belum login. Silakan login kembali.');
      return;
    }

    // Pastikan jumlah adalah angka dan lebih dari 0
    const topupAmount = parseFloat(amount);
    if (isNaN(topupAmount) || topupAmount <= 0) {
      setError('Masukkan jumlah top-up yang valid (angka positif).');
      return;
    }

    setMessage(null);
    setError(null);

    try {
      const response = await axios.post(
        'https://kfbt6z3d-3000.asse.devtunnels.ms/profile/balance/topup',
        { amount: topupAmount },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      setMessage(response.data.message);
      // Perbarui saldo pengguna di localStorage
      const updatedUser = { ...user, balance: response.data.balance.amount };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setAmount(''); // Bersihkan input setelah berhasil
    } catch (err) {
      console.error('Error during top-up:', err);
      if (err.response) {
        setError(err.response.data.message || 'Top-up gagal. Silakan coba lagi.');
      } else {
        setError('Koneksi gagal. Periksa koneksi internet Anda.');
      }
    }
  };

  return (
    <section className='w-full min-h-screen flex items-center justify-center bg-gray-100'>
      <Link to="/" className='bg-blue-400 text-white shadow-blue-600 shadow-md p-2 rounded-md absolute top-2 right-2'>Home</Link>
      <div className='h-125 w-95 bg-linear-to-t from-blue-400 to-white rounded-md shadow-xl relative flex items-center justify-center flex-col p-4 px-8 gap-4'>
        <div className='bg-blue-400 p-2 rounded-md absolute -top-5 left-1/3'>
          <h1 className='font-bold text-white text-4xl'>Top up</h1>
        </div>
        <h1 className='text-black font-semibold text-2xl'>Enter the amount</h1>
        <input 
          type="number" 
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className='w-full bg-gray-50 rounded-md text-2xl p-2 shadow-md' 
        />
        {message && <p className="text-green-500 font-semibold">{message}</p>}
        {error && <p className="text-red-500 font-semibold">{error}</p>}
        <button 
          onClick={handleTopUp}
          className='bg-blue-400 p-2 text-white font-semibold rounded-md'
        >
          Top up
        </button>
      </div>
    </section>
  );
}

export default Balance;