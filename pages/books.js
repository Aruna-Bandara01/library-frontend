import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/auth';
import BookCard from '../components/BookCard';

export default function BooksPage() {
  const { isAuthenticated } = useAuth();
  const [bookList, setBookList] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchBooks();
    if (isAuthenticated) {
      fetchMyBooks();
    }
  }, [isAuthenticated]);

  const fetchBooks = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/cbv/books/');
      const data = await response.json();
      setBookList(Array.isArray(data) ? data : data.books || []);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBooks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8000/api/cbv/my-books/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setMyBooks(data.books || []);
    } catch (error) {
      console.error('Error fetching my books:', error);
    }
  };

  const handleBorrow = async (bookId) => {
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        setMessage('Token not found. Please login again.');
        return;
      }

      const response = await fetch('http://127.0.0.1:8000/api/cbv/borrow/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ book_id: bookId })
      });

      console.log("STATUS:", response.status);

      const text = await response.text();
      console.log("RAW RESPONSE:", text);

      if (!response.ok) {
        setMessage(`Error ${response.status}`);
        return;
      }

      const data = JSON.parse(text);

      if (data.success) {
        setMessage('Book borrowed successfully!');
        fetchBooks();
        fetchMyBooks();
      } else {
        setMessage(`Error: ${data.error}`);
      }

    } catch (error) {
      console.error("BORROW ERROR:", error);
      setMessage('Failed to borrow book');
    }
  };


  const handleReturn = async (bookId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8000/api/cbv/return/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ book_id: bookId })
      });

      const data = await response.json();

      if (data.success) {
        setMessage('Book returned successfully!');
        fetchBooks();
        fetchMyBooks();
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage('Failed to return book');
    }
  };

  const filteredBooks = bookList.filter(book =>
    book.title?.toLowerCase().includes(search.toLowerCase()) ||
    book.author?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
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
            <a href="/my-books" className="btn">View My Borrowed Books</a>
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