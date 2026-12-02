import { DOC } from "@/components/relay/mock-data";

export type DocumentContent = {
  title: string;
  subtitle: string;
  paragraphs: readonly string[];
  quote: string;
  figure: string;
  notes: {
    label: string;
    items: readonly string[];
    closing: string;
  };
  footer: { left: string; right: string };
};

/**
 * The paper stage for a document: one 6px page with real margins, a serif title, sans body, one
 * pull quote, a figure, a field-notes section, and a running footer pinned to the page.
 */
export function DocumentViewer({ doc = DOC }: { doc?: DocumentContent }) {
  return (
    <div className="rs-doc-stage">
      <article className="rs-doc-page">
        <div className="rs-doc-body">
          <h2 className="rs-doc-title">{doc.title}</h2>
          <p className="rs-doc-subtitle">{doc.subtitle}</p>

          {doc.paragraphs.map((paragraph) => (
            <p className="rs-doc-para" key={paragraph}>
              {paragraph}
            </p>
          ))}

          <blockquote className="rs-doc-quote">{doc.quote}</blockquote>

          <figure className="rs-doc-figure">
            <div aria-hidden="true" className="rs-doc-figure-box">
              <span>Fig. 1</span>
            </div>
            <figcaption>{doc.figure}</figcaption>
          </figure>

          <section className="rs-doc-notes">
            <p className="rs-doc-notes-label">{doc.notes.label}</p>
            <ul>
              {doc.notes.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="rs-doc-closing">{doc.notes.closing}</p>
          </section>
        </div>

        <footer className="rs-doc-footer">
          <span>{doc.footer.left}</span>
          <span>{doc.footer.right}</span>
        </footer>
      </article>
    </div>
  );
}
