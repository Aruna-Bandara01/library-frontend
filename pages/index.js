import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';

import { useAuth } from '../context/auth';
import { books, borrow } from '../lib/api';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [bookList, setBookList] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchBooks();
    if (isAuthenticated) {
      fetchMyBooks();
    }
  }, [isAuthenticated]);

  const fetchBooks = async () => {
    try {
      const response = await books.getAll();
      setBookList(response.data);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBooks = async () => {
    try {
      const response = await borrow.getMyBooks();
      setMyBooks(response.data.books || []);
    } catch (error) {
      console.error('Error fetching my books:', error);
    }
  };

  const handleBorrow = async (bookId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://127.0.0.1:8000/api/cbv/borrow/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`
        },
        body: JSON.stringify({ book_id: bookId })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setMessage('Book borrowed successfully!');
        fetchBooks();
        fetchMyBooks();
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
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
          'Authorization': `Token ${token}`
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

  if (loading) {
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
            <h3>Welcome back, {user?.username}!</h3>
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