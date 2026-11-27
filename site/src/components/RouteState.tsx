import { Component, useLayoutEffect, type ReactNode } from "react";
import { useI18n } from "../app/i18n";
import { applyScroll, scrollToPendingTop } from "../app/router";

/** Shown while a page's file is downloading: visible and announced, never an empty main region. */
export function RouteLoading() {
  const { t } = useI18n();
  useLayoutEffect(scrollToPendingTop, []);
  return (
    <div className="container page route-state" role="status">
      <p className="muted">{t.route.loading}</p>
      <div className="route-skeleton" aria-hidden="true"><span /><span /><span /></div>
    </div>
  );
}

export function RouteError() {
  const { t } = useI18n();
  useLayoutEffect(scrollToPendingTop, []);
  return (
    <div className="container page route-state" role="alert">
      <h1>{t.route.errorTitle}</h1>
      <p className="lead">{t.route.errorText}</p>
      <div className="actions"><button type="button" className="button primary" onClick={() => window.location.reload()}>{t.route.reload}</button></div>
    </div>
  );
}

/** Without a boundary one failed page file unmounts the whole app. The header and footer stay, and moving on clears it. */
export class RouteBoundary extends Component<{ resetKey: string; children: ReactNode }, { failed: boolean; resetKey: string }> {
  state = { failed: false, resetKey: this.props.resetKey };
  static getDerivedStateFromError() { return { failed: true }; }
  static getDerivedStateFromProps(props: { resetKey: string }, state: { resetKey: string }) {
    return props.resetKey === state.resetKey ? null : { failed: false, resetKey: props.resetKey };
  }
  render() { return this.state.failed ? <RouteError /> : this.props.children; }
}

/** Sits inside the Suspense boundary, so it runs only once the page itself has been committed. */
export function ScrollSync({ location }: { location: object }) {
  useLayoutEffect(applyScroll, [location]);
  return null;
}
