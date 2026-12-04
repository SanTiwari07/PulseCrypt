import { z } from "zod";

export const MAX_MANIFEST_BYTES = 5 * 1024 * 1024; // 5 MB strict ceiling

export const FixtureIdSchema = z.enum([
  "express-legacy",
  "react-workspace",
  "mixed-signals-demo",
]);

export type FixtureId = z.infer<typeof FixtureIdSchema>;

export const ScanRequestSchema = z
  .object({
    fixtureId: FixtureIdSchema.nullable().optional(),
    manifestJson: z.string().max(MAX_MANIFEST_BYTES).optional(),
  })
  .refine(
    (data) => Boolean(data.fixtureId) || (typeof data.manifestJson === "string" && data.manifestJson.trim().length > 0),
    {
      message: "Provide either a valid fixtureId or non-empty manifestJson content.",
    }
  );

export const NpmPackageNameRegex =
  /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

export function isValidNpmPackageName(name: string): boolean {
  return name.length > 0 && name.length <= 214 && NpmPackageNameRegex.test(name);
}

export const DepsDevBatchResponseSchema = z.object({
  responses: z
    .array(
      z.object({
        request: z
          .object({
            versionKey: z
              .object({
                system: z.string().optional(),
                name: z.string().optional(),
                version: z.string().optional(),
              })
              .optional(),
          })
          .optional(),
        version: z
          .object({
            versionKey: z
              .object({
                name: z.string().optional(),
                version: z.string().optional(),
              })
              .optional(),
            publishedAt: z.string().optional(),
            isDeprecated: z.boolean().optional(),
            licenses: z.array(z.string()).optional(),
            links: z
              .array(
                z.object({
                  label: z.string().optional(),
                  url: z.string().optional(),
                })
              )
              .optional(),
            relatedProjects: z
              .array(
                z.object({
                  projectKey: z.object({ id: z.string().optional() }).optional(),
                  relationType: z.string().optional(),
                })
              )
              .optional(),
          })
          .optional(),
      })
    )
    .optional(),
});

export const OsvBatchResponseSchema = z.object({
  results: z
    .array(
      z.object({
        vulns: z
          .array(
            z.object({
              id: z.string(),
              modified: z.string().optional(),
            })
          )
          .optional(),
      })
    )
    .optional(),
});
