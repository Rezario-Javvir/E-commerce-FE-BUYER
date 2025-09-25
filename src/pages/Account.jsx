import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import paypal from "../assets/paypal.svg"
import axios from "axios";

function Account() {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ username: "", address: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    console.log("Saved user from localStorage:", savedUser);

    if (!savedUser) {
      console.warn("No user data found. Redirecting to sign in.");
      navigate("/SignIn");
      return;
    }

    try {
      const userData = JSON.parse(savedUser);
      console.log("Parsed user data:", userData);

      if (!userData || !userData.token) {
        throw new Error("Invalid user data structure");
      }

      setUser(userData);
      fetchUserProfile(userData.token);
    } catch (err) {
      console.error("Error parsing user data:", err);
      localStorage.removeItem("user");
      setUser(null);
      setError("Session expired. Please log in again.");
      navigate("/SignIn");
    }
  }, [navigate]);

  const fetchUserProfile = async (token) => {
    setError("");
    try {
      const response = await axios.get(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/profile/myprofile",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Profile fetch successful:", response.data);

      const profileData = response.data;
      const balanceAmount = profileData.user?.balance?.amount || "0";

      const userProfile = {
        id: profileData.id,
        address: profileData.address || "",
        email: profileData.email,
        user_id: profileData.user_id,
        username: profileData.username || "",
        balance: balanceAmount,
        token: token,
      };

      setUser(userProfile);
      localStorage.setItem("user", JSON.stringify(userProfile));

      setEditData({
        username: profileData.username || "",
        address: profileData.address || "",
      });
    } catch (err) {
      console.error("Error fetching user profile:", err);

      if (err.response?.status === 401) {
        setError("Session expired. Please log in again.");
        localStorage.removeItem("user");
        navigate("/SignIn");
      } else if (err.response?.status === 404) {
        setError("API endpoint not found. The URL might be wrong.");
      } else {
        setError("Failed to fetch profile data. Please try again.");
      }
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing && user) {
      setEditData({
        username: user.username || "",
        address: user.address || "",
      });
    }
    setError("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdateProfile = async () => {
    if (!user || !user.token) {
      setError("Authentication token not found. Please log in again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.put(
        "https://kfbt6z3d-3000.asse.devtunnels.ms/profile/myprofile/edit",
        {
          username: editData.username,
          address: editData.address,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      console.log("Update successful:", response.data);

      const updatedUser = {
        ...user,
        username: editData.username,
        address: editData.address,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Error updating profile:", err);

      if (err.response?.status === 401) {
        setError("Session expired. Please log in again.");
        localStorage.removeItem("user");
        navigate("/SignIn");
      } else if (err.response?.status === 404) {
        setError("Update endpoint not found. Please check the URL.");
      } else {
        setError("Failed to update profile. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/SignIn");
  };

  if (!user) {
    return (
      <section className="h-screen flex items-center justify-center flex-col bg-gradient-to-t to-blue-600 from-white gap-2">
        <h1 className="text-xl text-white font-semibold">
          You are <span className="text-red-500">not</span> logged in.
        </h1>
        <h1 className="text-white font-semibold">Choose one to continue</h1>
        <div className="bg-blue-400 p-4 flex gap-2">
          <Link
            className="bg-white p-2 font-semibold hover:shadow-inner"
            to="/SignIn"
          >
            Sign In
          </Link>
          <Link
            className="bg-white p-2 font-semibold hover:shadow-inner"
            to="/SignUp"
          >
            Sign Up
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-gray-100">
      <nav className="w-full h-15 flex items-center justify-between px-5">
        <h1 className="font-bold text-blue-400 text-2xl">Account Settings</h1>
        <div className="flex gap-5">
          <Link to="/" className="p-2 bg-blue-400 text-white font-semibold rounded-md">
            Home
          </Link>
          <button
            onClick={handleLogout}
            className="p-2 bg-red-500 text-white font-semibold rounded-md hover:bg-red-600"
          >
            Log Out
          </button>
        </div>
      </nav>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 mx-4 my-2 rounded">
          {error}
        </div>
      )}

      <div className="min-h-screen flex flex-col md:flex-row">
        <div className="flex-1 flex-wrap p-6 flex justify-center gap-5">
          <div className="bg-white h-25 w-110 flex items-center rounded-md shadow-md">
            <div className="-ml-10 w-100 h-15 bg-blue-400 flex justify-center items-center rounded-md">
              <h1 className="text-white font-semibold text-3xl">
                Managing Account
              </h1>
            </div>
          </div>

          <div className="bg-linear-to-t from-blue-400 to-white h-100 w-110 flex items-start justify-center p-3 flex-col gap-3 rounded-md shadow-md">
            <h1 className="font-bold">Email</h1>
            <input
              type="text"
              className="w-full p-2 border-2 font-bold text-white bg-blue-400 rounded-md"
              value={user.email || ""}
              readOnly
            />

            <h1 className="font-bold">User ID</h1>
            <input
              type="text"
              className="w-full p-2 border-2 font-bold text-white bg-blue-400 rounded-md"
              value={user.user_id || user.id || ""}
              readOnly
            />

            <h1 className="font-bold">Balance</h1>
            <input
              type="text"
              className="w-full p-2 border-2 font-bold text-white bg-green-500 rounded-md"
              value={`$ ${user.balance || "0"}`}
              readOnly
            />
          </div>
        </div>

        <div className="flex-1 p-6 flex items-center justify-center">
          <div className="relative bg-linear-to-t from-blue-400 to-white h-130 w-110 rounded-md flex items-center justify-between flex-col px-5 py-10 gap-3 shadow-xl">
            <div className="w-full">
              <h1 className="text-2xl font-bold text-gray-800">Username</h1>
              <input
                type="text"
                name="username"
                className="p-2 text-black text-xl bg-gray-100 font-medium w-full rounded-md shadow-md"
                value={editData.username}
                readOnly={!isEditing}
                onChange={handleInputChange}
              />

              <h1 className="text-2xl font-bold text-gray-800 mt-3">Address</h1>
              <input
                type="text"
                name="address"
                className="p-2 text-black text-xl bg-gray-100 font-medium w-full rounded-md shadow-md"
                value={editData.address}
                readOnly={!isEditing}
                onChange={handleInputChange}
              />
            </div>

            <div className="flex gap-2">
              {!isEditing ? (
                <button
                  onClick={handleEditToggle}
                  className="p-2 text-white bg-blue-400 font-bold text-2xl hover:bg-blue-500 rounded-md"
                >
                  Edit Data
                </button>
              ) : (
                <>
                  <button
                    onClick={handleUpdateProfile}
                    disabled={loading}
                    className="p-2 text-white bg-green-500 font-bold text-lg hover:bg-green-600 disabled:bg-gray-400 rounded-md"
                  >
                    {loading ? "Saving..." : "Save"}
                  </button>
                  <button
                    onClick={handleEditToggle}
                    className="p-2 text-white bg-red-500 font-bold text-lg hover:bg-red-600 rounded-md"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Account;