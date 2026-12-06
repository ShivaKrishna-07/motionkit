// Every project's compositions. scripts/new.mjs adds a line to each list below for a new project.
import { ShowcaseCompositions } from "./projects/showcase";
import { TemplateCompositions } from "./projects/template";
import { ProdoCompositions } from "./projects/prodo";
// new projects: imports

export const Root = () => (
  <>
    <ShowcaseCompositions />
    <TemplateCompositions />
    <ProdoCompositions />
    {/* new projects: compositions */}
  </>
);
