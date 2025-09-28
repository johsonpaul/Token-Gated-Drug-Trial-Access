import { describe, it, expect, beforeEach } from "vitest";
import { uintCV, stringUtf8CV } from "@stacks/transactions";

const ERR_NOT_AUTHORIZED = 100;
const ERR_INVALID_TRIAL_ID = 101;
const ERR_INVALID_TOKEN_BALANCE = 102;
const ERR_INVALID_HEALTH_PROFILE = 103;
const ERR_INVALID_PRIORITY_SCORE = 104;
const ERR_TRIAL_FULL = 105;
const ERR_TRIAL_NOT_FOUND = 106;
const ERR_TRIAL_EXPIRED = 107;
const ERR_ALREADY_ENROLLED = 108;
const ERR_INVALID_DEADLINE = 109;
const ERR_INVALID_SLOTS = 110;
const ERR_INVALID_ADMIN = 111;
const ERR_INVALID_STATUS = 112;
const ERR_INVALID_TOKEN_CONTRACT = 113;
const ERR_INVALID_PROFILE_CONTRACT = 114;
const ERR_INVALID_SCORER_CONTRACT = 115;
const ERR_INVALID_ORACLE_CONTRACT = 116;
const ERR_INVALID_AUDIT_CONTRACT = 117;
const ERR_INVALID_GOV_CONTRACT = 118;
const ERR_ENROLLMENT_CLOSED = 119;
const ERR_INSUFFICIENT_SCORE = 120;
const ERR_INVALID_LOCATION = 121;
const ERR_INVALID_AGE = 122;
const ERR_INVALID_GENDER = 123;
const ERR_INVALID_ETHNICITY = 124;
const ERR_TRANSFER_FAILED = 125;
const ERR_VERIFICATION_FAILED = 126;
const ERR_MAX_ENROLLMENTS_EXCEEDED = 127;
const ERR_INVALID_PARAM = 128;

interface Trial {
  slots: number;
  filled: number;
  deadline: number;
  minScore: number;
  status: boolean;
  admin: string;
}

interface Enrollment {
  trialId: number;
  participant: string;
  score: number;
  timestamp: number;
  verified: boolean;
  location: string;
  age: number;
  gender: string;
  ethnicity: string;
}

interface Result<T> {
  ok: boolean;
  value: T;
}

class TrialEnrollmentMock {
  state: {
    nextEnrollmentId: number;
    maxEnrollments: number;
    enrollmentFee: number;
    adminPrincipal: string;
    tokenContract: string;
    profileContract: string;
    scorerContract: string;
    oracleContract: string;
    auditContract: string;
    govContract: string;
    trials: Map<number, Trial>;
    enrollments: Map<number, Enrollment>;
    participantTrials: Map<string, number[]>;
    trialParticipants: Map<number, number[]>;
  } = {
    nextEnrollmentId: 0,
    maxEnrollments: 10000,
    enrollmentFee: 500,
    adminPrincipal: "ST1ADMIN",
    tokenContract: "SP000000000000000000002Q6VF78",
    profileContract: "SP000000000000000000002Q6VF78",
    scorerContract: "SP000000000000000000002Q6VF78",
    oracleContract: "SP000000000000000000002Q6VF78",
    auditContract: "SP000000000000000000002Q6VF78",
    govContract: "SP000000000000000000002Q6VF78",
    trials: new Map(),
    enrollments: new Map(),
    participantTrials: new Map(),
    trialParticipants: new Map(),
  };
  blockHeight: number = 100;
  caller: string = "ST1ADMIN";

  constructor() {
    this.reset();
  }

  reset() {
    this.state = {
      nextEnrollmentId: 0,
      maxEnrollments: 10000,
      enrollmentFee: 500,
      adminPrincipal: "ST1ADMIN",
      tokenContract: "SP000000000000000000002Q6VF78",
      profileContract: "SP000000000000000000002Q6VF78",
      scorerContract: "SP000000000000000000002Q6VF78",
      oracleContract: "SP000000000000000000002Q6VF78",
      auditContract: "SP000000000000000000002Q6VF78",
      govContract: "SP000000000000000000002Q6VF78",
      trials: new Map(),
      enrollments: new Map(),
      participantTrials: new Map(),
      trialParticipants: new Map(),
    };
    this.blockHeight = 100;
    this.caller = "ST1ADMIN";
  }

