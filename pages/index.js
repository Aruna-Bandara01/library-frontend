import { useState } from 'react';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import { useAuth } from '../context/auth';
import { useBooks } from '../hooks/useBooks';
import { useMyBooks } from '../hooks/useMyBooks';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { books: bookList, loading: booksLoading, fetchBooks, borrowBook } = useBooks();
  const { myBooks, fetchMyBooks, returnBook } = useMyBooks();
  const [message, setMessage] = useState('');

  const handleBorrow = async (bookId) => {
    if (!isAuthenticated) {
      setMessage('Please log in to borrow books.');
      return;
    }
    const result = await borrowBook(bookId);
    if (result.success) {
      setMessage('Book borrowed successfully!');
      fetchMyBooks();
    } else {
      setMessage(`Error: ${result.error}`);
    }
  };

  const handleReturn = async (bookId) => {
    const result = await returnBook(bookId);
    if (result.success) {
      setMessage('Book returned successfully!');
      fetchBooks();
    } else {
      setMessage(`Error: ${result.error}`);
    }
  };

  if (booksLoading) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        {message && (
          <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>
            {message}
            <button
              onClick={() => setMessage('')}
              style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              ×
            </button>
          </div>
        )}

        <h1 style={{ marginBottom: '20px' }}>Welcome to Library System</h1>

        {isAuthenticated ? (
          <div className="card mb-20">
            <h3>Welcome back, {user?.fullName}!</h3>
            <p>You have {myBooks.length} book(s) borrowed.</p>
          </div>
        ) : (
          <div className="card mb-20">
            <h3>Please login to borrow books</h3>
            <p>Register if you don't have an account yet.</p>
          </div>
        )}

        <h2 style={{ marginBottom: '15px' }}>Available Books</h2>

        {bookList.length === 0 ? (
          <div className="card">No books available</div>
        ) : (
          <div className="books-grid">
            {bookList.map(book => (
              <BookCard
                key={book.id}
                book={book}
                onBorrow={handleBorrow}
                onReturn={handleReturn}
                userBooks={myBooks}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}