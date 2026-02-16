import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

if (typeof window !== 'undefined') {
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
}

export const auth = {
  register: (data) => api.post('cbv/register/', data), // ✅ fixed
  login: (data) => api.post('cbv/login/', data),
  logout: () => api.post('cbv/logout/'),
};

export const books = {
  getAll: () => api.get('cbv/books/'),
  getOne: (id) => api.get(`cbv/books/${id}/`),
  create: (data) => api.post('cbv/books/', data),
  update: (id, data) => api.put(`cbv/books/${id}/`, data),
  delete: (id) => api.delete(`cbv/books/${id}/`),
};

export const borrow = {
  borrowBook: (bookId) => api.post('cbv/borrow/', { book_id: bookId }),
  returnBook: (bookId) => api.post('cbv/return/', { book_id: bookId }),
  getMyBooks: () => api.get('cbv/my-books/'),
};
