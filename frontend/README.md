# Campus desk

React forms for the existing Express/MongoDB student-management API.

## Run locally

1. Configure `server/.env` with a valid `MONGODB_URL`.
2. Start the backend from the `server` directory:

   ```sh
   npm install
   npm run dev
   ```

   The API listens on `http://localhost:3000`.
3. Start the frontend from the `frontend` directory:

   ```sh
   npm install
   npm run dev
   ```

   Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

The backend exposes `/api/forms/schema`, which is generated from the current
Mongoose models. The frontend uses that metadata to render the exact model
fields and sends JSON to the existing POST routes:

- `/api/students`
- `/api/staff`
- `/api/parents`
- `/api/department`

Local browser origins on `localhost` and `127.0.0.1` are allowed by the backend
CORS middleware. To point the frontend to another API base URL, set
`VITE_API_BASE_URL` (for example, `http://localhost:3000/api`).
