import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePublicCategories } from "./usePublicCategories"; // Pastikan path hook ini benar

// Ikon Hamburger Menu
const MenuIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
);

// Ikon Tutup (X)
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

function Navbar() {
  const [searchQuery, setSearchQuery] = useState("");
  // Nilai default selectedCategory adalah string kosong ("") yang sesuai dengan option "All Category"
  const [selectedCategory, setSelectedCategory] = useState(""); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const navigate = useNavigate();
  // Mengambil daftar kategori dari custom hook
  const categories = usePublicCategories(); 

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();

    // PERBAIKAN: Logika navigasi harus selalu dijalankan, 
    // meskipun hanya ada kategori yang dipilih atau hanya ada query.
    
    let url = "/search";
    let params = [];

    // Tambahkan query (q) jika ada
    if (query) {
      params.push(`q=${encodeURIComponent(query)}`);
    }
    
    // Tambahkan category_id jika dipilih (nilai bukan string kosong "")
    if (selectedCategory) {
      params.push(`category_id=${encodeURIComponent(selectedCategory)}`);
    }

    // Jika tidak ada parameter sama sekali, tetap navigasi ke /search (untuk menampilkan semua)
    const finalUrl = params.length > 0 ? `${url}?${params.join('&')}` : url;

    navigate(finalUrl);
    setIsSidebarOpen(false); 
  };

  const NavLinks = [
    { to: "/Cart", label: "Cart" },
    { to: "/Account", label: "Account" },
    { to: "/History", label: "History" },
    { to: "/Balance", label: "Top up" },
  ];

  return (
    <>
      {/* --- START NAVBAR (HEADER) --- */}
      <ul className="flex flex-col md:flex-row bg-blue-700 w-full py-2 px-8 text-white fixed top-0 z-50 shadow-lg justify-center">
        
        {/* Baris 1: Logo dan Menu (Mobile) */}
        <div className="flex items-center justify-between w-full md:w-auto md:justify-start gap-4 py-1">
            {/* Hamburger Icon */}
            <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                className="text-white hover:text-blue-100 p-1 rounded transition-colors md:hidden"
            >
                {isSidebarOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
            
            <li>
                <h1 className="font-bold text-white text-xl md:text-2xl">
                    <Link to="/">Akibazone</Link>
                </h1>
            </li>

            {/* Placeholder agar justify-between di mobile bekerja, disembunyikan di md */}
            <div className="md:hidden"></div>
        </div>
        
        {/* Baris 2 (Mobile) / Integrasi (Desktop): Search dan Category */}
        <li className="flex gap-2 items-center flex-grow w-full md:w-auto md:mx-4 max-w-xl py-1">
          <form onSubmit={handleSearch} className="flex gap-1 items-center w-full">
            
            {/* Dropdown Kategori */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white rounded-md text-black px-1 py-1 font-semibold text-sm cursor-pointer border-none focus:ring-0 whitespace-nowrap"
            >
              <option value="">All Category</option>
              {/* Tambahkan pengecekan array categories untuk menghindari error */}
              {Array.isArray(categories) && categories.map((cat) => {
                // Pastikan hanya kategori dengan ID yang valid yang ditampilkan
                if (cat.id) {
                    return (
                        <option key={cat.id} value={cat.id}>
                            {cat.category_name}
                        </option>
                    );
                }
                return null;
              })}
            </select>
            
            {/* Search Input */}
            <input
              type="text"
              placeholder="Search product"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white flex-grow rounded-md text-black px-2 py-1 font-semibold border-none focus:ring-0"
            />

            {/* Tombol Search eksplisit (Terlihat di desktop) */}
            <button 
                type="submit" 
                className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-md transition-colors font-semibold hidden md:block"
            >
              Search
            </button>
            
            {/* Tombol submit tersembunyi (agar menekan Enter tetap berfungsi) */}
            <button type="submit" className="hidden">Submit</button>
          </form>
        </li>

        {/* Link Desktop (Terlihat di layar besar) */}
        <div className="hidden md:flex font-semibold text-md gap-4 items-center">
            {NavLinks.map(link => (
                <li key={link.to}>
                    <Link to={link.to} className="hover:text-blue-200 transition-colors">
                        {link.label}
                    </Link>
                </li>
            ))}
        </div>
      </ul>
      {/* --- END NAVBAR --- */}

      {/* --- START SIDEBAR --- */}
      <div 
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-xl transform transition-transform duration-300 z-40 md:hidden ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 mt-16 flex flex-col space-y-4 pt-15">
            <h2 className="text-xl font-bold text-gray-800 border-b pb-2">Menu</h2>
            
            {NavLinks.map(link => (
                <Link 
                    key={link.to} 
                    to={link.to} 
                    onClick={() => setIsSidebarOpen(false)} 
                    className="text-gray-700 hover:bg-blue-50 hover:text-blue-600 p-2 rounded transition-colors font-medium"
                >
                    {link.label}
                </Link>
            ))}
        </div>
      </div>

      {/* Overlay */}
      {isSidebarOpen && (
        <div 
            className="fixed inset-0 bg-black opacity-50 z-30 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
      {/* --- END SIDEBAR --- */}
    </>
  );
}

export default Navbar;


// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { usePublicCategories } from "./usePublicCategories"; 

// // Ikon Hamburger Menu
// const MenuIcon = () => (
//     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//         <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
//     </svg>
// );

// // Ikon Tutup (X)
// const CloseIcon = () => (
//     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//         <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
//     </svg>
// );

// function Navbar() {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("");
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
//   const navigate = useNavigate();
//   const categories = usePublicCategories(); 

//   const handleSearch = (e) => {
//     e.preventDefault();
//     const query = searchQuery.trim();

//     if (query || selectedCategory) {
//       let url = "/search";
//       let params = [];

//       if (query) {
//         params.push(`q=${query}`);
//       }
//       if (selectedCategory) {
//         params.push(`category_id=${selectedCategory}`);
//       }

//       navigate(`${url}?${params.join('&')}`);
//       setIsSidebarOpen(false); 
//     }
//   };

//   const NavLinks = [
//     { to: "/Cart", label: "Cart" },
//     { to: "/Account", label: "Account" },
//     { to: "/History", label: "History" },
//     { to: "/Balance", label: "Top up" },
//   ];

//   return (
//     <>
//       {/* --- START NAVBAR (HEADER) --- */}
//       <ul className="flex flex-col md:flex-row bg-blue-700 w-full py-2 px-8 text-white fixed top-0 z-50 shadow-lg justify-center">
        
//         {/* Baris 1: Logo dan Menu (Mobile) */}
//         <div className="flex items-center justify-between w-full md:w-auto md:justify-start gap-4 py-1">
//             {/* Hamburger Icon */}
//             <button 
//                 onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
//                 className="text-white hover:text-blue-100 p-1 rounded transition-colors md:hidden"
//             >
//                 {isSidebarOpen ? <CloseIcon /> : <MenuIcon />}
//             </button>
            
//             <li>
//                 <h1 className="font-bold text-white text-xl md:text-2xl">
//                     <Link to="/">Akibazone</Link>
//                 </h1>
//             </li>

//             {/* Placeholder agar justify-between di mobile bekerja, disembunyikan di md */}
//             <div className="md:hidden"></div>
//         </div>
        
//         {/* Baris 2 (Mobile) / Integrasi (Desktop): Search dan Category */}
//         <li className="flex gap-2 items-center flex-grow w-full md:w-auto md:mx-4 max-w-xl py-1">
//           <form onSubmit={handleSearch} className="flex gap-1 items-center w-full">
            
//             {/* Dropdown Kategori */}
//             <select
//               value={selectedCategory}
//               onChange={(e) => setSelectedCategory(e.target.value)}
//               className="bg-white rounded-md text-black px-1 py-1 font-semibold text-sm cursor-pointer border-none focus:ring-0 whitespace-nowrap"
//             >
//               <option value="">All Category</option>
//               {categories.map((cat) => (
//                 <option key={cat.id} value={cat.id}>
//                   {cat.category_name}
//                 </option>
//               ))}
//             </select>
            
//             {/* Search Input */}
//             <input
//               type="text"
//               placeholder="Search product"
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="bg-white flex-grow rounded-md text-black px-2 py-1 font-semibold border-none focus:ring-0"
//             />

//             <button type="submit" className="hidden">Search</button>
//           </form>
//         </li>

//         {/* Link Desktop (Terlihat di layar besar) */}
//         <div className="hidden md:flex font-semibold text-md gap-4 items-center">
//             {NavLinks.map(link => (
//                 <li key={link.to}>
//                     <Link to={link.to} className="hover:text-blue-200 transition-colors">
//                         {link.label}
//                     </Link>
//                 </li>
//             ))}
//         </div>
//       </ul>
//       {/* --- END NAVBAR --- */}

//       {/* --- START SIDEBAR --- */}
//       <div 
//         className={`fixed top-0 left-0 h-full w-64 bg-white shadow-xl transform transition-transform duration-300 z-40 md:hidden ${
//           isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
//         }`}
//       >
//         <div className="p-5 mt-16 flex flex-col space-y-4 pt-15">
//             <h2 className="text-xl font-bold text-gray-800 border-b pb-2">Menu</h2>
            
//             {NavLinks.map(link => (
//                 <Link 
//                     key={link.to} 
//                     to={link.to} 
//                     onClick={() => setIsSidebarOpen(false)} 
//                     className="text-gray-700 hover:bg-blue-50 hover:text-blue-600 p-2 rounded transition-colors font-medium"
//                 >
//                     {link.label}
//                 </Link>
//             ))}
//         </div>
//       </div>

//       {/* Overlay */}
//       {isSidebarOpen && (
//         <div 
//             className="fixed inset-0 bg-black opacity-50 z-30 md:hidden"
//             onClick={() => setIsSidebarOpen(false)}
//         ></div>
//       )}
//       {/* --- END SIDEBAR --- */}
//     </>
//   );
// }

// export default Navbar;