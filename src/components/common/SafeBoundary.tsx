"use client";

import React from "react";

interface State {
  hasError: boolean;
}

export class SafeBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    // Prevent unhandled UI exceptions from crashing the storefront
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="mx-auto my-4 max-w-[1440px] rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">
            Section temporarily unavailable. Please refresh.
          </div>
        )
      );
    }
    return this.props.children;
  }
}