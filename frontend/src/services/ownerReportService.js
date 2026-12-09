const API_URL = "http://localhost:8000/api/owner";

const ownerReportRequest = async (endpoint, token) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch owner reports");
  }

  return data;
};

export const getOwnerSalesSummary = (restaurantId, token) =>
  ownerReportRequest(`/restaurants/${restaurantId}/reports/summary`, token);

export const getOwnerPaymentReport = (restaurantId, token) =>
  ownerReportRequest(`/restaurants/${restaurantId}/reports/payments`, token);

export const getOwnerDailySales = (restaurantId, token) =>
  ownerReportRequest(`/restaurants/${restaurantId}/reports/daily`, token);

export const getOwnerMonthlySales = (restaurantId, token) =>
  ownerReportRequest(`/restaurants/${restaurantId}/reports/monthly`, token);
