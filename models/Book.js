export class Book {
    constructor(data) {
        this.id = data.id;
        this.title = data.title;
        this.author = data.author;
        this.description = data.description;
        this.price = Number(data.price);
        this.inStock = data.in_stock;
        this.publishedYear = data.published_year;

        // Check if it's a borrowed book record
        if (data.borrowed_date) {
            this.borrowedDate = new Date(data.borrowed_date);
            this.returned = data.returned;
        }
    }

    get formattedPrice() {
        return `$${this.price.toFixed(2)}`;
    }

    get status() {
        return this.inStock ? 'Available' : 'Out of Stock';
    }
}
