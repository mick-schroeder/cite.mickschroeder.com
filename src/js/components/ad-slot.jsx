import { memo, useEffect, useRef } from "react";
import { FormattedMessage } from "react-intl";

const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

// The page's one ad besides the side rails: the "Citation Generator" display
// unit in AdSense. A set size, so nothing moves when it loads; gone if Google
// has no ad to show.
const AdSlot = () => {
  const requested = useRef(false);

  useEffect(() => {
    if (!requested.current) {
      requested.current = true;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }, []);

  return (
    <aside className="mt-16 px-4 has-[[data-ad-status=unfilled]]:hidden print:hidden sm:px-6">
      <p className="mb-2 text-xs text-muted-foreground">
        <FormattedMessage id="zbib.ad.label" defaultMessage="Advertisement" />
      </p>
      <ins
        className="adsbygoogle inline-block h-[100px] w-[320px] max-w-full md:h-[90px] md:w-[728px]"
        data-ad-client="ca-pub-6344797609391119"
        data-ad-slot="2039984838"
        data-full-width-responsive="false"
        data-adtest={isLocal ? "on" : undefined}
      />
    </aside>
  );
};

export default memo(AdSlot);
