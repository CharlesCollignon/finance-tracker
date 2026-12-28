import { useState } from "react";

import type { Key } from "@finance/core/i18n/t";

import { ConnectBankSheet } from "@/components/bank/ConnectBankSheet";
import { Invite } from "@/components/ui/Invite";
import type { BankState } from "@/hooks/useBankState";
import {
  dismissBankInvite,
  shouldInvite,
  type BankInviteSurface,
} from "@/lib/bank-connect";
import { useAuth } from "@/providers/AuthProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";

/** What each surface promises, in its own words. */
const PROMISE: Record<BankInviteSurface, Key> = {
  bearing: "bankConnect.inviteBearing",
  welcome: "bankConnect.inviteWelcome",
  ledger: "bankConnect.inviteLedger",
  plan: "bankConnect.invitePlan",
};

/**
 * An invitation to connect a bank, the web's on the phone.
 *
 * Draws itself only where the web's rule would (`shouldInvite`), from the
 * state its screen already read, and says what connecting changes *there*
 * with the price in the same breath. Dismissed for good on its surface, and
 * on every device: the dismissal is stored on the user, not the phone.
 */
export function ConnectBankInvite({
  surface,
  bank,
  className,
}: {
  surface: BankInviteSurface;
  bank: BankState | null;
  className?: string;
}) {
  const t = useT();
  const locale = useLocale();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);

  if (gone || !bank || !shouldInvite(surface, bank)) {
    return null;
  }

  function dismiss() {
    if (!user) {
      return;
    }
    setGone(true);
    void dismissBankInvite(user.id, surface, locale);
  }

  return (
    <>
      <Invite
        className={className}
        title={t(PROMISE[surface])}
        body={t("bankConnect.priceNote")}
        action={t("bankConnect.sheetTitle")}
        onPress={() => setOpen(true)}
        dismissLabel={t("bankConnect.dismissInvite")}
        onDismiss={dismiss}
      />
      <ConnectBankSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
