import { Component, Suspense } from "react";

// A failed CDN download (HDR lighting) must not blank the whole page.
export class SafeAsset extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}
