// Renders admin-entered plain text: blank lines separate paragraphs, lines starting with "-" become bullets.
export default function PlainText({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  let gap = true;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { gap = true; continue; }
    const list = /^[-*•]\s+/.test(line);
    const last = blocks[blocks.length - 1];
    const value = line.replace(/^[-*•]\s+/, "");
    if (!gap && last && last.list === list) last.lines.push(value);
    else blocks.push({ list, lines: [value] });
    gap = false;
  }
  return (
    <>
      {blocks.map((b, i) =>
        b.list ? <ul key={i}>{b.lines.map((l, j) => <li key={j}>{l}</li>)}</ul> : <p key={i}>{b.lines.join(" ")}</p>,
      )}
    </>
  );
}
