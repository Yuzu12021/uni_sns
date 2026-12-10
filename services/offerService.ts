
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { auth, db } from "../lib/firebase";
import type { Offer } from "../types/offer";

type CreateOfferInput = {
  postId: string;
  recipientId: string;
  message: string;
};

// オファーを送信する
export async function createOffer({
  postId,
  recipientId,
  message,
}: CreateOfferInput): Promise<string> {
  const trimmedMessage = message.trim();

  if (!postId || !recipientId) {
    throw new Error("募集企画と送信先を指定してください。");
  }

  if (trimmedMessage.length > 1000) {
    throw new Error("メッセージは1000文字以内にしてください。");
  }

  const user = auth.currentUser;

  if (!user) {
    throw new Error("ログインが必要です。");
  }

  // Firebase認証トークンを取得
  const token = await user.getIdToken();

  // オファー送信はサーバーAPIに任せる
  const response = await fetch("/api/offers", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      postId,
      recipientId,
      message: trimmedMessage,
    }),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      typeof result?.error === "string"
        ? result.error
        : "オファーの送信に失敗しました。"
    );
  }

  if (typeof result?.offerId !== "string") {
    throw new Error("オファーIDを取得できませんでした。");
  }

  return result.offerId;
}

// 自分宛てのオファーを取得する
export async function getOffersByRecipientId(
  recipientId: string
): Promise<Offer[]> {
  const snapshot = await getDocs(
    query(
      collection(db, "offers"),
      where("recipientId", "==", recipientId)
    )
  );

  return snapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  })) as Offer[];
}

// 自分が送ったオファーを取得する
export async function getOffersByOwnerId(
  ownerId: string
): Promise<Offer[]> {
  const snapshot = await getDocs(
    query(
      collection(db, "offers"),
      where("postOwnerId", "==", ownerId)
    )
  );

  return snapshot.docs.map((item) => ({
    ...item.data(),
    id: item.id,
  })) as Offer[];
}
