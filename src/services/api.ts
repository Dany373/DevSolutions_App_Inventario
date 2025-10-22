const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiService {
  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error en la petición');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  get(endpoint: string) {
    return this.request(endpoint);
  }

  post(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  put(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  delete(endpoint: string) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }
}

const apiService = new ApiService();

// Inventory API
export const inventoryAPI = {
  getReport: () => apiService.get('/inventory/report'),
  getByItem: (itemId: number) => apiService.get(`/inventory/item/${itemId}`),
  updateInventory: (data: any) => apiService.put('/inventory/update', data),
  getLowStock: () => apiService.get('/inventory/low-stock'),
};

// Items API
export const itemsAPI = {
  getAll: () => apiService.get('/items'),
  getById: (id: number) => apiService.get(`/items/${id}`),
  create: (data: any) => apiService.post('/items', data),
  update: (id: number, data: any) => apiService.put(`/items/${id}`, data),
  delete: (id: number) => apiService.delete(`/items/${id}`),
};

// Categories API
export const categoriesAPI = {
  getAll: () => apiService.get('/categories'),
  create: (data: any) => apiService.post('/categories', data),
  update: (id: number, data: any) => apiService.put(`/categories/${id}`, data),
  delete: (id: number) => apiService.delete(`/categories/${id}`),
};

// Warehouses API
export const warehousesAPI = {
  getAll: () => apiService.get('/warehouses'),
  create: (data: any) => apiService.post('/warehouses', data),
  update: (id: number, data: any) => apiService.put(`/warehouses/${id}`, data),
  delete: (id: number) => apiService.delete(`/warehouses/${id}`),
};

// Units API
export const unitsAPI = {
  getAll: () => apiService.get('/units'),
  create: (data: any) => apiService.post('/units', data),
  update: (id: number, data: any) => apiService.put(`/units/${id}`, data),
  delete: (id: number) => apiService.delete(`/units/${id}`),
};

// Movements API
export const movementsAPI = {
  getAll: (params?: { page?: number; limit?: number; itemId?: number; tipoMovimiento?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.itemId) queryParams.append('itemId', params.itemId.toString());
    if (params?.tipoMovimiento) queryParams.append('tipoMovimiento', params.tipoMovimiento);
    
    const queryString = queryParams.toString();
    return apiService.get(`/movements${queryString ? `?${queryString}` : ''}`);
  },
  create: (data: any) => apiService.post('/movements', data),
  getByItem: (itemId: number) => apiService.get(`/movements/item/${itemId}`),
  getByDateRange: (startDate: string, endDate: string) => 
    apiService.get(`/movements/date-range?start=${startDate}&end=${endDate}`),
};

// Reports API
export const reportsAPI = {
  getInventoryReport: () => apiService.get('/inventory/report'),
  getMovementsReport: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return apiService.get(`/movements/report?${params.toString()}`);
  },
  getLowStockReport: () => apiService.get('/inventory/low-stock'),
  getCategoriesReport: () => apiService.get('/categories'),
  getWarehousesReport: () => apiService.get('/warehouses')
};