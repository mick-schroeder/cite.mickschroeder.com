import { memo, useEffect, useRef } from "react";
import { FormattedMessage } from "react-intl";

const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

// The page's one ad: the "Citation Generator" display unit in AdSense. A set
// size (.page-ad in index.hbs), so nothing moves when it loads; gone if Google
// has no ad to show, or fills the space with its own links instead
// (unfill-optimized).
const AdSlot = () => {
  const requested = useRef(false);

  useEffect(() => {
    if (!requested.current) {
      requested.current = true;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }, []);

  return (
    <aside className="mt-16 px-4 has-[[data-ad-status^=unfill]]:hidden print:hidden sm:px-6">
      <p className="mb-2 text-xs text-muted-foreground">
        <FormattedMessage id="zbib.ad.label" defaultMessage="Advertisements" />
      </p>
      <ins
        className="adsbygoogle page-ad"
        data-ad-client="ca-pub-6344797609391119"
        data-ad-slot="2039984838"
        data-full-width-responsive="false"
        data-adtest={isLocal ? "on" : undefined}
      />
    </aside>
  );
};

export default memo(AdSlot);
