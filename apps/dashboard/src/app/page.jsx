"use client";

import React from "react";
import Navbar from "./landing/navbar";
import Hero from "./landing/hero";
import Brands from "./landing/brands";
import FeaturesOne from "./landing/features.one";
import FeaturesTwo from "./landing/features.two";
import FeaturesThree from "./landing/features.three";
import Footer from "./landing/footer";

export default function Home() {
  return (
    <main className="w-full flex flex-col">
      <Navbar />
      <Hero />
      <Brands />
      <FeaturesOne />
      <FeaturesTwo />
      <FeaturesThree />
      <Footer />
    </main>
  );
}
