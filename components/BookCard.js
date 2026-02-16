import { useState } from 'react';
import { useAuth } from '../context/auth';

const BookCard = ({ book, onBorrow, onReturn, userBooks }) => {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);

  const hasBook = userBooks?.some(b => b.book_id === book.id);

  const handleBorrow = async () => {
    if (!isAuthenticated) {
      alert('Please login to borrow books');
      return;
    }
    
    if (confirm(`Borrow "${book.title}"?`)) {
      setLoading(true);
      await onBorrow(book.id);
      setLoading(false);
    }
  };

  const handleReturn = async () => {
    if (confirm(`Return "${book.title}"?`)) {
      setLoading(true);
      await onReturn(book.id);
      setLoading(false);
    }
  };

  return (
    <div className="book-item">
      <h3>{book.title}</h3>
      <div className="book-meta">
        <div><strong>Author:</strong> {book.author}</div>
        {book.published_year && <div><strong>Year:</strong> {book.published_year}</div>}
        {book.price && <div><strong>Price:</strong> ${book.price}</div>}
        <div>
          <strong>Status:</strong>{' '}
          <span className={`status ${book.in_stock ? 'status-available' : 'status-unavailable'}`}>
            {book.in_stock ? 'Available' : 'Not Available'}
          </span>
        </div>
      </div>
      
      {book.description && (
        <p style={{ margin: '10px 0', fontSize: '14px', color: '#666' }}>
          {book.description}
        </p>
      )}
      
      <div className="book-actions">
        {isAuthenticated ? (
          <>
            {book.in_stock && !hasBook ? (
              <button 
                onClick={handleBorrow} 
                disabled={loading}
                className="btn btn-success"
              >
                {loading ? 'Processing...' : 'Borrow Book'}
              </button>
            ) : hasBook ? (
              <button 
                onClick={handleReturn} 
                disabled={loading}
                className="btn"
              >
                {loading ? 'Processing...' : 'Return Book'}
              </button>
            ) : (
              <button disabled className="btn" style={{ background: '#ccc' }}>
                Not Available
              </button>
            )}
          </>
        ) : (
          <div style={{ color: '#666', fontSize: '14px' }}>
            Login to borrow this book
          </div>
        )}
      </div>
    </div>
  );
};

export default BookCard;