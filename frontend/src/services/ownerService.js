const API_URL = "http://localhost:8000/api/owner";

const ownerRequest = async (endpoint, token, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
};

// Owner dashboard
export const getOwnerDashboard = (restaurantId, token) =>
  ownerRequest(`/restaurants/${restaurantId}/dashboard`, token);

// Get owner products
export const getOwnerProducts = (restaurantId, token) =>
  ownerRequest(`/restaurants/${restaurantId}/products`, token);

// Add product
export const addOwnerProduct = (restaurantId, token, productData) =>
  ownerRequest(`/restaurants/${restaurantId}/products`, token, {
    method: "POST",
    body: JSON.stringify(productData),
  });

// Update product
export const updateOwnerProduct = (
  restaurantId,
  productId,
  token,
  productData,
) =>
  ownerRequest(`/restaurants/${restaurantId}/products/${productId}`, token, {
    method: "PUT",
    body: JSON.stringify(productData),
  });

// Update availability
export const updateOwnerProductAvailability = (
  restaurantId,
  productId,
  token,
  isAvailable,
) =>
  ownerRequest(
    `/restaurants/${restaurantId}/products/${productId}/availability`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify({ isAvailable }),
    },
  );

// Delete product (soft delete)
export const deleteOwnerProduct = (restaurantId, productId, token) =>
  ownerRequest(`/restaurants/${restaurantId}/products/${productId}`, token, {
    method: "DELETE",
  });

// Owner orders
export const getOwnerOrders = (restaurantId, token) =>
  ownerRequest(`/restaurants/${restaurantId}/orders`, token);

// Owner reports
export const getOwnerSalesSummary = (restaurantId, token) =>
  ownerRequest(`/restaurants/${restaurantId}/reports/summary`, token);
export const getMyRestaurants = (token) =>
  ownerRequest("/my-restaurants", token);

export const getOwnerOrderDetails = (restaurantId, orderId, token) =>
  ownerRequest(`/restaurants/${restaurantId}/orders/${orderId}`, token);

export const updateOwnerOrderStatus = (
  restaurantId,
  orderId,
  token,
  orderStatus,
) =>
  ownerRequest(`/restaurants/${restaurantId}/orders/${orderId}/status`, token, {
    method: "PATCH",
    body: JSON.stringify({ orderStatus }),
  });

export const getOwnerPaymentReport = (restaurantId, token) =>
  ownerRequest(`/restaurants/${restaurantId}/reports/payments`, token);

export const getOwnerDailySales = (restaurantId, token) =>
  ownerRequest(`/restaurants/${restaurantId}/reports/daily`, token);

export const getOwnerMonthlySales = (restaurantId, token) =>
  ownerRequest(`/restaurants/${restaurantId}/reports/monthly`, token);
