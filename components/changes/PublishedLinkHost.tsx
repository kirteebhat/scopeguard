"use client";

import React, { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { PublishedLinkDialog, type PublishedLinkDialogProps } from "./PublishedLinkDialog";

export type PublishedLink = Omit<PublishedLinkDialogProps, "isOpen" | "onClose">;

const ShowPublishedLink = createContext<((link: PublishedLink) => void) | null>(null);

/**
 * Holds the one-time approval link above the part of the page that publishing replaces.
 *
 * Publishing turns the draft editor into the read-only view. State kept inside the editor went
 * with it, so the dialog vanished within a second and took a link the server never shows again.
 */
export function PublishedLinkHost({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [link, setLink] = useState<PublishedLink | null>(null);

  return (
    <ShowPublishedLink.Provider value={setLink}>
      {children}
      {link && (
        <PublishedLinkDialog
          {...link}
          isOpen
          onClose={() => {
            setLink(null);
            router.refresh();
          }}
        />
      )}
    </ShowPublishedLink.Provider>
  );
}

export function useShowPublishedLink() {
  const show = useContext(ShowPublishedLink);
  if (!show) throw new Error("useShowPublishedLink must be used inside PublishedLinkHost.");
  return show;
}
