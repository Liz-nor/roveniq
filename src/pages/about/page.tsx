import { Link } from '@tanstack/react-router';
import { CalendarCheck, Home, Search } from 'lucide-react';
import { useAuthStore } from '../../lib/authStore';
import Footer from '../../components/layout/Footer';

const steps = [
  {
    icon: Search,
    title: 'Find a place',
    text: 'Search by destination, venue name or the number of guests, and browse stays from cabins to seaside villas.',
  },
  {
    icon: CalendarCheck,
    title: 'Book your dates',
    text: 'The calendar on every venue shows which nights are free, so you can book in a few clicks.',
  },
  {
    icon: Home,
    title: 'Host your own',
    text: 'Venue managers list their spaces, keep them up to date and see who is arriving next.',
  },
];

export default function AboutPage() {
  const isLoggedIn = useAuthStore((state) => Boolean(state.accessToken));

  return (
    <>
      <main className="container mx-auto flex max-w-4xl flex-col gap-12 px-4 py-12 h-screen">
        <section className="flex flex-col gap-4">
          <p className="text-sm font-semibold text-terracotta-800">
            ABOUT ROVENIQ
          </p>
          <h1 className="text-4xl font-bold text-neutral-900">
            Unique places to stay, and the people who host them
          </h1>
          <p className="text-lg text-neutral-700">
            roveniq brings travellers and hosts together. Guests find somewhere
            memorable to stay, and venue managers share their spaces with people
            from around the world.
          </p>
        </section>

        <section aria-labelledby="how-it-works-title">
          <h2
            id="how-it-works-title"
            className="mb-6 text-2xl font-bold text-neutral-900"
          >
            How it works
          </h2>
          <ul className="grid gap-6 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex flex-col gap-2 rounded-xl bg-muted-background p-6"
              >
                <Icon className="size-6 text-icon" aria-hidden="true" />
                <h3 className="font-semibold text-neutral-900">{title}</h3>
                <p className="text-sm text-neutral-700">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col items-start gap-4 rounded-xl bg-muted-background p-8">
          <h2 className="text-2xl font-bold text-neutral-900">
            Ready to find your next stay?
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/venues" className="buttonPrimary">
              Browse venues
            </Link>
            {!isLoggedIn && (
              <Link to="/register" className="buttonSecondary">
                Create an account
              </Link>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
