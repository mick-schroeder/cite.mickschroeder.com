import PropTypes from "prop-types";
import { PureComponent, memo, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { IntlProvider } from "react-intl";

import Container from "./components/container";
import CrashHandler from "./components/crash-handler";
import messages from "../../lang/compiled/en-US.json";
import { getActiveKey, subscribe } from "./bibliographies";
import { initSync } from "./sync";

// Switching bibliographies remounts the app on the other bibliography's data
const ActiveBibliography = (props) => {
  const activeKey = useSyncExternalStore(subscribe, getActiveKey);
  return <Container key={activeKey} {...props} />;
};

class ErrorBoundary extends PureComponent {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  componentDidCatch(error, info) {
    this.setState({ hasError: true, error, info });
  }

  render() {
    return this.state.hasError ? (
      <CrashHandler error={this.state.error} info={this.state.info} />
    ) : (
      this.props.children
    );
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node,
};

const ZoteroBibComponent = memo((props) => (
  <ErrorBoundary>
    <IntlProvider
      defaultLocale="en-US"
      locale="en-US"
      // In development, always show each message's defaultMessage
      messages={process.env.NODE_ENV === "production" ? messages : undefined}
    >
      <ActiveBibliography {...props} />
    </IntlProvider>
  </ErrorBoundary>
));

ZoteroBibComponent.displayName = "ZoteroBibComponent";

ZoteroBibComponent.init = (domEl, config = {}) => {
  // Accounts are optional: signed out (or with no server), this does nothing
  initSync();
  createRoot(domEl).render(<ZoteroBibComponent config={config} />);
};

ZoteroBibComponent.propTypes = {
  config: PropTypes.object,
};

export default ZoteroBibComponent;
