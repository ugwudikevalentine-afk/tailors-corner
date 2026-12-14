import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found" description="The page you were looking for could not be found." />
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <p className="font-display text-6xl font-semibold text-pine-800">404</p>
        <p className="mt-2 text-stone">This page seems to have been hemmed up too short.</p>
        <Link to="/" className="mt-6 rounded-full bg-pine-700 px-6 py-3 text-sm font-semibold text-cream hover:bg-pine-800">Back to home</Link>
      </div>
    </>
  );
}
