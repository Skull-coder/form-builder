import { submitFormInput, getFormSubmissionsInput, type SubmitFormInput, type GetFormSubmissionsInput } from "./model";
import { db, eq, inArray } from "@repo/database";
import { submissionsTable } from "@repo/database/models/submission";
import { submissionResponsesTable } from "@repo/database/models/submission_responses";
import { formFieldsTable } from "@repo/database/models/form-field";
import { formsTable } from "@repo/database/models/form";

class SubmissionService {
  public async submitForm(payload: SubmitFormInput) {
    const { formId, response } = await submitFormInput.parseAsync(payload);

    return db.transaction(async (tx) => {
      const allFields = await tx
        .select({
          id: formFieldsTable.id,
          labelKey: formFieldsTable.labelKey,
          isRequired: formFieldsTable.isRequired,
          type: formFieldsTable.type,
        })
        .from(formFieldsTable)
        .where(eq(formFieldsTable.formId, formId));

      if (allFields.length === 0) {
        throw new Error("Form not found");
      }

      const fieldMap = new Map(
        allFields.map((field) => [field.id, field]),
      );

      const submittedFieldIds = new Set<string>();

      for (const r of response) {
        const field = fieldMap.get(r.fieldId);

        if (!field) {
          throw new Error(
            `Field ${r.fieldId} does not belong to form ${formId}`,
          );
        }

        if (submittedFieldIds.has(r.fieldId)) {
          throw new Error(`Duplicate response for field ${r.fieldId}`);
        }

        submittedFieldIds.add(r.fieldId);

        if (field.labelKey !== r.labelKey) {
          throw new Error(
            `Label key mismatch for field ${r.fieldId}`,
          );
        }

        if (
          field.isRequired &&
          (r.value === null ||
            r.value === undefined ||
            (typeof r.value === "string" &&
              r.value.trim().length === 0))
        ) {
          throw new Error(
            `${field.labelKey} is required`,
          );
        }

        // validateFieldValue(field.type, r.value);
      }

      const missingRequiredFields = allFields
        .filter(
          (field) =>
            field.isRequired &&
            !submittedFieldIds.has(field.id),
        )
        .map((field) => field.labelKey);

      if (missingRequiredFields.length > 0) {
        throw new Error(
          `Missing required fields: ${missingRequiredFields.join(", ")}`,
        );
      }

      const [submission] = await tx
        .insert(submissionsTable)
        .values({
          formId,
        })
        .returning({
          submissionId: submissionsTable.id,
        });

      if (!submission?.submissionId) {
        throw new Error("Failed to create submission");
      }

      await tx.insert(submissionResponsesTable).values(
        response.map((r) => ({
          submissionId: submission.submissionId,
          fieldId: r.fieldId,
          labelKey: r.labelKey,
          value: r.value,
        })),
      );

      return {
        submissionId: submission.submissionId,
      };
    });
  }

  public async getFormSubmissions(payload: GetFormSubmissionsInput, userId: string) {
    const { formId } = await getFormSubmissionsInput.parseAsync(payload);

    // Verify form ownership
    const form = await db
      .select({ createdBy: formsTable.createdBy })
      .from(formsTable)
      .where(eq(formsTable.id, formId));

    if (!form || !form[0] || form[0].createdBy !== userId) {
      throw new Error("Form not found or unauthorized");
    }

    // Get fields sorted by index
    const fields = await db
      .select({
        id: formFieldsTable.id,
        label: formFieldsTable.label,
        labelKey: formFieldsTable.labelKey,
        type: formFieldsTable.type,
        index: formFieldsTable.index,
      })
      .from(formFieldsTable)
      .where(eq(formFieldsTable.formId, formId))
      .orderBy(formFieldsTable.index);

    // Get all submissions for this form
    const submissions = await db
      .select({
        id: submissionsTable.id,
        createdAt: submissionsTable.createdAt,
      })
      .from(submissionsTable)
      .where(eq(submissionsTable.formId, formId))
      .orderBy(submissionsTable.createdAt);

    // Get all responses for these submissions
    const submissionIds = submissions.map((s) => s.id);

    let allResponses: Array<{
      id: string;
      submissionId: string;
      fieldId: string;
      labelKey: string;
      value: string;
    }> = [];

    if (submissionIds.length > 0) {
      allResponses = await db
        .select({
          id: submissionResponsesTable.id,
          submissionId: submissionResponsesTable.submissionId,
          fieldId: submissionResponsesTable.fieldId,
          labelKey: submissionResponsesTable.labelKey,
          value: submissionResponsesTable.value,
        })
        .from(submissionResponsesTable)
        .where(inArray(submissionResponsesTable.submissionId, submissionIds));
    }

    // Group responses by submission
    const responsesBySubmission = new Map<string, Array<{
      fieldId: string;
      labelKey: string;
      value: string;
    }>>();

    for (const r of allResponses) {
      const list = responsesBySubmission.get(r.submissionId);
      if (list) {
        list.push({
          fieldId: r.fieldId,
          labelKey: r.labelKey,
          value: r.value,
        });
      } else {
        responsesBySubmission.set(r.submissionId, [{
          fieldId: r.fieldId,
          labelKey: r.labelKey,
          value: r.value,
        }]);
      }
    }

    return {
      fields,
      submissions: submissions.map((s) => ({
        id: s.id,
        createdAt: s.createdAt,
        responses: responsesBySubmission.get(s.id) ?? [],
      })),
    };
  }
}

export default SubmissionService;