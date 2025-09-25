import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {

    e.preventDefault();
    if (searchQuery.trim()) {

      navigate(`/search?q=${searchQuery}`);
    }
  };

  return (
    <ul className="flex bg-blue-400 w-full py-5 px-1 text-white justify-around items-center fixed z-50 gap-2">
      <li>
        <h1 className="font-bold text-white text-sm md:text-2xl">
          <Link to="/">Akibazone</Link>
        </h1>
      </li>
      <li>

        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-white w-34 md:w-100 rounded-md text-black px-2 font-semibold"
          />

          <button type="submit" className="hidden">
            Search
          </button>
        </form>
      </li>

      <div className="flex font-semibold text-sm md:text-md">
        <li>
          <Link to="/Cart" className="border-r-3 border-gray-200 px-2">
            Cart
          </Link>
        </li>
        <li>
          <Link to="/Account" className="border-r-3 border-gray-200 px-2">
            Account
          </Link>
        </li>
        <li>
          <Link to="/History" className="border-r-3 border-gray-200 px-2">
            History
          </Link>
        </li>
        <li>
          <Link to="/Balance" className="px-2">
            Top up
          </Link>
        </li>
      </div>
    </ul>
  );
}

export default Navbar;