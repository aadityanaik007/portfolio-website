import type { Metadata } from "next";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { Contours } from "@/components/Contours";
import { ArrowLeftIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[85svh] items-center overflow-hidden pt-28">
      <Contours variant="b" />
      <Container className="text-center">
        <p className="type-caption text-muted">Error 404</p>
        <h1 className="mt-4 leading-[0.8]">
          <span className="type-serif block text-[30vw] text-outline md:text-[15rem]">404</span>
          <span className="type-heavy mt-2 block text-5xl md:text-7xl">
            Off the <span className="type-serif text-serif-accent">map</span>
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted">
          The link may be old, or the project may have moved. Everything I&apos;ve built is on the home page.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          <ButtonLink href="/" variant="primary" icon={<ArrowLeftIcon size={15} />}>
            Back home
          </ButtonLink>
          <ButtonLink href="/#projects">See projects</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
