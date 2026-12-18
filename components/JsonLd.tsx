/**
 * Structured data: the same facts the page states in prose, written again in
 * the shape a search engine can read without guessing.
 *
 * It is rendered on the server into the HTML, so it costs the reader nothing —
 * no script is fetched and nothing runs in the browser.
 *
 * The `<` escape matters. JSON is not HTML, so a string containing `</script>`
 * would end the element early and the rest of the data would be parsed as
 * markup. Escaping the angle bracket as \u003c is still valid JSON and can no
 * longer close anything.
 */
export function JsonLd({data}: {data: Record<string, unknown>}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}
    />
  );
}
