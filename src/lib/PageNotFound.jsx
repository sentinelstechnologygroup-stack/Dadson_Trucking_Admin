import { Link } from 'react-router-dom';
import { Truck, ArrowLeft, LayoutDashboard } from 'lucide-react';

export default function PageNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-900">
      <div className="max-w-sm w-full text-center space-y-8">
        {/* Logo mark */}
        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <div className="text-left">
            <p className="text-white font-bold text-sm leading-tight">DADSON</p>
            <p className="text-slate-400 text-xs">Trucking Admin</p>
          </div>
        </div>

        {/* 404 */}
        <div>
          <p className="text-8xl font-black text-slate-700 tabular-nums leading-none">404</p>
          <h1 className="text-xl font-bold text-white mt-4">Page not found</h1>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            This route doesn't exist in the dashboard. You may have followed a broken link or typed the URL incorrectly.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <Link
            to="/Dashboard"
            className="flex items-center justify-center gap-2 h-10 px-5 bg-blue-700 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            Go to Dashboard
          </Link>
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 h-10 px-5 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 text-sm font-medium rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}