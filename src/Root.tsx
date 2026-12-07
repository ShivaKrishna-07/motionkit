// Every project's compositions. scripts/new.mjs adds a line to each list below for a new project.
import { ShowcaseCompositions } from "./projects/showcase";
import { TemplateCompositions } from "./projects/template";
import { ProdoCompositions } from "./projects/prodo";
import { PrepCompositions } from "./projects/prep";
import { InstantCompositions } from "./projects/instant";
import { AutomailCompositions } from "./projects/automail";
// new projects: imports

export const Root = () => (
  <>
    <ShowcaseCompositions />
    <TemplateCompositions />
    <ProdoCompositions />
    <PrepCompositions />
    <InstantCompositions />
    <AutomailCompositions />
    {/* new projects: compositions */}
  </>
);
