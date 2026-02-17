import apiClient from './api.client';
import { Book } from '../models/Book';

class BookService {
    async getAllBooks() {
        try {
            const response = await apiClient.get('/cbv/books/');
            return response.data.map(bookData => new Book(bookData));
        } catch (error) {
            throw error;
        }
    }

    async getMyBooks() {
        try {
            const response = await apiClient.get('/cbv/my-books/');
            if (response.data.success) {

                return response.data.books.map(item => new Book({
                    id: item.book, // The book ID
                    title: item.book_title,
                    author: item.book_author,
                    borrowed_date: item.borrowed_date,
                    returned: item.returned,

                    price: 0,
                    in_stock: false
                }));
            }
            return [];
        } catch (error) {
            throw error;
        }
    }

    async borrowBook(bookId) {
        try {
            const response = await apiClient.post('/cbv/borrow/', { book_id: bookId });
            console.log('BookService borrowBook response:', response);
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    async returnBook(bookId) {
        try {
            const response = await apiClient.post('/cbv/return/', { book_id: bookId });
            return response.data;
        } catch (error) {
            throw error;
        }
    }
}

export default new BookService();
