import { Fragment, memo, useCallback, useState } from "react";
import PropTypes from "prop-types";
import { FormattedMessage, useIntl } from "react-intl";
import { Trash2 } from "lucide-react";
import { Button as ShadcnButton } from "./ui/button";

import Confirmation from "./confirmation";

const DeleteAllButton = (props) => {
  const { bibliographyCount, onDeleteCitations } = props;
  const [isConfirmingDeleteAll, setIsConfirmingDeleteAll] = useState(false);
  const intl = useIntl();
  const deleteLabel = intl.formatMessage({
    id: "zbib.bibliography.deleteAll",
    defaultMessage: "Delete bibliography",
  });

  const handleDeleteAll = useCallback(() => {
    setIsConfirmingDeleteAll(true);
  }, []);

  const handleConfirmDeleteAll = useCallback(() => {
    setIsConfirmingDeleteAll(false);
    onDeleteCitations();
  }, [onDeleteCitations]);

  const handleCancelDeleteAll = useCallback(() => {
    setIsConfirmingDeleteAll(false);
  }, []);

  return (
    <Fragment>
      <ShadcnButton
        key="delete-all-button"
        variant="ghost"
        size="icon"
        className="delete-all size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        onClick={handleDeleteAll}
        disabled={bibliographyCount === 0}
        aria-label={deleteLabel}
        title={deleteLabel}
      >
        <Trash2 className="size-4" aria-hidden="true" />
      </ShadcnButton>
      <Confirmation
        key="delete-all-confirmation"
        isOpen={isConfirmingDeleteAll}
        onConfirm={handleConfirmDeleteAll}
        onCancel={handleCancelDeleteAll}
        title={intl.formatMessage({
          id: "zbib.confirmDeleteAll.title",
          defaultMessage: "Clear Bibliography?",
        })}
        confirmLabel={intl.formatMessage({
          id: "zbib.confirmDeleteAll.confirm",
          defaultMessage: "Delete",
        })}
      >
        <p>
          <span className="py-4">
            <FormattedMessage
              id="zbib.confirmDeleteAll.prompt"
              defaultMessage="{bibliographyCount, plural,
								one {# entry}
								other {# entries}
							} will be deleted."
              values={{ bibliographyCount }}
            />
          </span>
        </p>
      </Confirmation>
    </Fragment>
  );
};

DeleteAllButton.propTypes = {
  bibliographyCount: PropTypes.number.isRequired,
  onDeleteCitations: PropTypes.func.isRequired,
};

export default memo(DeleteAllButton);
