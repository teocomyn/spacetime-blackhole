"use client";

import { Component, type ReactNode } from "react";

/** Si une scène 3D échoue (WebGL absent, contexte refusé), le reste de la page continue de fonctionner. */
export default class WebGLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
