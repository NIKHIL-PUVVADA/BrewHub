import { Routes, Route } from "react-router-dom";
import Checkout from "./pages/Checkout";
import Home from "./pages/Home";
import RestaurantMenu from "./pages/RestaurantMenu";
import Cart from "./pages/Cart";
import Register from "./pages/Register";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import OrderHistory from "./pages/OrderHistory";
import OrderDetails from "./pages/OrderDetails";
import OwnerDashboard from "./pages/OwnerDashboard";
import OwnerProducts from "./pages/OwnerProducts";
import OwnerOrders from "./pages/OwnerOrders";
import OwnerReports from "./pages/OwnerReports";


function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      
      <Route
        path="/restaurant/:restaurantId"
        element={<RestaurantMenu />}
      />
      <Route path="/cart" element={<Cart />} />
      
      <Route
        path="/checkout"
        element={
          <ProtectedRoute allowedRoles={["customer", "restaurant_owner"]}>
            <Checkout />
          </ProtectedRoute>
        }
      />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/orders" element={
        <ProtectedRoute allowedRoles={["customer", "restaurant_owner"]}>
          <OrderHistory />
        </ProtectedRoute>
      } /> 
      <Route path="/orders/:orderId" element={
        <ProtectedRoute allowedRoles={["customer", "restaurant_owner"]}>
          <OrderDetails />
        </ProtectedRoute>
      } />
      <Route path="/owner/dashboard" element={
        <ProtectedRoute allowedRoles={["restaurant_owner"]}>
          <OwnerDashboard />
        </ProtectedRoute>
      } />
      <Route path="/owner/products" element={
        <ProtectedRoute allowedRoles={["restaurant_owner"]}>
          <OwnerProducts />
        </ProtectedRoute>
      } />
      <Route path="/owner/orders" element={
        <ProtectedRoute allowedRoles={["restaurant_owner"]}>
          <OwnerOrders />
        </ProtectedRoute>
      } />
      <Route path="/owner/reports" element={
        <ProtectedRoute allowedRoles={["restaurant_owner"]}>
          <OwnerReports />
        </ProtectedRoute>
      } />
    </Routes>
  );
}

export default App;