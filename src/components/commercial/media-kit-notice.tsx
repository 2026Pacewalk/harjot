"use client";

import { useSearchParams } from "next/navigation";
import { FormAlert } from "../forms/fields";

const MESSAGES: Record<string, string> = {
  expired: "That download link has expired. Submit the form again for a fresh link.",
  required: "Please fill in the short form to download the media kit.",
  unavailable: "The media kit is being updated. Leave your details and the team will share it with you directly.",
};

export function MediaKitNotice() {
  const reason = useSearchParams().get("mediaKit");
  if (!reason || !MESSAGES[reason]) return null;
  return (
    <div className="mb-6">
      <FormAlert tone="info">{MESSAGES[reason]}</FormAlert>
    </div>
  );
}
