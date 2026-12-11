"use client";

import { useEffect, useRef, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import ProjectCard from "./project-card";
import type { ProjectCategory } from "@/lib/projects";
import { cn } from "@/lib/utils";

const arrow =
  "static translate-y-0 h-9 w-9 border-2 border-gold/60 bg-black text-gold hover:bg-gold hover:text-black disabled:border-white/10 disabled:text-white/20 disabled:opacity-100";

export default function ProjectCarousel({
  category,
}: {
  category: ProjectCategory;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [snaps, setSnaps] = useState(0);
  const [current, setCurrent] = useState(0);
  // Embla measures every slide when it starts (forced reflow). Projects sit below the fold, so
  // start it only when the carousel comes near the viewport; until then it is a plain row.
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setActive(true);
        io.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!api || !active) return;
    const update = () => {
      setSnaps(api.scrollSnapList().length);
      setCurrent(api.selectedScrollSnap());
    };
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api, active]);

  const scrollable = snaps > 1;
  const headingId = `projects-${category.name.toLowerCase().replace(/\W+/g, "-")}`;

  return (
    <div ref={rootRef}>
      <Carousel
        setApi={setApi}
        opts={{ align: "start", active }}
        aria-labelledby={headingId}
      >
        <div className="mb-2 flex items-end justify-between gap-4">
          <div>
            <h3
              id={headingId}
              className="text-xl font-bold text-white tracking-tight"
            >
              {category.name}
              <span className="ml-2 text-sm font-bold text-gray-500">
                {category.projects.length}
              </span>
            </h3>
            <p className="text-sm text-gray-400 mt-1">{category.description}</p>
          </div>
          {scrollable && (
            <div className="flex shrink-0 gap-2">
              <CarouselPrevious className={arrow} />
              <CarouselNext className={arrow} />
            </div>
          )}
        </div>
  
        {/* Vertical padding leaves room for the cards' glow and tilt inside the clipped track. */}
        <CarouselContent className="py-6">
          {category.projects.map((project) => (
            <CarouselItem
              key={project.id}
              className="basis-[88%] sm:basis-1/2 lg:basis-1/3"
            >
              <ProjectCard project={project} />
            </CarouselItem>
          ))}
        </CarouselContent>
  
        {scrollable && (
          <div className="flex justify-center">
            {Array.from({ length: snaps }, (_, i) => (
              // The button is a 24px touch target (WCAG 2.5.8); the dot inside is the visual.
              <button
                key={i}
                type="button"
                onClick={() => api?.scrollTo(i)}
                aria-label={`Go to slide ${i + 1} of ${snaps}`}
                aria-current={i === current}
                className="group flex h-6 min-w-6 items-center justify-center rounded-full px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span
                  aria-hidden
                  className={cn(
                    "block h-1.5 rounded-full transition-all",
                    i === current ? "w-6 bg-gold" : "w-1.5 bg-white/25 group-hover:bg-white/50",
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </Carousel>
    </div>
  );
}
