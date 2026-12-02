import { DOC } from "@/components/relay/mock-data";

export type DocumentContent = {
  title: string;
  subtitle: string;
  paragraphs: readonly string[];
  quote: string;
  figure: string;
  footer: { left: string; right: string };
};

/**
 * The paper stage for a document: one 6px page with real margins, a serif title, sans body, one
 * pull quote, a figure placeholder, and a running footer.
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
        </div>

        <footer className="rs-doc-footer">
          <span>{doc.footer.left}</span>
          <span>{doc.footer.right}</span>
        </footer>
      </article>
    </div>
  );
}
