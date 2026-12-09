
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {

  // Restore cart items from localStorage
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("brewhub-cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Error loading cart:", error);
      return [];
    }
  });

  // Restore restaurant ID from localStorage
  const [cartRestaurantId, setCartRestaurantId] = useState(() => {
    const savedRestaurantId = localStorage.getItem(
      "brewhub-restaurant-id"
    );

    return savedRestaurantId
      ? Number(savedRestaurantId)
      : null;
  });

  // Save cart whenever it changes
  useEffect(() => {
    localStorage.setItem(
      "brewhub-cart",
      JSON.stringify(cartItems)
    );

    if (cartRestaurantId !== null) {
      localStorage.setItem(
        "brewhub-restaurant-id",
        String(cartRestaurantId)
      );
    } else {
      localStorage.removeItem("brewhub-restaurant-id");
    }
  }, [cartItems, cartRestaurantId]);

  // Add product to cart
  const addToCart = (product, restaurantId) => {
    const numericRestaurantId = Number(restaurantId);

    if (
      cartRestaurantId !== null &&
      cartRestaurantId !== numericRestaurantId
    ) {
      return {
        success: false,
        message: "You can order from only one restaurant at a time.",
      };
    }

    setCartRestaurantId(numericRestaurantId);

    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.product_id === product.product_id
      );

      if (existingItem) {
        return previousItems.map((item) =>
          item.product_id === product.product_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previousItems,
        {
          ...product,
          quantity: 1,
        },
      ];
    });

    return {
      success: true,
      message: `${product.product_name} added to cart.`,
    };
  };

  // Update product quantity
  const updateQuantity = (productId, change) => {
    const updatedItems = cartItems
      .map((item) => {
        if (item.product_id === productId) {
          return {
            ...item,
            quantity: item.quantity + change,
          };
        }

        return item;
      })
      .filter((item) => item.quantity > 0);

    setCartItems(updatedItems);

    if (updatedItems.length === 0) {
      setCartRestaurantId(null);
    }
  };

  // Remove product from cart
  const removeFromCart = (productId) => {
    const updatedItems = cartItems.filter(
      (item) => item.product_id !== productId
    );

    setCartItems(updatedItems);

    if (updatedItems.length === 0) {
      setCartRestaurantId(null);
    }
  };
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  const clearCart = () => {
  setCartItems([]);
  setCartRestaurantId(null);
};
  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartRestaurantId,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};




export const useCart = () => {
  return useContext(CartContext);
};
