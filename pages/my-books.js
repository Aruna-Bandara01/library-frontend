import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/auth';

export default function MyBooksPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    fetchMyBooks();
  }, [isAuthenticated, router]);

  const fetchMyBooks = async () => {
    setLoading(true);
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMessage('You are not authenticated. Please log in.');
        router.push('/login');
        return;
      }

      const response = await fetch('http://127.0.0.1:8000/api/cbv/my-books/', {
        headers: {
          'Authorization': `Token ${token}`
        }
      });

      if (!response.ok) {
        const text = await response.text(); 
        throw new Error(`HTTP ${response.status}: ${text}`);
      }

      const data = await response.json();
      setMyBooks(data.books || []);
    } catch (error) {
      console.error('Error fetching my books:', error);
      setMessage('Failed to fetch your books. Please try again.');
      setMyBooks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (bookId) => {
    if (!confirm('Are you sure you want to return this book?')) return;

    setMessage('');
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMessage('You are not authenticated. Please log in.');
        router.push('/login');
        return;
      }

      const response = await fetch('http://127.0.0.1:8000/api/cbv/return/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`
        },
        body: JSON.stringify({ book_id: bookId })
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`HTTP ${response.status}: ${text}`);
      }

      const data = await response.json();
      if (data.success) {
        setMessage('Book returned successfully!');
        fetchMyBooks(); // refresh list
      } else {
        setMessage(`Error: ${data.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error returning book:', error);
      setMessage('Failed to return book. Please try again.');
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
                <div key={book.borrow_id} className="book-item">
                  <h3>ID:{book.id}</h3>
                  <h3>{book.book_title}</h3>
                  <div className="book-meta">
                    <div><strong>Author:</strong> {book.book_author}</div>
                    <div>
                      <strong>Borrowed on:</strong>{' '}
                      {new Date(book.borrowed_date).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="book-actions">
                    <button
                      onClick={() => handleReturn(book.book)}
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
