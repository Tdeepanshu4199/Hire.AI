import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState.jsx';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The route you requested does not exist in the current HIRE.AI 2.0 workspace."
        action={
          <Link
            to="/"
            className="inline-flex items-center rounded-xl bg-accent-blue hover:bg-accent-blueHover px-4 py-2 text-sm font-medium text-white transition-colors"
          >
            Back to Overview
          </Link>
        }
      />
    </div>
  );
}
