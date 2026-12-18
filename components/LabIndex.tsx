"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";
import { type CourseModule } from "@/lib/course";
export function LabIndex({ modules }: { modules: CourseModule[] }) {
  const [code, set] = useState("PI-E");
  return (
    <div className="shell study">
      <h1>Labs</h1>
      <p className="lede">
        Change a parameter, inspect the response and test a prediction.
      </p>
      <Link className="text-link mb-6" href="/labs/textbooks">
        Explore textbook labs by chapter →
      </Link>
      <div className="banner">
        <div>
          <span className="eyebrow">Master Lab</span>
          <h2>Real-world PID</h2>
          <p>
            Compare controllers on the same machine with delay, noise and
            actuator limits.
          </p>
        </div>
        <Link className="btn" href="/labs/real-world-pid">
          Open Master Lab
          <ArrowRight size={17} />
        </Link>
      </div>
      <div className="between mt-8">
        <h2>Lesson simulators</h2>
        <select
          style={{ width: "auto", maxWidth: "100%" }}
          aria-label="Module"
          value={code}
          onChange={(e) => set(e.target.value)}
        >
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.id} · {m.title}
            </option>
          ))}
        </select>
      </div>
      <div className="tiles">
        {modules
          .find((m) => m.id === code)
          ?.lessons.map((l) => (
            <Link
              className="surface row"
              key={l.id}
              href={"/labs/explore/" + l.id}
            >
              <FlaskConical className="blue" />
              {l.title}
              <ArrowRight />
            </Link>
          ))}
      </div>
    </div>
  );
}
