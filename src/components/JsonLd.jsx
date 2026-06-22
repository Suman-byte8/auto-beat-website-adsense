import { Helmet } from "react-helmet-async";

/**
 * JsonLd Component - Renders JSON-LD structured data schemas
 * Pass in schema objects and they'll be rendered in the document head
 */

export function JsonLd({ schemas = [] }) {
  // Ensure schemas is an array
  const schemaArray = Array.isArray(schemas) ? schemas : [schemas];
  
  return (
    <>
      {schemaArray.map((schema, index) => (
        schema ? (
          <Helmet key={index}>
            <script type="application/ld+json">
              {JSON.stringify(schema, null, 2)}
            </script>
          </Helmet>
        ) : null
      ))}
    </>
  );
}

export default JsonLd;
