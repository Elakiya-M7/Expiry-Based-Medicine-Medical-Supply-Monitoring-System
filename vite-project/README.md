# ExpiryMed

ExpiryMed is a simple medicine stock and expiry tracking project. The frontend is in `vite-project`; the API is in the sibling `Backend` folder.

## Run the backend

1. Make sure MongoDB is running, or set `MONGODB_URI` to your MongoDB connection string.
2. In PowerShell, from the project root:

   ```powershell
   Copy-Item Backend\.env.example Backend\.env
   ```

3. Edit `Backend\.env`. Set a private `JWT_SECRET` and your `MONGODB_URI`.
4. Start the API:

   ```powershell
   Set-Location Backend
   npm run dev
   ```

The API listens on `http://localhost:5000`.

## Run the frontend

In another terminal:

```powershell
Set-Location vite-project
npm run dev
```

Open the Vite URL shown in the terminal. Signup stores a hashed password in MongoDB; login returns a JWT and opens the protected dashboard at `/dashboard`.

## Current progress

- Signup and login with Zod validation and React Hook Form
- MongoDB user storage, password hashing and JWT login
- Protected dashboard with live medicine, expiry, and low-stock summary counts
- Medicine registration with database-backed create, list, search, edit and delete
- Dashboard menu linking to Medicine Registration, Stock Movement and Reports
- Logout

Stock Movement and Reports are placeholder pages; their features will be added next.
