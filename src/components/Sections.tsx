import type { Section } from "@/content/checklist";

/** The body of a checklist step or guide. */
export default function Sections({ sections }: { sections: Section[] }) {
  return sections.map((sec) => (
    <section key={sec.heading}>
      <h2>{sec.heading}</h2>
      {sec.table && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>{sec.table.head.map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {sec.table.rows.map((r, i) => (
                <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {sec.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}
      {sec.bullets && (
        <ul>
          {sec.bullets.map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      )}
    </section>
  ));
}