  getTrial(trialId: number): Trial | undefined {
    return this.state.trials.get(trialId);
  }

  getEnrollment(enrollId: number): Enrollment | undefined {
    return this.state.enrollments.get(enrollId);
  }

  getParticipantTrials(participant: string): number[] | undefined {
    return this.state.participantTrials.get(participant);
  }

  getTrialParticipants(trialId: number): number[] | undefined {
    return this.state.trialParticipants.get(trialId);
  }

  isEnrolled(participant: string, trialId: number): boolean {
    const trials = this.state.participantTrials.get(participant) || [];
    return trials.includes(trialId);
  }

  setAdmin(newAdmin: string): Result<boolean> {
    if (this.caller !== this.state.adminPrincipal) return { ok: false, value: ERR_NOT_AUTHORIZED };
    this.state.adminPrincipal = newAdmin;
    return { ok: true, value: true };
  }

  setTokenContract(contract: string): Result<boolean> {
    if (this.caller !== this.state.adminPrincipal) return { ok: false, value: ERR_NOT_AUTHORIZED };
    this.state.tokenContract = contract;
    return { ok: true, value: true };
  }

  createTrial(slots: number, deadline: number, minScore: number): Result<number> {
    if (this.caller !== this.state.adminPrincipal) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (slots <= 0 || slots > 1000) return { ok: false, value: ERR_INVALID_SLOTS };
    if (deadline <= this.blockHeight) return { ok: false, value: ERR_INVALID_DEADLINE };
    if (minScore > 100) return { ok: false, value: ERR_INVALID_PRIORITY_SCORE };
    const trialId = this.state.nextEnrollmentId + 1;
    this.state.trials.set(trialId, { slots, filled: 0, deadline, minScore, status: true, admin: this.caller });
    return { ok: true, value: trialId };
  }

  enroll(trialId: number, location: string, age: number, gender: string, ethnicity: string): Result<number> {
    const trial = this.state.trials.get(trialId);
    if (!trial) return { ok: false, value: ERR_TRIAL_NOT_FOUND };
    if (this.blockHeight >= trial.deadline) return { ok: false, value: ERR_TRIAL_EXPIRED };
    if (!trial.status) return { ok: false, value: ERR_ENROLLMENT_CLOSED };
    if (trial.filled >= trial.slots) return { ok: false, value: ERR_TRIAL_FULL };
    if (this.isEnrolled(this.caller, trialId)) return { ok: false, value: ERR_ALREADY_ENROLLED };
    if (!location || location.length > 100) return { ok: false, value: ERR_INVALID_LOCATION };
    if (age < 18 || age > 100) return { ok: false, value: ERR_INVALID_AGE };
    if (!["male", "female", "other"].includes(gender)) return { ok: false, value: ERR_INVALID_GENDER };
    if (!ethnicity) return { ok: false, value: ERR_INVALID_ETHNICITY };
    const score = 75;
    if (score < trial.minScore) return { ok: false, value: ERR_INSUFFICIENT_SCORE };
    const enrollId = this.state.nextEnrollmentId;
    this.state.enrollments.set(enrollId, { trialId, participant: this.caller, score, timestamp: this.blockHeight, verified: true, location, age, gender, ethnicity });
    const participantTrials = this.state.participantTrials.get(this.caller) || [];
    this.state.participantTrials.set(this.caller, [...participantTrials, enrollId]);
    const trialParticipants = this.state.trialParticipants.get(trialId) || [];
    this.state.trialParticipants.set(trialId, [...trialParticipants, enrollId]);
    this.state.trials.set(trialId, { ...trial, filled: trial.filled + 1 });
    this.state.nextEnrollmentId++;
    return { ok: true, value: enrollId };
  }

