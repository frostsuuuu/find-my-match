"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { store } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { ChallengeForm } from "@/components/ChallengeForm";
import { Guard, Loading, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Guard need="team">
      <AnswerListing />
    </Guard>
  );
}

function AnswerListing() {
  const { id } = useParams<{ id: string }>();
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
