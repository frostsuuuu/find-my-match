"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { store } from "@/lib/store";
import type { Team } from "@/lib/types";
import { ChallengeForm } from "@/components/ChallengeForm";
import { Guard, Loading, TopBar } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Guard need="team">
        <ChallengeTeam />
      </Guard>
    </Suspense>
  );
}

function ChallengeTeam() {
  const id = useSearchParams().get("id") ?? "";
  const [team, setTeam] = useState<Team | null | undefined>(undefined);
  useEffect(() => {
    store.getTeam(id).then(setTeam);
  }, [id]);
  if (team === undefined) return <Loading />;
  if (!team)
    return (
      <main className="page">
        <TopBar back="/match" />
        <p className="empty">Équipe introuvable.</p>
      </main>
    );
  return <ChallengeForm opponent={team} />;
}
