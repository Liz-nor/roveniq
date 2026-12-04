import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import { lazyRouteComponent } from '@tanstack/react-router';
import { Toaster } from 'sonner';
import AuthLayout from '../components/layout/AuthLayout';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Home from '../pages/home/page';
import VenuesPage from '../pages/venues/page';
import VenuePage from '../pages/venue/page';
import AboutPage from '../pages/about/page';
import { useAuthStore } from '../lib/authStore';
import { parseVenueListSearch } from '../lib/venueFilters';

const rootRoute = createRootRoute({
  notFoundComponent: lazyRouteComponent(
    () => import('../components/layout/PageNotFound'),
  ),
  component: () => (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />

      <Toaster position="bottom-center" richColors />
    </div>
  ),
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: parseVenueListSearch,
  component: Home,
});

const venueRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/venues/$venueId',
  component: VenuePage,
});

const venuesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/venues',
  validateSearch: parseVenueListSearch,
  component: VenuesPage,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: AboutPage,
});

// Profile route requires authentication as well
const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  beforeLoad: () => {
    if (!useAuthStore.getState().accessToken) {
      throw redirect({ to: '/login' });
    }
  },
  component: lazyRouteComponent(() => import('../pages/profile/page')),
});

// Public profile route requires authentication as well
const publicProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profiles/$profileName',
  beforeLoad: () => {
    if (!useAuthStore.getState().accessToken) {
      throw redirect({ to: '/login' });
    }
  },
  component: lazyRouteComponent(() => import('../pages/public-profile/page')),
});

// Shared layout stays mounted between /login and /register so the panel can slide.
const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'auth',
  component: AuthLayout,
});

const loginRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/login',
});

const registerRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/register',
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    homeRoute,
    venueRoute,
    authRoute.addChildren([loginRoute, registerRoute]),
    venuesRoute,
    aboutRoute,
    profileRoute,
    publicProfileRoute,
  ]),
});
