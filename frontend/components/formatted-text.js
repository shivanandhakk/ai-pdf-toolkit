// Shows the simple Markdown the AI writes: headings, lists and **bold**.
// Everything is rendered as React text, so document content can never inject HTML.
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    /^\*\*[^*]+\*\*$/.test(part) ? <strong key={i}>{part.slice(2, -2)}</strong> : part
  );
}

export default function FormattedText({ children }) {
  return (
    <div className="space-y-2">
      {(children || "").split("\n").map((line, i) => {
        if (!line.trim()) return null;

        const heading = line.match(/^\s*#{1,6}\s+(.*)$/);
        if (heading) {
          return <p key={i} className="pt-2 font-heading font-semibold first:pt-0">{inline(heading[1])}</p>;
        }

        const item = line.match(/^(\s*)([*+-]|\d+[.)])\s+(.*)$/);
        if (item) {
          return (
            <div key={i} className={`flex gap-2 ${item[1].length > 1 ? "pl-5" : ""}`}>
              <span className="shrink-0">{/\d/.test(item[2]) ? item[2] : "•"}</span>
              <span className="min-w-0">{inline(item[3])}</span>
            </div>
          );
        }

        return <p key={i}>{inline(line)}</p>;
      })}
    </div>
  );
}
