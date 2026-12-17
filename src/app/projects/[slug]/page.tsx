import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, CircleCheck, Info } from "lucide-react";
import MetricValue from "@/components/MetricValue";
import ProjectMock from "@/components/ProjectMock";
import { GitHubIcon } from "@/components/BrandIcons";
import { getProject, projects } from "@/lib/content";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };

  const description = `${project.tagline} ${project.subtitle}. A ${project.year} project by Vikram S.`;
  return {
    title: `${project.title} — ${project.plate}`,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} — Vikram S`,
      description,
      url: `/projects/${project.slug}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Vikram S`,
      description,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === project.slug);
  const nextProject = projects[(index + 1) % projects.length];
  const leadImage = project.images.find((image) => image.wide) ?? project.images[0];
  const galleryImages = project.images.filter((image) => image !== leadImage);
  const useMockVisual = project.visual === "stroke" || project.visual === "machpulse";

  return (
    <main className="project" data-door={project.door}>
      <div className="wrap project-top">
        <Link href="/#work" className="back-link">
          <ArrowLeft size={15} aria-hidden="true" />
          Back to the hall of doors
        </Link>

        <header className="project-hero">
          <p className="project-tag mono">
            <i aria-hidden="true" />
            Door {String(index + 1).padStart(2, "0")} · {project.year} · {project.role}
          </p>
          <h1 className="display">{project.title}</h1>
          <p className="project-sub">{project.subtitle}.</p>
          <p className="project-tagline">{project.tagline}</p>

          <div className="project-actions">
            <a
              className="pill pill-solid"
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHubIcon size={16} />
              View source on GitHub
              <span className="pill-arrow" aria-hidden="true">
                <ArrowUpRight size={15} />
              </span>
            </a>
            <Link className="pill pill-ghost" href="/#contact">
              Talk to me about it
            </Link>
          </div>

          <div className="project-meta-row">
            <span>
              Year <b>{project.year}</b>
            </span>
            <span>
              Role <b>{project.role}</b>
            </span>
            <span>
              Built with <b>{project.stack.slice(0, 4).join(", ")}</b>
            </span>
          </div>
        </header>
      </div>

      <div className="wrap project-visual">
        {useMockVisual ? (
          <>
            <ProjectMock project={project} />
            <p className="shot-caption">
              Interface mock-up built in code to illustrate the shipped Flask app. Source code and
              demo details are in the{" "}
              <a href={project.repo} target="_blank" rel="noopener noreferrer" className="link-u">
                GitHub repository
              </a>
              .
            </p>
          </>
        ) : leadImage ? (
          <figure style={{ margin: 0 }}>
            <div className="shot-frame">
              <Image
                src={leadImage.src}
                alt={leadImage.alt}
                width={leadImage.width}
                height={leadImage.height}
                priority
                sizes="(max-width: 1320px) 96vw, 1232px"
                style={{ width: "100%", height: "auto" }}
              />
            </div>
            <figcaption className="shot-caption">{leadImage.caption}</figcaption>
          </figure>
        ) : null}
      </div>

      <div className="wrap">
        <section className="proj-section" aria-labelledby="overview-heading">
          <div className="proj-grid">
            <div>
              <p className="eyebrow-dot">
                <span className="pulse-dot" aria-hidden="true" />
                Overview
              </p>
              <h2 className="display" id="overview-heading" style={{ marginTop: 14 }}>
                What it does
              </h2>
              <p className="side-note">
                The short version: {project.tagline.charAt(0).toLowerCase() + project.tagline.slice(1)}
              </p>
            </div>
            <div>
              <ul className="bullet-list">
                {project.bullets.map((bullet) => (
                  <li key={bullet}>
                    <span className="tick" aria-hidden="true">
                      <CircleCheck size={14} />
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
              {project.note ? (
                <p className="proj-note">
                  <Info size={16} aria-hidden="true" />
                  <span>{project.note}</span>
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <section className="proj-section" aria-labelledby="pipeline-heading">
          <div className="proj-grid">
            <div>
              <p className="eyebrow-dot">
                <span className="pulse-dot" aria-hidden="true" />
                Pipeline
              </p>
              <h2 className="display" id="pipeline-heading" style={{ marginTop: 14 }}>
                How it works
              </h2>
              <p className="side-note">
                Each step is a separate piece of the system, from raw input to the result a person sees.
              </p>
            </div>
            <div className="pipeline">
              {project.pipeline.map((step, stepIndex) => (
                <div className="pipe-step" key={step.label}>
                  <span className="step-n mono">STEP {String(stepIndex + 1).padStart(2, "0")}</span>
                  <h3>{step.label}</h3>
                  <p>{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="proj-section" aria-labelledby="numbers-heading">
          <div className="proj-grid">
            <div>
              <p className="eyebrow-dot">
                <span className="pulse-dot" aria-hidden="true" />
                By the numbers
              </p>
              <h2 className="display" id="numbers-heading" style={{ marginTop: 14 }}>
                At a glance
              </h2>
              <p className="side-note">Key figures from the build, training run and interface.</p>
            </div>
            <div>
              <div className="metric-grid">
                {project.metrics.map((metric) => (
                  <div className="metric" key={metric.label}>
                    <span className="val">
                      <MetricValue metric={metric} />
                    </span>
                    <span className="lbl">{metric.label}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 26 }}>
                <h3
                  className="mono"
                  style={{
                    fontSize: 11.5,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: "var(--dim)",
                    fontWeight: 500,
                    marginBottom: 12,
                  }}
                >
                  Stack &amp; tools
                </h3>
                <div className="chips">
                  {project.stack.map((item) => (
                    <span className="chip" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {galleryImages.length > 0 ? (
          <section className="proj-section" aria-labelledby="gallery-heading">
            <div className="proj-grid">
              <div>
                <p className="eyebrow-dot">
                  <span className="pulse-dot" aria-hidden="true" />
                  Screens
                </p>
                <h2 className="display" id="gallery-heading" style={{ marginTop: 14 }}>
                  Inside the build
                </h2>
                <p className="side-note">More views of the working interface and system design.</p>
              </div>
              <div className="proj-gallery" style={{ marginTop: 0 }}>
                {galleryImages.map((image) => (
                  <figure key={image.src} className={image.wide ? "wide" : undefined}>
                    <div className="shot-frame">
                      <Image
                        src={image.src}
                        alt={image.alt}
                        width={image.width}
                        height={image.height}
                        sizes="(max-width: 900px) 94vw, 560px"
                        style={{ width: "100%", height: "auto" }}
                      />
                    </div>
                    <figcaption className="shot-caption">{image.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <Link
          href={`/projects/${nextProject.slug}`}
          className="next-door"
          style={{ "--next-c": `var(--${nextProject.door})` } as React.CSSProperties}
        >
          <span>
            <small>Next door</small>
            <strong>{nextProject.title}</strong>
            <span className="shot-caption" style={{ display: "block", marginTop: 8 }}>
              {nextProject.tagline}
            </span>
          </span>
          <span className="next-arrow" aria-hidden="true">
            <ArrowRight size={20} />
          </span>
        </Link>
      </div>
    </main>
  );
}
