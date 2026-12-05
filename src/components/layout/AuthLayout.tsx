import { Link, Outlet, useRouterState } from '@tanstack/react-router';
import LoginForm from '../../pages/login/page';
import RegisterForm from '../../pages/register/page';

export default function AuthLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isRegister = pathname.startsWith('/register');

  return (
    <main className="min-h-screen flex items-center justify-center bg-color-background p-4">
      <div className="relative grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">
        <LoginForm active={!isRegister} />
        <RegisterForm active={isRegister} />

        {/* Mobile: banner stacked above the form. md+: sliding panel over the inactive form. */}
        <div
          className={`relative col-start-1 row-start-1 h-64 w-full md:absolute md:top-0 md:left-0 md:z-10 md:h-full md:w-1/2 md:transition-transform md:duration-700 md:ease-in-out ${
            isRegister ? 'md:translate-x-0' : 'md:translate-x-full'
          }`}
        >
          <img
            src="/images/roveniq-login-register.webp"
            alt="Lounge area in the sunset"
            fetchPriority="high"
            className="h-full w-full object-cover object-left opacity-75"
          />

          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/25">
            <h1 className="text-heading mb-2 md:mb-4">
              roveniq<span className="text-terracotta-500">.</span>
            </h1>
            <p className="text-heading">Find your somewhere.</p>
            <p
              className={`text-heading m-2 md:m-4 ${isRegister ? 'hidden' : ''}`}
            >
              No account yet?
            </p>
            <p
              className={`text-heading m-2 md:m-4 ${!isRegister ? 'hidden' : ''}`}
            >
              Already have an account?
            </p>
            <Link
              to={isRegister ? '/login' : '/register'}
              className="m-2 md:m-4 buttonSecondary"
            >
              {isRegister ? 'Login' : 'Register'}
            </Link>
          </div>
        </div>
      </div>
      <Outlet />
    </main>
  );
}
