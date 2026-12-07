import cx from "classnames";
import { memo, useCallback } from "react";
import PropTypes from "prop-types";
import { FormattedMessage } from "react-intl";
import { Button as ShadcnButton } from "./ui/button";
import { Globe, Microscope, Hash, Book } from "lucide-react";

const chipExamples = [
  { label: "PMID", value: "30280635", Icon: Microscope },
  { label: "DOI", value: "10.1126/science.169.3946.635", Icon: Hash },
  { label: "ISBN", value: "0323040683", Icon: Book },
  {
    label: "URL",
    value: "https://www.nejm.org/doi/full/10.1056/NEJMoa1403108",
    Icon: Globe,
  },
];

// Compact "try an example" chips shown where the result appears, before the first lookup.
const ExampleChipsComponent = ({ className, onTranslationRequest }) => {
  const handleClick = useCallback(
    (ev) => onTranslationRequest(ev.currentTarget.dataset.value),
    [onTranslationRequest],
  );

  return (
    <section
      aria-labelledby="example-chips-title"
      className={cx("text-left", className)}
    >
      <h2
        id="example-chips-title"
        className="text-sm font-medium text-muted-foreground"
      >
        <FormattedMessage
          id="zbib.examples.try"
          defaultMessage="Try an example"
        />
      </h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {chipExamples.map(({ label, value, Icon }) => (
          <ShadcnButton
            key={value}
            variant="outline"
            size="sm"
            className="h-8 max-w-full gap-1.5"
            data-value={value}
            onClick={handleClick}
            title={value}
          >
            <Icon className="size-3.5 text-primary" aria-hidden="true" />
            <span className="font-medium">{label}</span>
            <span className="truncate text-muted-foreground">
              {label === "URL" ? "nejm.org/…" : value}
            </span>
          </ShadcnButton>
        ))}
      </div>
    </section>
  );
};

ExampleChipsComponent.propTypes = {
  className: PropTypes.string,
  onTranslationRequest: PropTypes.func.isRequired,
};

export const ExampleChips = memo(ExampleChipsComponent);
