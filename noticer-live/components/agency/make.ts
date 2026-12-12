// The "one step" for Make: a scenario blueprint with one HTTP "Make a request" module that sends
// the run's claim to Noticer. Import it in Make (scenario editor, More, Import blueprint), then
// copy the module to the end of the client scenario, or rebuild it there with the same fields.
//
// Like the n8n step it sends counts and ids only, and an "Ignore" error handler means Noticer
// being unreachable never stops the client scenario.

import type { StepOptions } from "./n8n";

const NOTE =
  "Noticer proof step. Put this module at the end of a client scenario. " +
  "It sends counts and ids only: the client label, the scenario name and how many items the run produced. " +
  "If the scenario handles several items in one run, put an Array aggregator before this module and map count to length(array). " +
  "Optional fields: record_id, target_url with target_contains, expected_min, expected_max. " +
  "If Noticer is unreachable, the Ignore handler lets the scenario finish.";

export function makeBlueprint(o: StepOptions = {}) {
  const site = (o.site ?? "https://noticer-live.vercel.app").replace(/\/+$/, "");
  const body = JSON.stringify(
    {
      client: o.client ?? "Client name",
      workflow: "Scenario name",
      count: 1,
      expected_every_minutes: o.everyMinutes ?? 60,
    },
    null,
    2,
  );
  return {
    name: "Noticer: prove this run worked",
    flow: [
      {
        id: 1,
        module: "http:ActionSendData",
        version: 3,
        parameters: { handleErrors: true, useNewZLibDeCompress: true },
        mapper: {
          ca: "",
          qs: [],
          url: `${site}/api/v1/claims`,
          data: body,
          gzip: true,
          method: "post",
          headers: [{ name: "Authorization", value: `Bearer ${o.key ?? "nk_PASTE_YOUR_KEY_HERE"}` }],
          timeout: "60",
          useMtls: false,
          authPass: "",
          authUser: "",
          bodyType: "raw",
          contentType: "application/json",
          serializeUrl: false,
          shareCookies: false,
          parseResponse: true,
          followRedirect: true,
          useQuerystring: false,
          followAllRedirects: false,
          rejectUnauthorized: true,
        },
        metadata: {
          designer: { x: 0, y: 0, name: "Noticer: prove this run" },
          restore: {
            expect: {
              qs: { mode: "chose" },
              method: { mode: "chose", label: "POST" },
              headers: { mode: "chose", items: [null] },
              bodyType: { label: "Raw" },
              contentType: { label: "JSON (application/json)" },
            },
          },
        },
        onerror: [{ id: 2, module: "builtin:Ignore", version: 1, metadata: { designer: { x: 300, y: 150 } } }],
      },
    ],
    metadata: {
      instant: false,
      version: 1,
      scenario: {
        roundtrips: 1,
        maxErrors: 3,
        autoCommit: true,
        autoCommitTriggerLast: true,
        sequential: false,
        slots: null,
        confidential: false,
        dataloss: false,
        dlq: false,
        freshVariables: false,
      },
      designer: { orphans: [], notes: [{ id: 1, text: NOTE, filter: false }] },
      notes: [],
    },
  };
}
