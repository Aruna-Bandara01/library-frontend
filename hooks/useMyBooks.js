import { useState, useEffect, useCallback } from 'react';
import BookService from '../services/BookService';

export function useMyBooks() {
    const [myBooks, setMyBooks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchMyBooks = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const books = await BookService.getMyBooks();
            setMyBooks(books);
        } catch (err) {
            setError(err.message || 'Failed to fetch your books');
        } finally {
            setLoading(false);
        }
    }, []);

    const returnBook = async (bookId) => {
        try {
            const result = await BookService.returnBook(bookId);
            if (result.success) {
                await fetchMyBooks();
                return { success: true, message: result.message };
            }
            return { success: false, error: result.error };
        } catch (err) {
            return { success: false, error: err.response?.data?.error || 'Failed to return book' };
        }
    };

    useEffect(() => {
        fetchMyBooks();
    }, [fetchMyBooks]);

    return { myBooks, loading, error, fetchMyBooks, returnBook };
}
