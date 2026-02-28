# meal-prep
# CalmPrep

CalmPrep is a simple meal planning web application that helps busy users find recipes, plan weekly meals, maintain a grocery list and a wellness checklist. The frontend is a single-page app (vanilla JS/HTML/CSS) served by an Express backend with a lightweight SQLite database.

## Features

- Meal finder: search recipes by ingredients
- Weekly planner with drag-in meals
- Grocery list with categories and progress
- Wellness corner: quotes, checklist, breathing, timer
- Users can add their own recipes via a form
- Data persists on server (SQLite) and synchronizes with localStorage as a fallback

## Project Structure

```
project/
├── calmprep.html       # main frontend
├── CalmPrep.jsx        # original React component (unused now)
├── package.json        # npm metadata
├── seed_meals.json     # initial recipe data
├── server.js           # Express server and API
├── calmprep.db         # SQLite database (generated)
└── README.md           # this file
```

## Setup & Installation

1. Install dependencies:
   ```powershell
   cd "c:\Users\CC4\Desktop\project"
   npm install
   ```
2. Start the server:
   ```powershell
   npm start
   ```
   The server listens on `http://localhost:3000` by default.
3. Open your browser and navigate to [http://localhost:3000](http://localhost:3000).

> **Note:** Do *not* open the file via a static server (e.g. Live Server port 5500). Use the Node backend URL; otherwise the API endpoints will return 405.

## API Endpoints

All endpoints are prefixed with `/api`.

- `GET /api/meals` — list all recipes
- `POST /api/meals` — create a new recipe (JSON body: `{ name, emoji, time, calories, tags, ingredients, instructions }`)
- `POST /api/suggest` — body `{ ingredients: [] }` returns top 4 matching meals
- Grocery endpoints:
  - `GET /api/grocery` — fetch items
  - `POST /api/grocery` — add item (`{name,quantity,category}`)
  - `PATCH /api/grocery/:id/toggle` — toggle completed
  - `DELETE /api/grocery/:id` — delete item
- KV store endpoints for planner & wellness state:
  - `GET /api/kv/:key`
  - `POST /api/kv/:key` (body is JSON state object)

## Adding Recipes

To add a user recipe:

1. Click the **Add Recipe** tab in the navigation.
2. Fill out the form fields.
3. Click **Save Recipe**. The recipe is stored in the SQLite database and appears in the recipe library.

## Data Persistence

The app keeps user state (planner, grocery, wellness) in a simple key-value table (`kv_store`) and also mirrors changes to `localStorage` for offline support.

## Development Notes

- `server.js` initializes the database and seeds it from `seed_meals.json` on first run.
- To reset data, delete `calmprep.db` and restart.
- You can access and modify recipes directly via the `/api/meals` endpoint.

## Troubleshooting

- **Port in use:** Kill any existing Node process or change `PORT` environment variable before starting.
- **405 errors:** Ensure you're using `http://localhost:3000` and not a static file server URL.

## Future Enhancements

- Add image uploads for recipes
- Enable editing/deleting of user recipes
- Migrate frontend to React and use API for dynamic data

Enjoy building and customizing your CalmPrep experience!
