# Frontend Technical Assessment

A Next.js admin dashboard using Material-UI, Zustand, and NextAuth. Data comes from the DummyJSON API.

---

## Setup Instructions

1. Extract the project folder and open it in your terminal

2. Install dependencies
```bash
npm install
```

3. Create a `.env.local` file in the root folder and add this:
```
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=development-secret-key
```

4. Run the development server
```bash
npm run dev
```

5. Open your browser and go to `http://localhost:3000`

6. Login with these credentials:
```
Username: emilys
Password: emilyspass
```
If that doesn't work try `michaelw` / `michaelwpass`

---

## Installation and Run Commands

```bash
npm install       # install packages
npm run dev       # start dev server
npm run build     # build for production
npm start         # run production build
```

---

## Environment Variables

Create a file called `.env.local` in the root of the project with these two variables:

```
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=development-secret-key
```

**NEXTAUTH_URL** - this should be the URL your app is running on. For local development just leave it as localhost:3000.

**NEXTAUTH_SECRET** - this is used by NextAuth to encrypt the JWT token that gets stored after login. For local development the value above is fine. For production you should replace it with a random string, you can generate one by running:

```bash
openssl rand -base64 32
```

When the user logs in, NextAuth calls the DummyJSON login API, gets back a token, encrypts it using NEXTAUTH_SECRET, and stores it in a cookie. The Zustand auth store also saves the user info to localStorage so the login state persists on page refresh.

---

## Why Zustand was chosen

I used Zustand for state management instead of Redux because it has much less boilerplate. With Redux you need to set up reducers, action creators, a store, and middleware just to make a simple API call. With Zustand you just write a function inside the store and call it from your component.

It also has a very small bundle size (around 1KB) which is good for performance. For an app this size Redux would be overkill. Zustand also handles async actions out of the box without needing extra libraries like redux-thunk.

---

## Why caching is useful

Without caching, every time you navigate to a page it makes a new API call even if you were just on that page. So if you go to the users list, click on a user, then click back, it fetches the whole users list again from the server. This makes the app feel slow and wastes unnecessary network requests.

With caching the data is stored in memory after the first fetch. The next time you visit the same page it just reads from memory instead of calling the API again, so the page loads instantly.

## What caching strategy I implemented

I used a simple in-memory cache inside the Zustand store with a 5 minute TTL (time to live). Each API request generates a cache key based on the parameters (page number, search query, category filter etc). Before making any API call the code checks if there is already a cached result for that key and if it was stored less than 5 minutes ago. If yes it uses the cached data. If no it calls the API and stores the result with the current timestamp.

```
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

const cacheKey = `${limit}-${skip}-${search}`

if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
  // use cached data, skip API call
  return
}

// otherwise fetch and store in cache
```

There are two cache layers - one for list results (users list, products list) and one for individual items (single user, single product). This way clicking into a product detail page and then going back to the list is instant for both.
