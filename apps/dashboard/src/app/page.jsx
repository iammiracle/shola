"use client";

import React from "react";
import Login from "./auth/login-email/page";
import { useSearchParams } from "next/navigation";
import StoreModal from "./[storeid]/components/store.modal";

export default function Home() {
  const params = useSearchParams();
  const showModal = params.get("showModal");
  return (
    <main>
      <Login />
      {showModal && <StoreModal />}
    </main>
  );
}
