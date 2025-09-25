import { Link } from 'react-router-dom';

function ProdCart({ product, onRemove, onUpdateQuantity }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const item = product.product;
  let imagePath = item.image;
  if (imagePath) {
    imagePath = imagePath.replace(/\\/g, "/").replace("public/", "");
  }
  const fullImagePath = imagePath 
    ? `https://kfbt6z3d-3000.asse.devtunnels.ms/${imagePath}`
    : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2UzZTNlMyIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSIgZm9udC1zaXplPSIxMCIgZmlsbD0iIzk5OSI+RXJyb3IgTG9hZGluZzwvdGV4dD48L3N2Zz4=';

  return (
    <div className="w-full h-32 bg-white border-4 border-blue-400 flex items-center p-4 mb-4 rounded-lg">
      <div className="h-24 w-24 bg-blue-100 border-2 border-blue-300 mr-4 rounded-lg flex-shrink-0">
        <img
          src={fullImagePath}
          alt={item.product_name}
          className="h-full w-full object-cover rounded-lg"
          onError={(e) => {
            if (!e.target.src.includes('base64')) {
              e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2UzZTNlMyIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9Im1vbm9zcGFjZSIgZm9udC1zaXplPSIxMCIgZmlsbD0iIzk5OSI+RXJyb3IgTG9hZGluZzwvdGV4dD48L3N2Zz4=';
            }
          }}
        />
      </div>

      <div className="flex-1 flex flex-col justify-between h-full overflow-hidden">
        <div>
          <h2 className="text-xl font-bold text-gray-800 truncate">{item.product_name}</h2>
          <p className="text-sm text-gray-600 truncate">{item.description}</p>
        </div>
        <p className="text-lg font-bold text-blue-600">
          {formatPrice(parseFloat(item.price) * (product.quantity || 1))}
        </p>
      </div>

      <div className="flex flex-col items-center justify-between h-full ml-4 flex-shrink-0">
        <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => onUpdateQuantity(item.id, -1)}
            className="w-8 h-8 bg-blue-400 text-white rounded-lg flex items-center justify-center hover:bg-blue-500"
          >
            -
          </button>
          <span className="text-lg font-semibold min-w-8 text-center">
            {product.quantity || 1}
          </span>
          <button
            onClick={() => onUpdateQuantity(item.id, 1)}
            className="w-8 h-8 bg-blue-400 text-white rounded-lg flex items-center justify-center hover:bg-blue-500"
          >
            +
          </button>
        </div>
        <button
          onClick={() => onRemove(product.id)}
          className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors text-sm"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

export default ProdCart;