  closeTrial(trialId: number): Result<boolean> {
    const trial = this.state.trials.get(trialId);
    if (!trial) return { ok: false, value: ERR_TRIAL_NOT_FOUND };
    if (this.caller !== trial.admin) return { ok: false, value: ERR_NOT_AUTHORIZED };
    this.state.trials.set(trialId, { ...trial, status: false });
    return { ok: true, value: true };
  }

  getEnrollmentCount(): Result<number> {
    return { ok: true, value: this.state.nextEnrollmentId };
  }
}

describe("TrialEnrollment", () => {
  let contract: TrialEnrollmentMock;

  beforeEach(() => {
    contract = new TrialEnrollmentMock();
    contract.reset();
  });

  it("creates a trial successfully", () => {
    const result = contract.createTrial(50, 200, 60);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(1);
    const trial = contract.getTrial(1);
    expect(trial?.slots).toBe(50);
    expect(trial?.filled).toBe(0);
    expect(trial?.deadline).toBe(200);
    expect(trial?.minScore).toBe(60);
    expect(trial?.status).toBe(true);
    expect(trial?.admin).toBe("ST1ADMIN");
  });

  it("enrolls a participant successfully", () => {
    contract.createTrial(50, 200, 60);
    const result = contract.enroll(1, "CityA", 30, "male", "Caucasian");
    expect(result.ok).toBe(true);
    expect(result.value).toBe(0);
    const enrollment = contract.getEnrollment(0);
    expect(enrollment?.trialId).toBe(1);
    expect(enrollment?.participant).toBe("ST1ADMIN");
    expect(enrollment?.score).toBe(75);
    expect(enrollment?.verified).toBe(true);
    expect(enrollment?.location).toBe("CityA");
    expect(enrollment?.age).toBe(30);
    expect(enrollment?.gender).toBe("male");
    expect(enrollment?.ethnicity).toBe("Caucasian");
    const trial = contract.getTrial(1);
    expect(trial?.filled).toBe(1);
  });

  it("rejects enrollment for full trial", () => {
    contract.createTrial(1, 200, 60);
    contract.enroll(1, "CityA", 30, "male", "Caucasian");
    const result = contract.enroll(1, "CityB", 40, "female", "Asian");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_TRIAL_FULL);
  });

  it("closes a trial successfully", () => {
    contract.createTrial(50, 200, 60);
    const result = contract.closeTrial(1);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    const trial = contract.getTrial(1);
    expect(trial?.status).toBe(false);
  });

  it("rejects close by non-admin", () => {
    contract.createTrial(50, 200, 60);
    contract.caller = "ST2USER";
    const result = contract.closeTrial(1);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_NOT_AUTHORIZED);
  });

  it("sets admin successfully", () => {
    const result = contract.setAdmin("ST2NEWADMIN");
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.adminPrincipal).toBe("ST2NEWADMIN");
  });

  it("rejects set admin by non-admin", () => {
    contract.caller = "ST2USER";
    const result = contract.setAdmin("ST3NEW");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_NOT_AUTHORIZED);
  });

  it("returns correct enrollment count", () => {
    contract.createTrial(50, 200, 60);
    contract.enroll(1, "CityA", 30, "male", "Caucasian");
    contract.enroll(1, "CityB", 40, "female", "Asian");
    const result = contract.getEnrollmentCount();
    expect(result.ok).toBe(true);
    expect(result.value).toBe(2);
  });

  it("rejects invalid age", () => {
    contract.createTrial(50, 200, 60);
    const result = contract.enroll(1, "CityA", 17, "male", "Caucasian");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_AGE);
  });

  it("rejects invalid gender", () => {
    contract.createTrial(50, 200, 60);
    const result = contract.enroll(1, "CityA", 30, "invalid", "Caucasian");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_GENDER);
  });

  it("rejects insufficient score", () => {
    contract.createTrial(50, 200, 80);
    const result = contract.enroll(1, "CityA", 30, "male", "Caucasian");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INSUFFICIENT_SCORE);
  });
});