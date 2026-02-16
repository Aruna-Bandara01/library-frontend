import { useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/auth';
import BookCard from '../components/BookCard';
import { useBooks } from '../hooks/useBooks';
import { useMyBooks } from '../hooks/useMyBooks';

export default function BooksPage() {
  const { isAuthenticated } = useAuth();
  const { books: bookList, loading: booksLoading, fetchBooks, borrowBook } = useBooks();
  const { myBooks, loading: myBooksLoading, fetchMyBooks, returnBook } = useMyBooks();

  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  const handleBorrow = async (bookId) => {
    if (!isAuthenticated) {
      setMessage('Please log in to borrow books.');
      return;
    }
    const result = await borrowBook(bookId);
    if (result.success) {
      setMessage('Book borrowed successfully!');
      fetchMyBooks(); // Update my books list
    } else {
      setMessage(`Error: ${result.error}`);
    }
  };

  const handleReturn = async (bookId) => {
    const result = await returnBook(bookId);
    if (result.success) {
      setMessage('Book returned successfully!');
      fetchBooks(); // Update availability
    } else {
      setMessage(`Error: ${result.error}`);
    }
  };

  const filteredBooks = bookList.filter(book =>
    book.title?.toLowerCase().includes(search.toLowerCase()) ||
    book.author?.toLowerCase().includes(search.toLowerCase())
  );

  if (booksLoading) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <div className="loading">Loading books...</div>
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

        <h1 style={{ marginBottom: '20px' }}>All Books</h1>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search books by title or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isAuthenticated && (
          <div style={{ marginBottom: '20px' }}>
            <a href="/my-books" className="btn">View My Borrowed Books ({myBooks.length})</a>
          </div>
        )}

        {filteredBooks.length === 0 ? (
          <div className="card">
            {search ? 'No books found for your search' : 'No books available'}
          </div>
        ) : (
          <div className="books-grid">
            {filteredBooks.map(book => (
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