"use client";

import { useEffect, useState } from "react";

/**
 * Header sign-in state. Ghost owns the session (cookie on this same origin), so we just ask its members API who is
 * signed in. Links use Ghost Portal's hash routes (#/portal/…), which the Portal script opens as a modal.
 */
export function MemberButton() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/members/api/member/", { credentials: "same-origin" })
      .then((res) => !cancelled && setSignedIn(res.status === 200))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (signedIn) {
    return (
      <a href="#/portal/account" className="btn btn-ghost ml-2 hidden sm:inline-flex">
        Account
      </a>
    );
  }

  return (
    <>
      <a href="#/portal/signin" className="ml-2 hidden rounded-full px-3 py-2 text-[0.9rem] font-semibold text-ink-2 transition-colors hover:text-accent-text sm:inline-block">
        Sign in
      </a>
      <a href="#/portal/signup" className="btn btn-primary hidden sm:inline-flex">
        Subscribe
      </a>
    </>
  );
}
