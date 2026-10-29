import { BadRequestException } from "@nestjs/common"

import { SubmissionStatus } from "../src/generated/prisma/client"
import {
  assertAdminTransition,
  assertNoteRequirement
} from "../src/modules/submissions/submission-state-machine"

describe("submission state machine", () => {
  it("allows the documented admin transitions", () => {
    expect(() =>
      assertAdminTransition(
        SubmissionStatus.AWAITING_REVIEW,
        SubmissionStatus.IN_REVIEW
      )
    ).not.toThrow()

    expect(() =>
      assertAdminTransition(
        SubmissionStatus.IN_REVIEW,
        SubmissionStatus.APPROVED
      )
    ).not.toThrow()

    expect(() =>
      assertAdminTransition(
        SubmissionStatus.IN_REVIEW,
        SubmissionStatus.ACTION_REQUIRED
      )
    ).not.toThrow()

    expect(() =>
      assertAdminTransition(
        SubmissionStatus.RESUBMITTED,
        SubmissionStatus.IN_REVIEW
      )
    ).not.toThrow()

    expect(() =>
      assertAdminTransition(
        SubmissionStatus.RESUBMITTED,
        SubmissionStatus.REJECTED
      )
    ).not.toThrow()
  })

  it("rejects invalid admin transitions", () => {
    expect(() =>
      assertAdminTransition(SubmissionStatus.DRAFT, SubmissionStatus.APPROVED)
    ).toThrow(BadRequestException)

    expect(() =>
      assertAdminTransition(
        SubmissionStatus.APPROVED,
        SubmissionStatus.REJECTED
      )
    ).toThrow(BadRequestException)
  })

  it("requires a note for revision and rejection", () => {
    expect(() =>
      assertNoteRequirement(SubmissionStatus.ACTION_REQUIRED, "")
    ).toThrow(BadRequestException)

    expect(() =>
      assertNoteRequirement(SubmissionStatus.REJECTED, "   ")
    ).toThrow(BadRequestException)

    expect(() =>
      assertNoteRequirement(SubmissionStatus.REJECTED, "Tidak sesuai")
    ).not.toThrow()
  })
})
