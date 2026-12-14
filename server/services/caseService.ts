import type { Brief } from "../../shared/brief.ts";
import type { Case } from "../../shared/case.ts";
import type { CaseRepository } from "../repositories/caseRepository.ts";

// Service layer: the case workflow (handover to designer, creation in SAP) is added here.
export class CaseService {
  constructor(private readonly repository: CaseRepository) {}

  createCase(brief: Brief): Promise<Case> {
    return this.repository.create(brief);
  }
}
