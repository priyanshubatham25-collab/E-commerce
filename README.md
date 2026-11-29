# 🛒 Full Stack E-Commerce Website

A modern, responsive, and feature-rich **Full Stack E-Commerce Web Application** built using **React.js, Tailwind CSS, Django, and Python**.

This project provides a complete online shopping experience with secure user authentication, product browsing, shopping cart management, order processing, and multiple payment options.

Visitors can browse products without logging in. However, users must register and log in to access shopping cart, checkout, and order placement features.

---

## 🚀 Technologies Used

### 🎨 Frontend Technologies
- **React.js** – Building dynamic and interactive user interfaces.
- **Tailwind CSS** – Creating modern and responsive designs.
- **JavaScript** – Handling frontend functionality and interactions.
- **HTML5** – Structuring web pages.

### ⚙️ Backend Technologies
- **Python** – Backend programming language.
- **Django** – Backend web framework.
- **Django REST Framework** – Developing RESTful APIs.
- **JWT (JSON Web Token)** – Secure user authentication.
- **Database** – Managing users, products, cart items, and orders.

---

## ✨ Key Features

### 🔐 Authentication & Authorization
- User Registration and Login.
- Secure JWT-based authentication.
- Token-based authentication management.
- Protected frontend routes.
- Protected backend API endpoints.
- Authorization for restricted resources.
- Only authenticated users can access shopping and ordering functionality.

### 🛍️ Product Management
- Browse available products without logging in.
- View product details.
- Dynamic product listing.
- Product information management through the backend.

### 🛒 Shopping Cart
- Add products to the shopping cart.
- Remove products from the cart.
- Manage cart items.
- View cart details and product prices.
- Cart functionality available only to logged-in users.

### 📦 Order Management
- Place product orders.
- Dedicated Orders Page.
- View order details.
- Secure order placement.
- Only authenticated users can place orders.

### 💳 Payment Methods
- Cash on Delivery (COD).
- Online Card Payment.
- Multiple payment options during checkout.

---

## 🏗️ Project Architecture

The application is divided into two main parts: **Frontend** and **Backend**, which communicate through REST APIs.

### 🎨 Frontend – React.js + Tailwind CSS

The frontend handles the user interface and client-side interactions.

- Responsive and interactive user interface.
- Product listing and product details.
- User registration and login pages.
- Shopping cart management.
- Checkout and payment selection.
- Order management interface.
- API integration with the Django backend.

### ⚙️ Backend – Django + Python

The backend manages application logic, authentication, APIs, and database operations.

- REST API development using Django REST Framework.
- User registration and login.
- JWT-based authentication.
- Authorization and protected endpoints.
- Product and category management.
- Shopping cart operations.
- Order creation and management.
- Payment-related backend functionality.
- Database management and validation.

---

## 🔄 How It Works

The application follows a secure and user-friendly shopping workflow.

```text
             Visit Website
                   |
                   v
            Browse Products
                   |
                   v
            Select Product
                   |
                   v
           Is User Logged In?
              /       \\
            No         Yes
            |           |
            v           v
          Sign Up    Add to Cart
            |           |
            v           |
           Login        |
            |           |
            v           |
        Add to Cart <---+
            |
            v
          Checkout
            |
            v
      Select Payment Method
          /       \\
        COD       Card
          \\       /
            v
        Place Order
            |
            v
        Orders Page
```

**Important:** Visitors can view products without authentication, but registration and login are required before adding products to the cart or placing an order.

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd YOUR_PROJECT_FOLDER
```

### 2. Backend Setup (Django)

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment:

**Windows:**

```bash
venv\\Scripts\\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Apply database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend URL:

```text
http://127.0.0.1:8000/
```

### 3. Frontend Setup (React.js)

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173/
```

---

## 📁 Project Structure

```text
E-Commerce/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── manage.py
│   ├── ...
│   └── requirements.txt
│
└── README.md
```

*Note: Update the folder structure according to your actual project directories.*

---

## 🔒 Security

- JWT-based user authentication.
- Protected backend API endpoints.
- Authorization for restricted operations.
- Authenticated access to cart and order functionality.
- Backend-side validation of protected operations.

---

## 🎯 Project Objectives & Learning Outcomes

- Build a complete Full Stack E-Commerce application.
- Develop responsive interfaces using React.js and Tailwind CSS.
- Create REST APIs using Django REST Framework.
- Implement authentication and authorization using JWT.
- Integrate frontend and backend applications.
- Manage products, shopping carts, and orders.
- Implement checkout and multiple payment options.
- Gain practical experience in full-stack web development.

---

## 👨‍💻 Developer

**Priyanshu Batham**

Aspiring Full Stack Developer

Passionate about building modern, responsive, and user-friendly web applications using Python, Django, React.js, and modern frontend technologies.

---


