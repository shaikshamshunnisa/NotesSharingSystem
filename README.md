# Notes Sharing System

A student-focused web application for uploading, searching, viewing and downloading study notes.

## Features
- Upload study notes with title, subject, category, description and contributor name
- Browse all uploaded notes
- Search notes by title, subject, description or contributor
- Filter notes by category
- Download uploaded files
- Store note details in MySQL and uploaded files in the local `uploads` folder
- File type allowlist and 10 MB upload limit

## Technologies
- HTML, CSS and JavaScript (frontend)
- Node.js and Express (backend)
- MySQL (database)
- Multer (file uploads)

> A browser cannot connect directly to MySQL. The Node.js/Express backend securely handles database operations for the HTML/CSS/JavaScript frontend.

## Requirements
Install:
- Node.js 18 or newer
- MySQL Server and MySQL Workbench
- Git (for GitHub upload)

## 1. Set up the database
1. Start MySQL Server.
2. Open MySQL Workbench and connect to your local server.
3. Open `database/notes_sharing.sql`.
4. Execute the complete SQL script. It creates the `notes_sharing_db` database and `notes` table.

## 2. Configure the project
1. Open this project folder in VS Code.
2. In the project root, copy `.env.example` and name the copy `.env`.
3. Open `.env` and enter your own MySQL password after `DB_PASSWORD=`.
4. Keep `.env` private. It is ignored by Git.

Example:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=notes_sharing_db
```

## 3. Install dependencies
Open a terminal in the project folder and run:

```bash
npm install
```

## 4. Start the application
Run:

```bash
npm start
```

You should see:
```text
Notes Sharing System is running at http://localhost:3000
```

Open this address in your browser:
`http://localhost:3000`

Do not open `public/index.html` directly. Open the localhost address so the frontend can use the backend API.

## 5. Test the application
1. Open `http://localhost:3000`.
2. Fill in the upload form with a note title, subject, category and your name.
3. Choose a PDF, DOC, DOCX, PPT, PPTX or TXT file (maximum 10 MB).
4. Click **Upload note**.
5. Confirm that the note appears in the Browse Notes section.
6. Search by its title or subject and try the category filter.
7. Click Download and confirm that the original file downloads.

Uploaded files are stored in `uploads/`; note details are stored in MySQL.

## Troubleshooting
- **Database connection error:** Check that MySQL Server is running and `.env` has the correct host, username, password and database name.
- **Cannot connect to localhost:** Make sure `npm start` is running and visit `http://localhost:3000`.
- **Upload rejected:** Use one of the allowed file types and keep the file at or below 10 MB.
- **Port already in use:** Change `PORT=3000` in `.env` to another available port, such as `3001`, then restart the server.

## GitHub upload
Create a new empty GitHub repository named `Notes-Sharing-System`. Do not add a README on GitHub because this project already contains one.

Then run these commands in the project folder:

```bash
git init
git add .
git commit -m "Initial commit - Notes Sharing System"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/Notes-Sharing-System.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

Before pushing, confirm that `.env` is not staged or committed. Never upload database passwords or private student documents.
