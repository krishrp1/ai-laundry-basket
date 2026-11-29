"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { serviceRates } from "@/components/sections/rates";
import { servicePhotos } from "@/components/sections/service-photos";
import { cn } from "@/lib/utils";

/**
 * The four services as one screen: price rows beside a single photograph that changes to the
 * row under the pointer, the keyboard focus or a tap. The full editorial rows live on /services.
 */
export function ServicesPeek() {
  const [active, setActive] = useState(serviceRates[0]!.key);

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
      <ul className="border-t border-border lg:col-span-6">
        {serviceRates.map((service) => {
          const on = service.key === active;
          return (
            <li key={service.key} className="border-b border-border">
              <Link
                href={`/quote?service=${encodeURIComponent(service.label)}`}
                onPointerEnter={() => setActive(service.key)}
                onFocus={() => setActive(service.key)}
                aria-current={on ? "true" : undefined}
                className="group grid min-h-11 grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-5 outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span className="flex items-center gap-2 font-heading text-2xl font-medium tracking-[-0.02em]">
                  {service.label}
                  <span aria-hidden="true" className={cn("size-1.5 rounded-full bg-foreground transition-opacity", on ? "opacity-100" : "opacity-0")} />
                </span>
                <span className="font-heading text-xl font-medium tabular-nums">
                  {service.price}{" "}
                  <span className="text-sm font-normal text-muted-foreground">{service.unit}</span>
                </span>
                <span className="text-muted-foreground">{service.description}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 justify-self-end text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          );
        })}
      </ul>

      {/* every photograph is in the page; only the active one shows, so the swap is instant */}
      <div className="photo relative hidden aspect-[4/3] overflow-hidden rounded-2xl sm:block lg:col-span-6">
        {serviceRates.map((service) => (
          <Image
            key={service.key}
            src={servicePhotos[service.key].src}
            alt={servicePhotos[service.key].alt}
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            className={cn("object-cover transition-opacity duration-300", service.key === active ? "opacity-100" : "opacity-0")}
            aria-hidden={service.key === active ? undefined : true}
          />
        ))}
      </div>
    </div>
  );
}
