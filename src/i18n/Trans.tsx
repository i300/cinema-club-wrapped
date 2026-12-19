import { cloneElement, Fragment } from "react";
import type { ReactElement, ReactNode } from "react";
import { interpolate, template, type TKey, type TVars } from ".";

interface TransProps {
  /** Translation key whose text may contain `<tag>…</tag>` markup. */
  k: TKey;
  vars?: TVars;
  /**
   * Element to render for each tag name. The tag's text becomes its children,
   * e.g. `{ hl: <span className="text-white" /> }` for `<hl>…</hl>`.
   */
  components: Record<string, ReactElement<{ children?: ReactNode }>>;
}

const TAG = /<(\w+)>([\s\S]*?)<\/\1>/g;

/**
 * Translated text with inline elements. Tags are matched before values are
 * interpolated, so a movie title containing "<" can never inject markup.
 */
const Trans = ({ k, vars = {}, components }: TransProps) => {
  const text = template(k, vars) ?? k;
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TAG)) {
    const [whole, name, inner] = match;
    if (match.index > last) {
      parts.push(interpolate(text.slice(last, match.index), vars));
    }
    const element = components[name];
    const content = interpolate(inner, vars);
    parts.push(
      element ? (
        cloneElement(element, { key: parts.length }, content)
      ) : (
        <Fragment key={parts.length}>{content}</Fragment>
      )
    );
    last = match.index + whole.length;
  }
  if (last < text.length) parts.push(interpolate(text.slice(last), vars));
  return <>{parts}</>;
};

export default Trans;
