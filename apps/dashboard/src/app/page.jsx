import React from "react";
import Navbar from "./landing/navbar";
import Hero from "./landing/hero";
import Brands from "./landing/brands";
import FeaturesOne from "./landing/features.one";
import FeaturesTwo from "./landing/features.two";

export default function Home() {
  return (
    <main className="w-full flex flex-col">
      <Navbar />
      <Hero />
      <Brands />
      <FeaturesOne />
      <FeaturesTwo />
    </main>
  );
}
