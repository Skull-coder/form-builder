import { publicProcedure, authenticatedProcedure, router } from "../../trpc";
import { generatePath } from "../../utils/path-generator";
import { SubmitFormInputModel, SubmitFormOutputModel, GetSubmissionsInputModel, GetSubmissionsOutputModel } from "./model";
import { submissionService } from "../../services";

const TAGS = ["Submissions"];
const getPath = generatePath("/submissions");

export const submissionRouter = router({
  submitForm: publicProcedure
    .meta({
      openapi: {
        method: "POST",
        path: getPath("/{formId}/submitForm"),
        tags: TAGS,
      },
    })
    .input(SubmitFormInputModel)
    .output(SubmitFormOutputModel)
    .mutation(async ({ input }) => {
      const result = await submissionService.submitForm(input);
      return result;
    }),

  getSubmissions: authenticatedProcedure
    .meta({
      openapi: {
        method: "GET",
        path: getPath("/{formId}/getSubmissions"),
        tags: TAGS,
        protect: true,
      },
    })
    .input(GetSubmissionsInputModel)
    .output(GetSubmissionsOutputModel)
    .query(async ({ input, ctx }) => {
      const result = await submissionService.getFormSubmissions(input, ctx.user.id);
      return result;
    }),
});