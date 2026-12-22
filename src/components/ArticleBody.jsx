import parse, { domToReact, attributesToProps } from "html-react-parser";

// Renders a piece of article HTML. Tables are wrapped so they scroll
// sideways on small screens instead of breaking the layout.
const options = {
  replace(node) {
    if (node.type === "tag" && node.name === "table") {
      return (
        <div className="table-wrap">
          <table>{domToReact(node.children, options)}</table>
        </div>
      );
    }
    // External links open in a new tab; any existing rel (e.g. sponsored) is kept.
    if (node.type === "tag" && node.name === "a" && /^https?:\/\//.test(node.attribs?.href || "")) {
      const rel = [...new Set([...(node.attribs.rel || "").split(/\s+/).filter(Boolean), "noopener", "noreferrer"])].join(" ");
      return (
        <a {...attributesToProps(node.attribs)} target="_blank" rel={rel}>
          {domToReact(node.children, options)}
        </a>
      );
    }
    return undefined;
  },
};

export default function ArticleBody({ html }) {
  return <>{parse(html || "", options)}</>;
}
