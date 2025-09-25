import React, { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react"; // Impor ikon mata

function SignUp() {
  const userRef = useRef();
  const errRef = useRef();
  const navigate = useNavigate();

  const [user, setUser] = useState('');
  const [pwd, setPwd] = useState('');
  const [email, setEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State untuk visibilitas password

  const [errMsg, setErrMsg] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    userRef.current.focus();
  }, []);

  useEffect(() => {
    setErrMsg('');
    setShowPopup(false);
  }, [user, pwd, email]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user || !pwd || !email) {
      setErrMsg("Please fill up all columns.");
      setShowPopup(true);
      return;
    }

    try {
      const response = await axios.post(
        'https://kfbt6z3d-3000.asse.devtunnels.ms/auth/buyer/register',
        {
          username: user,
          password: pwd,
          email: email,
          role_id: 1
        },
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );

      console.log(response.data);
      setSuccess(true);
      setUser('');
      setPwd('');
      setEmail('');
      navigate('/SignIn');
    } catch (err) {
      if (!err.response) {
        setErrMsg('No response from server.');
      } else if (err.response.status === 409) {
        setErrMsg('Username already exists.');
      } else {
        setErrMsg('Register failed.');
      }
      setShowPopup(true);
      errRef.current.focus();
    }
  };

  return (
    <section className="h-screen flex items-center justify-center bg-gray-100">
      {success ? (
        <div className="flex flex-col relative bg-gradient-to-b from-blue-50 to-blue-300 border-4 border-blue-400 h-130 w-100 items-center p-8">
          <h1 className="text-2xl font-bold text-green-600">Success!</h1>
          <p className="mt-4">
            <Link to="/SignIn" className="text-blue-500 hover:underline">Sign In</Link>
          </p>
        </div>
      ) : (
        <div className="flex flex-col relative bg-gradient-to-b from-white to-blue-300 h-130 w-100 items-center rounded-md shadow-xl">
          <p ref={errRef} className="offscreen" aria-live="assertive">{errMsg}</p>
          <div className="bg-blue-400 h-15 w-70 absolute -top-8 text-white flex items-center justify-center font-bold text-4xl rounded-md">
            Sign up
          </div>
          <form onSubmit={handleSubmit} className="h-full w-full flex p-5 flex-col justify-center gap-5 items-center">
            <div className="flex flex-col w-full">
              <label htmlFor="username" className="text-blue-600 font-semibold">
                Username:
              </label>
              <input
                type="text"
                id="username"
                ref={userRef}
                autoComplete="off"
                onChange={(e) => setUser(e.target.value)}
                value={user}
                required
                className="w-full h-10 p-2 text-blue-600 rounded-md shadow-md bg-gray-100"
              />
            </div>
            <div className="flex flex-col w-full">
              <label htmlFor="password" className="text-blue-600 font-semibold">
                Password:
              </label>
              {/* Tambahkan div relative untuk ikon */}
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"} // Menggunakan state untuk tipe input
                  id="password"
                  onChange={(e) => setPwd(e.target.value)}
                  value={pwd}
                  required
                  className="w-full h-10 p-2 text-blue-600 rounded-md shadow-md bg-gray-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            <div className="flex flex-col w-full">
              <label htmlFor="email" className="text-blue-600 font-semibold">
                Email:
              </label>
              <input
                type="email"
                id="email"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                required
                className="w-full h-10 p-2 text-blue-600 rounded-md shadow-md bg-gray-100"
              />
            </div>
            <p className="text-blue-400">Already have an account? <Link to="/SignIn" className="font-bold">Sign In</Link></p>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded w-full"
            >
              Sign Up
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default SignUp;