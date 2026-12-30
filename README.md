# Job Portal

The Next.js app and Express API now live in this project. The Next.js app serves
the UI on port 3000, while the existing API serves `/api/*` on port 5001.

## Run locally

1. Install dependencies with `npm install`.
2. Create a `.env` file in this project root with the backend values:

   ```env
   MONGO_URI=your-mongodb-connection-string
   JWT_SECRET=your-jwt-secret
   ```

3. Start both applications with `npm run dev`.

The browser uses `http://localhost:5001` for API calls by default. Set
`NEXT_PUBLIC_API_BASE_URL` in the same `.env` file to use a different API URL.
The API can also be started independently with `npm run dev:api`.
