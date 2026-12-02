import { SHEET } from "@/components/relay/mock-data";

const usd = (value: number) => value.toLocaleString("en-US");
const signed = (value: number) =>
  `${value > 0 ? "+" : value < 0 ? "-" : ""}${Math.abs(value).toLocaleString("en-US")}`;
const sign = (value: number) => (value < 0 ? "neg" : value > 0 ? "pos" : "flat");

/** Empty rows carry the grid down the page, the way a real sheet does. */
const FILLER_ROWS = 8;

/**
 * The paper stage for a spreadsheet: column letters, a formula bar, a sticky header, zebra rows,
 * tabular numbers, a summary strip, and the sheet tabs.
 */
export function SheetViewer() {
  const { columns, rows, total, summary, tabs } = SHEET;

  return (
    <div className="rs-sheet-stage">
      <div className="rs-sheet">
        <div className="rs-formula">
          <span className="rs-formula-ref">B8</span>
          <span className="rs-formula-fx">fx</span>
          <span className="rs-formula-value">=SUM(B2:B7)</span>
        </div>

        <div className="rs-sheet-scroll">
          <table className="rs-sheet-table">
            <colgroup>
              <col className="rs-col-num" />
              <col className="rs-col-name" />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="rs-sheet-letters">
                <th aria-hidden="true" />
                <th scope="col">A</th>
                <th scope="col">B</th>
                <th scope="col">C</th>
                <th scope="col">D</th>
              </tr>
              <tr className="rs-sheet-head">
                <th aria-hidden="true" className="rs-rownum">
                  1
                </th>
                {columns.map((column, i) => (
                  <th className={i === 0 ? "rs-cell is-text" : "rs-cell is-num"} key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr data-stripe={i % 2 === 1} key={row.id}>
                  <th className="rs-rownum" scope="row">
                    {i + 2}
                  </th>
                  <td className="rs-cell is-text">{row.category}</td>
                  <td className="rs-cell is-num">{usd(row.budget)}</td>
                  <td className="rs-cell is-num">{usd(row.actual)}</td>
                  <td className={`rs-cell is-num is-${sign(row.variance)}`}>
                    {signed(row.variance)}
                  </td>
                </tr>
              ))}
              <tr data-total="true">
                <th className="rs-rownum" scope="row">
                  {rows.length + 2}
                </th>
                <td className="rs-cell is-text">{total.category}</td>
                <td className="rs-cell is-num">{usd(total.budget)}</td>
                <td className="rs-cell is-num">{usd(total.actual)}</td>
                <td className={`rs-cell is-num is-${sign(total.variance)}`}>
                  {signed(total.variance)}
                </td>
              </tr>
              {Array.from({ length: FILLER_ROWS }, (_, i) => (
                <tr aria-hidden="true" className="rs-sheet-filler" key={i}>
                  <th className="rs-rownum">{rows.length + 3 + i}</th>
                  <td />
                  <td />
                  <td />
                  <td />
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rs-sheet-summary">
          {summary.map((item) => (
            <div className="rs-summary-item" key={item.id}>
              <span className="rs-summary-label">{item.label}</span>
              <span className="rs-summary-value" data-sign={item.sign}>
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <div aria-label="Sheets" className="rs-sheet-tabs" role="tablist">
          {tabs.map((tab, i) => (
            <button
              aria-selected={i === 0}
              className="rs-sheet-tab"
              key={tab}
              role="tab"
              type="button"
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
