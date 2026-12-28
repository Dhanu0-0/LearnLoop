import { EmptyState } from '../components/ui/index.jsx';

export default function NotFound() {
  return <EmptyState title="Page not found" message="The address may be wrong or the content may have moved." to="/" action="Go to home" />;
}
