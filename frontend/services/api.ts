// API Configuration and Helper Functions
const API_BASE_URL = "/api";

interface ApiOptions extends RequestInit {
  params?: Record<string, string>;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: ApiOptions = {}
  ): Promise<T> {
    const { params, ...fetchOptions } = options;

    let url = `${this.baseURL}${endpoint}`;

    // Add query parameters if provided
    if (params) {
      const queryString = new URLSearchParams(params).toString();
      url += `?${queryString}`;
    }

    const config: RequestInit = {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        ...fetchOptions.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("API Request Failed:", error);
      throw error;
    }
  }

  async get<T>(endpoint: string, options?: ApiOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  async post<T>(
    endpoint: string,
    data?: any,
    options?: ApiOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data?: any, options?: ApiOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string, options?: ApiOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }

  async patch<T>(
    endpoint: string,
    data?: any,
    options?: ApiOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }
}

// Create and export the API client instance
export const api = new ApiClient(API_BASE_URL);

// Export API endpoints for easy reference
export const endpoints = {
  // Security
  security: {
    events: "/security/events",
    event: (id: string) => `/security/events/${id}`,
    acknowledge: (id: string) => `/security/events/${id}/acknowledge`,
    dismiss: (id: string) => `/security/events/${id}/dismiss`,
    disableTag: (parcelId: string) =>
      `/security/parcels/${parcelId}/disable-tag`,
  },

  // Parcels
  parcels: {
    list: "/parcels",
    get: (id: string) => `/parcels/${id}`,
    create: "/parcels",
    update: (id: string) => `/parcels/${id}`,
    delete: (id: string) => `/parcels/${id}`,
    recent: "/parcels/recent",
  },

  // Couriers
  couriers: {
    list: "/couriers",
    get: (id: string) => `/couriers/${id}`,
    active: "/couriers/active",
  },

  // Tracking
  tracking: {
    live: "/tracking/live",
    courier: (id: string) => `/tracking/courier/${id}`,
    parcel: (id: string) => `/tracking/parcel/${id}`,
  },

  // Manifests
  manifests: {
    list: "/manifests",
    get: (id: string) => `/manifests/${id}`,
    create: "/manifests",
    assign: (id: string) => `/manifests/${id}/assign`,
  },
};
