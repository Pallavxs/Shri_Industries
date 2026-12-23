import React, { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FFF9EF] px-4">
          <div className="card-surface max-w-md p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#D71920]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-heading text-xl font-extrabold text-[#082C59]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">
              An unexpected error occurred. Please reload the page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary mt-6"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
