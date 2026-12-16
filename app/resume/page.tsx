import type { Metadata } from "next";
import Link from "next/link";
import { education, jobs, person, projects, skills, summary } from "@/lib/resume";
import { PrintButton } from "./PrintButton";
import "./resume.css";

export const metadata: Metadata = { title: "Benjamin Sadick, résumé" };

export default function Resume() {
  // Set only in .env.local, so the PDF has a phone number and the public site doesn't.
  const phone = process.env.RESUME_PHONE;
  return (
    <main className="resume">
      <div className="toolbar">
        <Link href="/">Back to the map</Link>
        <PrintButton />
      </div>
      <h1>{person.name}</h1>
      <p className="role">{person.role}</p>
      <p>
        {phone && <>{phone} | </>}
        <a href={`mailto:${person.email}`}>{person.email}</a> |{" "}
        <a href={`https://${person.linkedin}`}>{person.linkedin}</a>
      </p>

      <h2>Summary</h2>
      <p>{summary}</p>

      <h2>Skills</h2>
      <ul>{skills.map((s) => <li key={s.label}><strong>{s.label}:</strong> {s.items}</li>)}</ul>

      <h2>Experience</h2>
      {jobs.map((job) => (
        <section key={job.org}>
          <h3><strong>{job.title}</strong>, {job.org}, {job.where} | {job.dates}</h3>
          {job.note && <p className="job-note">{job.note}</p>}
          <ul>{job.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
        </section>
      ))}

      <h2>Projects and community</h2>
      <ul>
        {projects.map((p) => (
          <li key={p.name}><strong>{p.name}</strong>{p.text.startsWith("(") ? " " : ", "}{p.text}</li>
        ))}
      </ul>

      <h2>Education and certifications</h2>
      <ul>{education.map((e) => <li key={e.name}><strong>{e.name}</strong>, {e.text}</li>)}</ul>
    </main>
  );
}
