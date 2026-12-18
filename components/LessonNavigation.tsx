"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  List,
  type LucideIcon,
} from "lucide-react";
import { route, type CourseModule, type Summary } from "@/lib/course";
import { useStudy } from "./progress";

type MenuId = "module-links" | "lesson-links";
type Section = { id: string; short: string; name: string };

export function LessonNavigation({
  sections,
  course,
  lessonId,
  quiz,
  review,
}: {
  sections: Section[];
  course: CourseModule;
  lessonId: string;
  quiz: string;
  review: Summary[];
}) {
  const { done } = useStudy();
  const [current, setCurrent] = useState(sections[0].id);
  const [expanded, setExpanded] = useState<MenuId | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const outline = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const active = sections.find((s) => s.id === current) ?? sections[0];

  useEffect(() => {
    const targets = sections
      .map((s) => document.getElementById(s.id))
      .filter((el) => el !== null);
    const update = () => {
      // A route change can detach the panel before the scroll listener is removed.
      if (!panel.current || !outline.current || !targets.length) return;
      // On small screens the sticky toolbar replaces both sidebars.
      const top =
        (panel.current.offsetHeight
          ? panel.current.getBoundingClientRect().bottom
          : outline.current.getBoundingClientRect().top) + 24;
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 1;
      const section = atBottom
        ? targets.at(-1)
        : targets.findLast((el) => el.getBoundingClientRect().top <= top);
      setCurrent((section ?? targets[0]).id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  useEffect(() => {
    // Scroll only the menu, so opening a lesson never shifts the reading position.
    const revealActiveLinks = () => {
      panel.current?.querySelectorAll("aside").forEach((menu) => {
        if (!menu.clientHeight || menu.scrollHeight <= menu.clientHeight)
          return;
        const link = menu
          .querySelector("[aria-current]")
          ?.getBoundingClientRect();
        if (!link) return;
        const bounds = menu.getBoundingClientRect();
        if (link.top < bounds.top || link.bottom > bounds.bottom) {
          menu.scrollTop +=
            link.top - bounds.top - (bounds.height - link.height) / 2;
        }
      });
    };
    revealActiveLinks();
    window.addEventListener("resize", revealActiveLinks);
    return () => window.removeEventListener("resize", revealActiveLinks);
  }, [active.id, lessonId, expanded]);

  useEffect(() => {
    if (!expanded) return;
    const closeOutside = (event: Event) => {
      if (!panel.current?.contains(event.target as Node)) setExpanded(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [expanded]);

  function menuButton(id: MenuId, label: string, Icon: LucideIcon) {
    return (
      <button
        type="button"
        className="lesson-nav-toggle"
        aria-expanded={expanded === id}
        aria-controls={id}
        onClick={(event) => {
          toggle.current = event.currentTarget;
          setExpanded(expanded === id ? null : id);
        }}
      >
        <Icon size={17} aria-hidden="true" />
        {label}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      ref={panel}
      className="lesson-nav"
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          setExpanded(null);
          toggle.current?.focus();
        }
      }}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) setExpanded(null);
      }}
    >
      {menuButton("module-links", "Sections", BookOpen)}
      <aside
        id="module-links"
        className="lesson-nav-panel"
        aria-label="Course navigation"
      >
        <nav aria-label="Module lessons">
          <h2>
            <Link href={"/course/" + course.id}>
              {course.title}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </h2>
          {course.lessons.map((lesson) => (
            <Link
              key={lesson.id}
              className="lesson-nav-link"
              href={route(lesson)}
              prefetch={false}
              aria-current={lesson.id === lessonId ? "page" : undefined}
            >
              <span>{String(lesson.order).padStart(2, "0")}</span>
              {lesson.title}
              {done.includes(lesson.id) && (
                <Check size={15} aria-label="Completed" />
              )}
            </Link>
          ))}
          <Link className="lesson-nav-quiz" href={quiz}>
            Module quiz · {course.lessons.length} questions{" "}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </nav>
      </aside>
      {menuButton("lesson-links", "In this lesson", List)}
      <aside
        id="lesson-links"
        ref={outline}
        className="lesson-nav-panel"
        aria-label="Lesson navigation"
      >
        <nav aria-label="Lesson sections">
          <h2>
            <List size={17} aria-hidden="true" /> In this lesson
          </h2>
          {sections.map((section, i) => (
            <a
              key={section.id}
              className="lesson-nav-link"
              href={"#" + section.id}
              title={section.name}
              aria-current={active.id === section.id ? "location" : undefined}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {section.short}
            </a>
          ))}
        </nav>
        {review.length > 0 && (
          <nav aria-label="Review prerequisites">
            <details className="review-links">
              <summary>Review prerequisites</summary>
              {review.map((topic) => (
                <Link
                  key={topic.id}
                  href={route(topic)}
                  className="lesson-nav-link"
                  prefetch={false}
                >
                  {topic.title}
                </Link>
              ))}
              <Link className="lesson-nav-quiz" href="/course/F-0">
                All prerequisites <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </details>
          </nav>
        )}
      </aside>
    </div>
  );
}
