"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { store } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { ChallengeForm } from "@/components/ChallengeForm";
import { Guard, Loading, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Guard need="team">
        <AnswerListing />
      </Guard>
    </Suspense>
  );
}

function AnswerListing() {
  const id = useSearchParams().get("id") ?? "";
  const [listing, setListing] = useState<Listing | null | undefined>(undefined);
  useEffect(() => {
    store.getListing(id).then(setListing);
  }, [id]);
  if (listing === undefined) return <Loading />;
  if (!listing || !listing.team || listing.status !== "open")
    return (
      <main className="page">
        <TopBar back="/match" />
        <p className="empty">Cette annonce n&apos;est plus disponible.</p>
      </main>
    );
  return <ChallengeForm opponent={listing.team} listing={listing} />;
}
