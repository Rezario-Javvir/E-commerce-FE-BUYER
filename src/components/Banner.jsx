import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function Banner() {
    const [bannerProduct, setBannerProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fungsi untuk memformat harga menjadi format mata uang desimal
    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    };

    useEffect(() => {
        axios.get("https://kfbt6z3d-3000.asse.devtunnels.ms/product")
            .then(response => {
                const productsData = response.data.product;
                const validProducts = productsData.filter(
                    (product) => product.product_id || product.id
                );
                
                if (validProducts.length > 0) {
                    const product = validProducts[0];
                    let cleanedImagePath = product.image;
                    if (cleanedImagePath) {
                        cleanedImagePath = cleanedImagePath.replace(/\\/g, "/").replace("public/", "");
                    }
                    const processedProduct = {
                        ...product,
                        id: product.product_id || product.id,
                        image: `https://kfbt6z3d-3000.asse.devtunnels.ms/${cleanedImagePath}`
                    };
                    setBannerProduct(processedProduct);
                }
                setLoading(false);
            })
            .catch(error => {
                console.error("Error fetching banner data:", error);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <div className="mt-5 h-96 w-full flex items-center justify-center">Loading banner...</div>;
    }

    if (!bannerProduct) {
        return <div className="mt-5 h-96 w-full flex items-center justify-center">No banner product available.</div>;
    }

    return (
        <div className="mt-5 h-screen w-full flex relative bg-gradient-to-t from-blue-700 to-white flex-col md:flex-row">
            <div className='md:h-full md:w-1/2'>
                <img src={bannerProduct.image} alt={bannerProduct.product_name} className='w-auto h-100 md:h-140 absolute bottom-0' />
            </div>

            <div className='md:h-full md:w-1/2 flex flex-col md:items-start items-end justify-center px-4 gap-2 text-black text-right md:text-left'>
                <h1 className='font-bold text-4xl'>{bannerProduct.product_name}</h1>
                <p className=''>{bannerProduct.description}</p>
         
                <h1 className='font-bold text-4xl'>{formatPrice(bannerProduct.price)}</h1>
                <Link to={`/product/${bannerProduct.id}`} className='p-2 text-black bg-white font-bold text-xl w-3/10 flex items-center justify-center rounded-md'>View</Link>
            </div>
        </div>
    );
}

export default Banner;