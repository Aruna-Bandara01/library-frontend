import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/auth';
import { useMyBooks } from '../hooks/useMyBooks';

export default function MyBooksPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { myBooks, loading, error, returnBook, fetchMyBooks } = useMyBooks();
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (error) {
      setMessage(`Error: ${error}`);
    }
  }, [error]);


  const handleReturn = async (bookId) => {
    if (!confirm('Are you sure you want to return this book?')) return;

    const result = await returnBook(bookId);
    if (result.success) {
      setMessage('Book returned successfully!');
    } else {
      setMessage(`Error: ${result.error}`);
    }
  };

  if (!isAuthenticated || loading) {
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

        <h1 style={{ marginBottom: '20px' }}>My Borrowed Books</h1>

        {myBooks.length === 0 ? (
          <div className="card">
            <h3>No books borrowed</h3>
            <p>You haven't borrowed any books yet.</p>
            <a href="/books" className="btn mt-20">Browse Books</a>
          </div>
        ) : (
          <div>
            <div className="card mb-20">
              <p>You have borrowed {myBooks.length} book(s).</p>
            </div>

            <div className="books-grid">
              {myBooks.map(book => (
                <div key={book.id} className="book-item">
                  <h3>{book.title}</h3>
                  <div className="book-meta">
                    <div><strong>Author:</strong> {book.author}</div>
                    {book.borrowed_date && (
                      <div>
                        <strong>Borrowed on:</strong>{' '}
                        {new Date(book.borrowed_date).toLocaleDateString()}
                      </div>
                    )}
                  </div>

                  <div className="book-actions">
                    <button
                      onClick={() => handleReturn(book.id)}
                      className="btn"
                    >
                      Return Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
