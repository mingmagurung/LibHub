# 📚 Library Management System

A full-stack Library Management System built with Django REST Framework and React.

## Features

- Librarian login authentication
- Dashboard with analytics
- Category management
- Book management
- Member management
- Issue books
- Return books
- Automatic fine calculation
- Search & filtering
- Responsive interface

---

## Tech Stack

### Backend
- Django 6
- Django REST Framework
- SQLite

### Frontend
- React
- Vite
- Tailwind CSS
- Axios

---

## Project Structure

```
library-management-system/
│
├── backend/
├── books/
├── members/
├── transactions/
├── frontend/
├── manage.py
├── requirements.txt
└── README.md
```

---

## Backend Setup

```bash
git clone https://github.com/ManishPuri008/library-management-system.git

cd library-management-system

python3 -m venv venv

source venv/bin/activate

pip install -r requirements.txt

python manage.py migrate

python manage.py runserver
```

Backend runs at:

```
http://127.0.0.1:8000
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

## Default Login

Username:

```
admin
```

Password:

```
admin123
```

---

## Current Modules

- Authentication
- Dashboard
- Categories
- Books
- Members
- Book Issue
- Book Return
- Fine Calculation
- Reports

---

## License

This project was developed as a Final Year Project for educational purposes.