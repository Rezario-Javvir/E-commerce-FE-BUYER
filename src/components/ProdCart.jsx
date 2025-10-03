import PropTypes from 'prop-types';

/**
 * @param {number} price Harga dalam format angka.
 * @returns {string} Harga yang diformat.
 */
const formatPrice = (price) => {
 
  const numericPrice = parseFloat(price) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(numericPrice);
};

// SVG data untuk gambar fallback
const FALLBACK_IMAGE_SVG = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2UzZTNlMyIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSIgZm9udC1zaXplPSIxMCIgZmlsbD0iIzk5OSI+RXJyb3IgTG9hZGluZzwvdGV4dD48L3N2Zz4=';
const BASE_IMAGE_URL = 'https://kfbt6z3d-3000.asse.devtunnels.ms/';


function ProdCart({ product, onRemove, onUpdateQuantity }) {
 
  const { product: item, quantity, id: cartItemId } = product;
  const { id: productId, image, product_name, description, price } = item;


  let imagePath = image;
  if (imagePath) {
    
    imagePath = imagePath.replace(/\\/g, '/').replace('public/', '');
  }

  const fullImagePath = imagePath
    ? `${BASE_IMAGE_URL}${imagePath}`
    : FALLBACK_IMAGE_SVG;

  const handleImageError = (e) => {

    if (!e.target.src.includes('base64')) {
      e.target.src = FALLBACK_IMAGE_SVG;
    }
  };

  const handleDecrease = () => {

    if (quantity > 1) {
      onUpdateQuantity(productId, -1, quantity - 1);
    }
  };

  const handleIncrease = () => {
    onUpdateQuantity(productId, 1, quantity + 1);
  };
    
  const itemTotalPrice = parseFloat(price) * (quantity || 1);

  return (
    <div className="w-full h-32 bg-white border-4 border-blue-400 flex items-center p-4 mb-4 rounded-lg">
      <div className="h-24 w-24 bg-blue-100 border-2 border-blue-300 mr-4 rounded-lg flex-shrink-0">
        <img
          src={fullImagePath}
          alt={product_name}
          className="h-full w-full object-cover rounded-lg"
          onError={handleImageError}
        />
      </div>

      <div className="flex-1 flex flex-col justify-between h-full overflow-hidden">
        <div>
          <h2 className="text-xl font-bold text-gray-800 truncate">{product_name}</h2>
          <p className="text-sm text-gray-600 truncate">{description}</p>
        </div>
        {/* Total harga untuk item ini */}
        <p className="text-lg font-bold text-blue-600">
          {formatPrice(itemTotalPrice)}
        </p>
      </div>

      <div className="flex flex-col items-center justify-between h-full ml-4 flex-shrink-0">
        <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
          <button
            onClick={handleDecrease}
            className="w-8 h-8 bg-blue-400 text-white rounded-lg flex items-center justify-center hover:bg-blue-500 disabled:opacity-50"
            disabled={quantity <= 1} // Disable jika kuantitas 1
          >
            -
          </button>
          <span className="text-lg font-semibold min-w-8 text-center">
            {quantity || 1}
          </span>
          <button
            onClick={handleIncrease}
            className="w-8 h-8 bg-blue-400 text-white rounded-lg flex items-center justify-center hover:bg-blue-500"
          >
            +
          </button>
        </div>
        <button
          // Menggunakan cartItemId untuk memastikan item keranjang yang benar dihapus
          onClick={() => onRemove(cartItemId)}
          className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors text-sm"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

// Direkomendasikan untuk menambahkan PropTypes
ProdCart.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    quantity: PropTypes.number.isRequired,
    product: PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired, 
      product_name: PropTypes.string.isRequired,
      description: PropTypes.string,
      price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      image: PropTypes.string,
    }).isRequired,
  }).isRequired,
  onRemove: PropTypes.func.isRequired,
  onUpdateQuantity: PropTypes.func.isRequired,
};

export default ProdCart;