import React from "react";
import Navbar from "./landing/navbar";
import Hero from "./landing/hero";

export default function Home() {
  return (
    <main className="w-full flex flex-col">
      <Navbar />
      <Hero />
    </main>
  );
}
