import { z } from "zod";

export const SubmitFormInputModel = z.object({
  formId: z.string().describe("id of the form — comes from URL path param"),
  response: z
    .array(
      z.object({
        fieldId: z.string().describe("id of the field to submit"),
        labelKey: z.string().describe("label key for identifying field"),
        value: z.string().describe("value of field"),
      })
    )
    .describe("array of field responses"),
});

export const SubmitFormOutputModel = z.object({
  submissionId: z.string().describe("id of the created submission"),
});

export type SubmitFormInput = z.infer<typeof SubmitFormInputModel>;
export type SubmitFormOutput = z.infer<typeof SubmitFormOutputModel>;

export const GetSubmissionsInputModel = z.object({
  formId: z.string().describe("id of the form"),
});

export const GetSubmissionsOutputModel = z.object({
  fields: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        labelKey: z.string(),
        type: z.string(),
        index: z.number(),
      })
    )
    .describe("form fields sorted by index"),
  submissions: z
    .array(
      z.object({
        id: z.string(),
        createdAt: z.date(),
        responses: z
          .array(
            z.object({
              fieldId: z.string(),
              labelKey: z.string(),
              value: z.string(),
            })
          )
          .describe("responses for this submission"),
      })
    )
    .describe("all submissions for the form"),
});

export type GetSubmissionsInput = z.infer<typeof GetSubmissionsInputModel>;
export type GetSubmissionsOutput = z.infer<typeof GetSubmissionsOutputModel>;