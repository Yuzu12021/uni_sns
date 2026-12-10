
import type { Timestamp } from "firebase/firestore";

export type OfferStatus =
  | "pending"
  | "accepted"
  | "rejected";

export type Offer = {
  id: string;

  // オファー対象の募集企画
  postId: string;
  postTitle: string;

  // オファーを送る企画者
  postOwnerId: string;

  // オファーを受け取る学生
  recipientId: string;

  // オファーの状態
  status: OfferStatus;

  // 任意のメッセージ
  message: string;

  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};
