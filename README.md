# Roveniq

Roveniq is an accommodation booking platform built for the Holidaze brief in Noroff's Front-end Development Project Exam 2. Guests can search for places to stay, check availability and book a stay. Venue managers can manage their listings and see upcoming reservations.

- **Live site:** [roveniq.netlify.app](https://roveniq.netlify.app/)
- **Repository:** [github.com/Liz-nor/roveniq](https://github.com/Liz-nor/roveniq)

## Screenshots

### Home page

![roveniq home page with search bar](./src/docs/screenshots/home.png)

### Venues

![roveniq venues](./src/docs/screenshots/venues.png)

### Login

![roveniq login](./src/docs/screenshots/login.png)

## Features

| Role          | What you can do                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| Visitor       | Browse and search venues, view venue details and photos, and check availability.                                   |
| Customer      | Create bookings, view upcoming stays, save favorite venues and update your profile information.                    |
| Venue manager | Create, edit and delete your venues, view upcoming bookings for your listings and update your profile information. |

Registration uses a `@stud.noroff.no` email address. Users can register as a customer or venue manager.

## Tech stack

| Tool                         | Used for                                                |
| ---------------------------- | ------------------------------------------------------- |
| React and TypeScript         | UI components, application logic and types for API data |
| Vite                         | Local development and production builds                 |
| Tailwind CSS                 | Styling and responsive layouts                          |
| TanStack Router              | Navigation and URL-based search filters and pagination  |
| Zustand                      | Authentication and favorites state                      |
| Zod                          | Form and input validation                               |
| React DayPicker and date-fns | Date range selection and date formatting                |
| Lucide React and React Icons | Interface icons                                         |
| Sonner                       | Toast notifications                                     |
| Noroff Holidaze API          | Venue, profile and booking data                         |
| Netlify                      | Hosting                                                 |

## Getting started

Install Node.js and npm, then run these commands from the project root.

```bash
npm install
```

Copy `.env.example` to `.env` in the project root and add your Noroff API key.

```dotenv
VITE_API_KEY=your_noroff_api_key
```

Keep the local `.env` file out of version control. Vite exposes variables prefixed with `VITE_` to browser code. Keep private credentials out of these variables.

```bash
npm run dev
```

Open the local URL shown in the terminal.

## How booking works

The venue details page displays availability in a calendar. The customer selects check-in and check-out dates and enters a guest count within the venue's capacity. On submission, the app sends the venue ID, dates and guest count to the Noroff Holidaze API. The request includes the user's access token and the Noroff API key. After a successful booking, the app reloads the venue data so the calendar reflects the new reservation.

## Production build and deployment

```bash
npm run build
npm run preview
```

Use `npm run build` as the Netlify build command and `dist` as the publish directory. `public/_redirects` sends every route to `index.html` so deep links work on refresh, and `public/_headers` sets long cache lifetimes for built assets and images. Set `VITE_API_KEY` for the build and redeploy after changing its value. Check venue details and a signed-in action on the deployed site to verify that routing and authenticated requests work.

## Author

Lise Ervik · Noroff Front-end Development
