import { useState, useEffect, useCallback } from 'react';
import BookService from '../services/BookService';

export function useBooks() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchBooks = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await BookService.getAllBooks();
            setBooks(data);
        } catch (err) {
            setError(err.message || 'Failed to fetch books');
        } finally {
            setLoading(false);
        }
    }, []);

    const borrowBook = async (bookId) => {
        try {
            const result = await BookService.borrowBook(bookId);
            console.log('useBooks borrowBook result:', result);
            if (result.success) {
                // Optimistically update or re-fetch
                await fetchBooks();
                return { success: true, message: result.message };
            }
            return { success: false, error: result.error };
        } catch (err) {
            console.error("borrowBook error:", err);
            if (err.response) {
                console.error("borrowBook error response:", err.response);
            }
            return { success: false, error: err.response?.data?.error || 'Failed to borrow book' };
        }
    };

    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);

    return { books, loading, error, fetchBooks, borrowBook };
}
