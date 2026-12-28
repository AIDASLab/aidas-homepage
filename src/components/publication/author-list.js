'use client';

import { Fragment, useEffect, useState } from 'react';

// Author names are matched against the People page (people.json) and the
// professor (professor.json). Lab members are shown in bold.
// Contribution marks such as * (equal contribution) and ^ (corresponding)
// are ignored when matching.

let labMembersPromise = null;

function stripMarks(name) {
  return String(name || '').replace(/[*^†‡]/g, '').trim().toLowerCase();
}

function loadLabMembers() {
  if (!labMembersPromise) {
    labMembersPromise = Promise.all([
      fetch('/json/people.json').then((res) => res.json()).catch(() => []),
      fetch('/json/professor.json').then((res) => res.json()).catch(() => null),
    ]).then(([people, professor]) => {
      const names = new Set();
      (Array.isArray(people) ? people : []).forEach((person) => {
        if (person?.name) names.add(stripMarks(person.name));
      });
      const professors = Array.isArray(professor) ? professor : [professor];
      professors.forEach((prof) => {
        // "Jaeyoung Do, Ph.D." -> "jaeyoung do"
        if (prof?.name) names.add(stripMarks(String(prof.name).split(',')[0]));
      });
      return names;
    });
  }
  return labMembersPromise;
}

export default function AuthorList({ authors }) {
  const [labMembers, setLabMembers] = useState(null);

  useEffect(() => {
    let active = true;
    loadLabMembers().then((names) => {
      if (active) setLabMembers(names);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!authors) return null;
  if (!Array.isArray(authors)) return <>{authors}</>;

  return (
    <>
      {authors.map((author, idx) => {
        const isMember = labMembers?.has(stripMarks(author));
        return (
          <Fragment key={`${author}-${idx}`}>
            {idx > 0 && ', '}
            {isMember ? <span className="font-semibold text-slate-800">{author}</span> : author}
          </Fragment>
        );
      })}
    </>
  );
}
