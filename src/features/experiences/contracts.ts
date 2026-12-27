// Frontend integration ports only. No fetch implementation, endpoint, alternate
// SQL schema, authentication authority or permission grant is introduced.
import type { PassportRecords } from "./passport";
import type { LearningAttempt as DailyAttempt } from "./challenge-v41";
import type { GroupDraft } from "./together";
export type ExperienceResult<T> =
  | { status: "ready"; data: T }
  | { status: "unavailable" | "unauthorized" | "error"; message: string };
export type DistrictVisit = {
  district: string;
  source: "self-recorded" | "future-agency-verified";
  date?: string;
};
export type PassportAchievement = {
  id: string;
  value: number;
  target: number;
  earned: boolean;
  requirement: string;
};
export type Reward = {
  id: string;
  category:
    "digital" | "agency-voucher" | "hotel" | "merchandise" | "experience";
  availability: "future-unconfirmed";
  redeemable: false;
};
export type PointsHistoryEntry = {
  id: string;
  day: string;
  correct: number;
  points: number;
};
export type GroupJoinRequest = {
  tripId: string;
  state: "unavailable" | "pending" | "accepted" | "declined" | "withdrawn";
  source: "local-demonstration";
};
export type TravelerDashboardSummary = {
  districts: number;
  provinces: number;
  memories: number;
  localGp: number;
  privateDrafts: number;
  accountSynced: false;
};
export interface FuturePassportAccess {
  readOwn(): Promise<ExperienceResult<PassportRecords>>;
}
export interface FutureChallengeAccess {
  readOwnAttempts(): Promise<ExperienceResult<readonly DailyAttempt[]>>;
}
export interface FutureTogetherAccess {
  readOwnDrafts(): Promise<ExperienceResult<readonly GroupDraft[]>>;
}
