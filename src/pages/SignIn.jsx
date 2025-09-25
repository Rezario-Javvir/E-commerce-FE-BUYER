import React, { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react"; // Impor ikon dari lucide-react

function SignIn() {
    const userRef = useRef();
    const errRef = useRef();
    const navigate = useNavigate();

    const [user, setUser] = useState('');
    const [pwd, setPwd] = useState('');
    const [ads, setAds] = useState('');
    const [errMsg, setErrMsg] = useState('');
    const [success, setSuccess] = useState(false);
    const [showPopup, setShowPopup] = useState(false);
    const [showPassword, setShowPassword] = useState(false); // Tambahkan state untuk visibilitas password

    useEffect(() => {
        userRef.current.focus();
    }, []);

    useEffect(() => {
        setErrMsg('');
    }, [user, pwd]);

    const handleSubmit = async (e) => {
        e.preventDefault();
    
        try {
            const response = await axios.post(
                'https://kfbt6z3d-3000.asse.devtunnels.ms/auth/buyer/login',
                { username: user, password: pwd },
                {
                    headers: { 'Content-Type': 'application/json' }
                }
            );
    
            console.log("Login Response:", response.data);
    
            // Perbaikan di sini: Akses properti Token dan User dari responsData
            const { Token, User } = response.data.responsData;
    
            const userData = {
                ...User,
                token: Token,
            };
    
            localStorage.setItem("user", JSON.stringify(userData));
    
            setSuccess(true);
            setUser('');
            setPwd('');
            navigate('/');
        }
        catch (err) {
            if (!err.response) {
                setErrMsg('No Server Response');
            } else if (err.response.status === 401) {
                setErrMsg('Invalid Username or Password');
            } else {
                setErrMsg('Login Failed');
            }
            setShowPopup(true);
        }
    };
      

    return (
        <section className="h-screen flex items-center justify-center bg-gray-100">
            <div className="flex flex-col relative bg-gradient-to-b from-white to-blue-300 shadow-xl h-130 w-100 items-center rounded-md">
                <div className="bg-blue-400 h-15 w-70 absolute -top-8 text-white flex items-center justify-center font-bold text-4xl rounded-md">
                    Sign In
                </div>
                {success ? (
                    <section className="h-full w-full flex text-2xl flex-col items-center justify-center text-blue-400">
                        <h1>Successfully logged in!</h1>
                        <br />
                        <Link to="/" className="font-bold underline">
                            Go to home
                        </Link>
                    </section>
                ) : (
                    <>
                        <p ref={errRef} className="offscreen" aria-live="assertive">
                            {errMsg}
                        </p>
                        <div className="h-full w-full flex p-5 flex-col justify-center gap-5 items-center">
                            <form onSubmit={handleSubmit} className="w-full">
                                <label htmlFor="username" className="text-blue-600 font-semibold">
                                    Username:
                                </label>
                                <input
                                    type="text"
                                    id="username"
                                    className="w-full h-10 p-2 text-blue-600 bg-gray-100 shadow-md rounded-md"
                                    ref={userRef}
                                    autoComplete="off"
                                    onChange={(e) => setUser(e.target.value)}
                                    value={user}
                                    required
                                />
                                <label htmlFor="password" className="text-blue-600 font-semibold mt-4">
                                    Password:
                                </label>
                                {/* Tambahkan div relative untuk menempatkan ikon */}
                                <div className="relative w-full"> 
                                    <input
                                        type={showPassword ? "text" : "password"} // Ganti tipe input berdasarkan state
                                        id="password"
                                        className="w-full h-10 p-2 text-blue-600 bg-gray-100 shadow-md rounded-md"
                                        onChange={(e) => setPwd(e.target.value)}
                                        value={pwd}
                                        required
                                    />
                                    {/* Tambahkan tombol ikon mata */}
                                    <button 
                                        type="button" 
                                        onClick={() => setShowPassword(!showPassword)} 
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                                <button
                                    type="submit"
                                    className="bg-blue-500 px-3 py-2 text-white rounded-md font-semibold mt-6 w-full"
                                >
                                    Sign In
                                </button>
                            </form>
                            <p className="text-blue-600">
                                Don't have an account? <Link to="/SignUp" className="font-bold">Sign Up</Link>
                            </p>
                        </div>
                    </>
                )}
            </div>

            {/* Popup untuk pesan gagal */}
            {showPopup && (
                <div className="fixed inset-0 bg-white bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-6 shadow-xl max-w-sm w-full text-center border-4 border-blue-400">
                        <h2 className="text-2xl font-bold text-red-500 mb-4">Login Failed</h2>
                        <p className="text-gray-700 mb-6">{errMsg}</p>

                        <button
                            onClick={() => setShowPopup(false)}
                            className="bg-blue-400 text-white px-4 py-2 hover:bg-blue-600 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

export default SignIn;