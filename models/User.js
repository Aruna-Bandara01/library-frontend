export class User {
    constructor(data) {
        this.id = data.id;
        this.nic = data.nic || data.username; // Handle dynamic binding if needed
        this.username = data.username;
        this.email = data.email;
        this.firstName = data.first_name;
        this.lastName = data.last_name;
    }

    get fullName() {
        if (this.firstName && this.lastName) {
            return `${this.firstName} ${this.lastName}`;
        }
        return this.nic || this.username;
    }
}
