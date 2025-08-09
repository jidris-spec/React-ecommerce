import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { addCart } from "../redux/action";

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const Products = () => {
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState(data);
  const [loading, setLoading] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState({});
  let componentMounted = true;

  const dispatch = useDispatch();

  const addProduct = (product, selectedVariant = null) => {
    const productToAdd = {
      ...product,
      selectedVariant: selectedVariant || selectedVariants[product.id] || null
    };
    dispatch(addCart(productToAdd));
  };

  const handleVariantChange = (productId, variant) => {
    setSelectedVariants(prev => ({
      ...prev,
      [productId]: variant
    }));
  };

  const isProductOutOfStock = (product) => {
    if (!product.variants || product.variants.length === 0) {
      return product.stock === 0 || product.stock === undefined;
    }
    
    return product.variants.every(variant => variant.stock === 0);
  };

  const getAvailableVariants = (product) => {
    if (!product.variants) return [];
    return product.variants.filter(variant => variant.stock > 0);
  };

  const getCurrentStock = (product) => {
    const selectedVariant = selectedVariants[product.id];
    if (selectedVariant) {
      return selectedVariant.stock;
    }
    return product.stock || 0;
  };

  useEffect(() => {
    const getProducts = async () => {
      setLoading(true);
      const response = await fetch("https://fakestoreapi.com/products/");
      if (componentMounted) {
        const products = await response.clone().json();
        // Transform API data to include stock information for demo purposes
        const productsWithStock = products.map(product => ({
          ...product,
          stock: Math.floor(Math.random() * 20), // Random stock for demo
          // Some products get variants for demo
          variants: Math.random() > 0.7 ? [
            {
              name: "Standard",
              price: product.price,
              stock: Math.floor(Math.random() * 10)
            },
            {
              name: "Premium",
              price: (product.price * 1.2).toFixed(2),
              stock: Math.floor(Math.random() * 5)
            }
          ] : null
        }));
        
        setData(productsWithStock);
        setFilter(productsWithStock);
        setLoading(false);
      }

      return () => {
        componentMounted = false;
      };
    };

    getProducts();
  }, []);

  const Loading = () => {
    return (
      <>
        <div className="col-12 py-5 text-center">
          <Skeleton height={40} width={560} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
      </>
    );
  };

  const filterProduct = (cat) => {
    const updatedList = data.filter((item) => item.category === cat);
    setFilter(updatedList);
  };

  const ShowProducts = () => {
    return (
      <>
        <div className="buttons text-center py-5">
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => setFilter(data)}
          >
            All
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("men's clothing")}
          >
            Men's Clothing
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("women's clothing")}
          >
            Women's Clothing
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("jewelery")}
          >
            Jewelery
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("electronics")}
          >
            Electronics
          </button>
        </div>

{filter.map((product) => {
          const outOfStock = isProductOutOfStock(product);
          const availableVariants = getAvailableVariants(product);
          const selectedVariant = selectedVariants[product.id];
          const currentStock = getCurrentStock(product);
          
          return (
            <div
              id={product.id}
              key={product.id}
              className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4"
            >
              <div className={`card text-center h-100 ${outOfStock ? 'opacity-75' : ''}`} key={product.id}>
                <div className="position-relative">
                  <img
                    className="card-img-top p-3"
                    src={product.image}
                    alt="Card"
                    height={300}
                  />
                  {outOfStock && (
                    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50">
                      <span className="badge bg-danger fs-6 p-2">Out of Stock</span>
                    </div>
                  )}
                </div>
                <div className="card-body">
                  <h5 className="card-title">
                    {product.title.substring(0, 12)}...
                  </h5>
                  <p className="card-text">
                    {product.description.substring(0, 90)}...
                  </p>
                </div>
                <ul className="list-group list-group-flush">
                  <li className="list-group-item lead">
                    $ {selectedVariant ? selectedVariant.price || product.price : product.price}
                    {currentStock > 0 && currentStock <= 5 && (
                      <small className="text-warning d-block">Only {currentStock} left!</small>
                    )}
                  </li>
                </ul>
                
                {/* Variant Dropdown */}
                {product.variants && product.variants.length > 0 && (
                  <div className="card-body py-2">
                    <select 
                      className="form-select form-select-sm"
                      value={selectedVariant ? JSON.stringify(selectedVariant) : ''}
                      onChange={(e) => {
                        const variant = e.target.value ? JSON.parse(e.target.value) : null;
                        handleVariantChange(product.id, variant);
                      }}
                      disabled={outOfStock}
                    >
                      <option value="">Select variant...</option>
                      {product.variants.map((variant, index) => (
                        <option 
                          key={index} 
                          value={JSON.stringify(variant)}
                          disabled={variant.stock === 0}
                        >
                          {variant.name} {variant.price && `- $${variant.price}`} 
                          {variant.stock === 0 ? ' (Out of Stock)' : variant.stock <= 5 ? ` (${variant.stock} left)` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div className="card-body">
                  <Link
                    to={"/product/" + product.id}
                    className={`btn m-1 ${outOfStock ? 'btn-secondary' : 'btn-dark'}`}
                  >
                    {outOfStock ? 'View Details' : 'Buy Now'}
                  </Link>
                  <button
                    className={`btn m-1 ${outOfStock ? 'btn-secondary' : 'btn-dark'}`}
                    disabled={outOfStock || (product.variants && product.variants.length > 0 && !selectedVariant)}
                    onClick={() => {
                      if (!outOfStock) {
                        toast.success("Added to cart");
                        addProduct(product, selectedVariant);
                      }
                    }}
                  >
                    {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </>
    );
  };
  return (
    <>
      <div className="container my-3 py-3">
        <div className="row">
          <div className="col-12">
            <h2 className="display-5 text-center">Latest Products</h2>
            <hr />
          </div>
        </div>
        <div className="row justify-content-center">
          {loading ? <Loading /> : <ShowProducts />}
        </div>
      </div>
    </>
  );
};

export default Products;
