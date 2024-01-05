import React from "react";

export default function FeaturesThree() {
  return (
    <section className="w-full grid grid-cols-2">
      <CubeOne />
      <CubeTwo />
      <CubeFour />
      <CubeThree />
      <CubeFive />
      <CubeSix />
    </section>
  );
}

function OneCube({ children }) {
  return (
    <div className="w-full h-[800px] border-[2px] border-[#0c0c0d] even:border-r-[0px] last:border-t-[0px] last:border-b-[0px] first:border-l-[0px] last:border-r-[0px] flex justify-center items-start second-last-three flex-col gap-8 odd:pl-32 2xl:odd:pl-48 odd:pr-16 2xl:even:pr-48 even:pr-8 even:pl-16 second-child-three first:border-b-[0px] odd:border-l-[0px] odd:border-r-[0px] first-two">
      {children}
    </div>
  );
}

function CubeOne() {
  return (
    <OneCube>
      <CaseStudy
        title="Voy Media"
        desc="Voy Media can take on more clients per account manager allowing the
          agency to scale faster"
        image=""
        link=""
      />
    </OneCube>
  );
}

function CubeFour() {
  return (
    <OneCube>
      <h2 className="text-[#0c0c0d] font-medium 2xl:text-6xl text-5xl leading-[120%]">
        Platforms & <br /> Integrations
      </h2>
      <p className="flex items-center gap-2 text-[#0c0c0d] max-w-[500px]">
        Customized insights consolidated across your social platforms. Take
        action in-flight and make decisions backed by real-time data to reach
        your business goals.
      </p>
      <button className="py-7 px-12 text-white flex items-center gap-2 font-medium text-xl leading-none bg-[#0c0c0d] transition-all ease-in duration-300">
        Learn Automation
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="lucide lucide-move-right"
        >
          <path d="M18 8L22 12L18 16" />
          <path d="M2 12H22" />
        </svg>
      </button>
    </OneCube>
  );
}

function CubeTwo() {
  return (
    <OneCube>
      <CaseStudy
        title="Ecom House"
        desc="Marco Battaglia helped his client descrease CPA by 30% in 6 months"
        image=""
        link=""
      />
    </OneCube>
  );
}

function CubeThree() {
  return (
    <OneCube>
      <div className="w-full h-full relative flex flex-col">
        <div className="absolute top-[100px] left-[150px] flex">
          <div className="w-[150px] h-[150px] bg-yellow-500"></div>
          <div className="w-[150px] h-[150px] bg-blue-600"></div>
          <div className="w-[150px] h-[150px] bg-red-500"></div>
        </div>
        <div className="absolute top-[250px] left-[0px] flex">
          <div className="w-[150px] h-[150px] bg-yellow-500"></div>
          <div className="w-[150px] h-[150px] bg-blue-600"></div>
          <div className="w-[150px] h-[150px] bg-red-500"></div>
        </div>
        <div className="absolute top-[400px] left-[0px] flex">
          <div className="w-[150px] h-[150px] bg-blue-600"></div>
          <div className="w-[150px] h-[150px] bg-red-500"></div>
          <div className="w-[150px] h-[150px] bg-yellow-500"></div>
        </div>
      </div>
    </OneCube>
  );
}

function CubeFive() {
  return (
    <OneCube>
      <div className="w-[500px] h-[600px] rounded-md bg-blue-600 self-left"></div>
    </OneCube>
  );
}

function CubeSix() {
  const testimonials = [
    {
      text: "Smartbot is the best thing that has happened to my business. I can now focus on the important things in my business and let Smartbot do the rest.",
      name: "Marco Battaglia",
      title: "CEO, Ecom House",
    },
    {
      text: "Smartbot is the best thing that has happened to my business. I can now focus on the important things in my business and let Smartbot do the rest.",
      name: "Marco Battaglia",
      title: "CEO, Ecom House",
    },
    {
      text: "Smartbot is the best thing that has happened to my business. I can now focus on the important things in my business and let Smartbot do the rest.",
      name: "Marco Battaglia",
      title: "CEO, Ecom House",
    },
  ];

  const scrollTo = (direction) => {
    // scroll direction: left or right by width of id="one-card", scroll within id="all-cards"
    const allCards = document.getElementById("all-cards");
    const oneCard = document.getElementById("one-card-0");
    const scrollWidth = oneCard.clientWidth;
    if (direction === "left") {
      allCards.scrollBy({
        left: -scrollWidth,
        behavior: "smooth",
      });
    } else {
      allCards.scrollBy({
        left: scrollWidth,
        behavior: "smooth",
      });
    }
  };

  return (
    <OneCube>
      <div
        id="all-cards"
        className="w-[100%] flex  snap-x snap-mandatory snap-start overflow-scroll no-scrollbar"
      >
        {testimonials.map((testimonial, i) => (
          <OneTestimonial
            {...testimonial}
            key={i}
            goLeft={() => scrollTo("left")}
            goRight={() => scrollTo("right")}
            index={i}
          />
        ))}
      </div>
    </OneCube>
  );
}

function OneTestimonial({ text, name, title, goLeft, goRight, index }) {
  return (
    <div
      id={`one-card-${index}`}
      className="flex flex-col w-full snap-always snap-center min-w-[100%] gap-8"
    >
      <quote className="italic text-gray-600 leading-[170%] text-3xl">
        &ldquo;{text}&rdquo;
      </quote>
      <div className="flex items-center gap-4 w-full justify-between">
        <div className="flex flex-col text-[#0c0c0d]">
          <h3 className="font-semibold text-xl">{name}</h3>
          <h4 className="font-medium text-xl">{title}</h4>
        </div>
        <div className="flex items-center gap-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="lucide lucide-chevron-left-circle cursor-pointer"
            onClick={() => goLeft()}
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m14 16-4-4 4-4" />
          </svg>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="lucide lucide-chevron-right-circle cursor-pointer"
            onClick={() => goRight()}
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m10 8 4 4-4 4" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function CaseStudy({ title, image, desc, link }) {
  return (
    <div className="w-full 2xl:h-[300px] h-[200px] flex gap-8 text-[#0c0c0d]">
      <div className="border-[1px] border-[#0c0c0d] bg-blue-600 w-1/2 h-full"></div>
      <div className="flex flex-col gap-4 w-1/2">
        <h2 className="text-3xl font-semibold">{title}</h2>
        <p className="2xl:text-xl text-lg text-gray-600 !leading-[170%]">{desc}</p>
        <span className="text-indigo-500 text-lg font-medium flex items-center gap-2">
          Read case study{" "}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            className="lucide lucide-arrow-right"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </span>
      </div>
    </div>
  );
}
