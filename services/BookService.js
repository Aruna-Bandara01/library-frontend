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
                // The backend returns { success: true, books: [...] } structure for my-books
                // Note: The serializer for my-books returns BookBorrow objects which have a nested 'book' or flattened structure.
                // Let's check the BookBorrowSerializer: It returns id, book, book_title, book_author, borrowed_date, returned.
                // We might need to map this carefully or adjust the Book model to handle BookBorrow data.
                // The current Book model has logic for `borrowed_date` so it should handle it if passed correctly.

                // However, BookBorrowSerializer returns `book` as an ID and `book_title` separately.
                // To make it compatible with Book model which expects `title`, we might need to map it.
                return response.data.books.map(item => new Book({
                    id: item.book, // The book ID
                    title: item.book_title,
                    author: item.book_author,
                    borrowed_date: item.borrowed_date,
                    returned: item.returned,
                    // Price and description might be missing in this view, but that's okay for the list.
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
