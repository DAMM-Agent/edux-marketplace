import { useTranslation } from "../i18n";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

type VersionRestoreDialogProps = {
  version: string | null;
  isRestoring: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function VersionRestoreDialog({
  version,
  isRestoring,
  onCancel,
  onConfirm,
}: VersionRestoreDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog
      open={version !== null}
      onOpenChange={(open) => {
        if (!open && !isRestoring) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("Restore version") + " "}
            {version}?
          </DialogTitle>
          <DialogDescription>
            {t(
              "This restores the exact retained artifact. It will not become latest or regain removed tags automatically.",
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={onCancel} disabled={isRestoring}>
            {t("Cancel")}
          </Button>
          <Button loading={isRestoring} onClick={onConfirm}>
            {t("Restore version")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
