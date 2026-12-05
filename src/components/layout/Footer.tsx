export default function Footer() {
  return (
    <footer className="bg-muted-background text-center text-neutral-700 w-full mx-auto grow-1">
      <div>
        <img
          src="/images/Roveniq_logo_files/Roveniq_favicon.svg"
          alt="roveniq logo"
          width={512}
          height={148}
          className="w-[200px] h-auto mx-auto mt-4"
        />
      </div>
      <div className="container mx-auto py-4">
        <p>Follow us on social media:</p>
        <div className="flex justify-center gap-4 mt-2">
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Twitter
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
        </div>
      </div>
      &copy; {new Date().getFullYear()} roveniq
      <span className="text-terracotta-500 text-3xl">.</span> All rights
      reserved.
    </footer>
  );
}
