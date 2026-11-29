import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authFetch, getAccessToken } from "../utills/auth";

const CartContext = createContext();
const BASE_URL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");

const requestCart = async (path = "", options = {}) => {
  if (!BASE_URL) {
    throw new Error("VITE_DJANGO_BASE_URL is not configured");
  }

  const response = await authFetch(
    `${BASE_URL}/api/cart/${path}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    },
  );
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error || data?.detail || `Cart request failed (${response.status})`,
    );
  }

  return data;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [cartError, setCartError] = useState("");

  const fetchCart = useCallback(async () => {
    if (!getAccessToken()) {
      return;
    }

    const data = await requestCart();
    setCartItems(Array.isArray(data.item) ? data.item : []);
    setTotal(Number(data.total) || 0);
    setCartError("");
  }, []);

  useEffect(() => {
    const loadCart = () => {
      fetchCart().catch((error) => {
        setCartError(error.message || "Unable to load your cart.");
      });
    };

    const syncCart = () => {
      if (!getAccessToken()) {
        setCartItems([]);
        setTotal(0);
        setCartError("");
        return;
      }

      loadCart();
    };

    if (getAccessToken()) {
      loadCart();
    }
    window.addEventListener("auth-change", syncCart);
    window.addEventListener("storage", syncCart);
    return () => {
      window.removeEventListener("auth-change", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, [fetchCart]);

  const addToCart = async (productId) => {
    setCartError("");
    try {
      await requestCart("add/", {
        method: "POST",
        body: JSON.stringify({ product_id: productId }),
      });
      await fetchCart();
    } catch (error) {
      setCartError(error.message || "Unable to add this product to your cart.");
      throw error;
    }
  };

  const removeFromCart = async (itemId) => {
    setCartError("");
    try {
      await requestCart("remove/", {
        method: "POST",
        body: JSON.stringify({ item_id: itemId }),
      });
      await fetchCart();
    } catch (error) {
      setCartError(error.message || "Unable to remove this item.");
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) {
      await removeFromCart(itemId);
      return;
    }

    setCartError("");
    try {
      await requestCart("update/", {
        method: "POST",
        body: JSON.stringify({ item_id: itemId, quantity }),
      });
      await fetchCart();
    } catch (error) {
      setCartError(error.message || "Unable to update this item.");
    }
  };

  const clearCart = () => {
    setCartItems([]);
    setTotal(0);
    setCartError("");
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        total,
        cartError,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
