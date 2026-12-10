
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    // ① ログインしているユーザーを確認
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "ログインが必要です。" },
        { status: 401 }
      );
    }

    let uid: string;

    try {
      const token = authorization.slice(7);
      const decodedToken = await adminAuth.verifyIdToken(token);
      uid = decodedToken.uid;
    } catch {
      return NextResponse.json(
        { error: "認証情報が無効です。再ログインしてください。" },
        { status: 401 }
      );
    }

    // ② 送信内容を検証
    const body = await request.json().catch(() => null);

    const postId = body?.postId;
    const recipientId = body?.recipientId;
    const message = body?.message;

    if (
      typeof postId !== "string" ||
      !postId.trim() ||
      typeof recipientId !== "string" ||
      !recipientId.trim() ||
      typeof message !== "string"
    ) {
      return NextResponse.json(
        { error: "募集企画・送信先・メッセージを確認してください。" },
        { status: 400 }
      );
    }

    const trimmedMessage = message.trim();

    if (trimmedMessage.length > 1000) {
      return NextResponse.json(
        { error: "メッセージは1000文字以内にしてください。" },
        { status: 400 }
      );
    }

    if (recipientId === uid) {
      return NextResponse.json(
        { error: "自分自身にはオファーできません。" },
        { status: 400 }
      );
    }

    // ③ 同じ企画・同じ学生へのオファーIDを固定
    // 重複オファーを防ぐため、ランダムIDは使わない
    const offerId = `${postId}_${recipientId}`;

    const postRef = adminDb.collection("posts").doc(postId);
    const recipientRef = adminDb.collection("users").doc(recipientId);
    const offerRef = adminDb.collection("offers").doc(offerId);

    // ④ 投稿の確認・重複チェック・保存を一括処理
    await adminDb.runTransaction(async (transaction) => {
      // Firestoreの読み取りはすべて書き込み前に行う
      const postSnapshot = await transaction.get(postRef);
      const recipientSnapshot = await transaction.get(recipientRef);
      const offerSnapshot = await transaction.get(offerRef);

      if (!postSnapshot.exists) {
        throw new Error("POST_NOT_FOUND");
      }

      const post = postSnapshot.data()!;

      // 募集投稿の所有者本人だけが送信できる
      if (post.ownerId !== uid) {
        throw new Error("FORBIDDEN");
      }

      if (!recipientSnapshot.exists) {
        throw new Error("RECIPIENT_NOT_FOUND");
      }

      // 同じ企画から同じ学生への再送信を禁止
      if (offerSnapshot.exists) {
        throw new Error("ALREADY_SENT");
      }

      transaction.create(offerRef, {
        postId,
        postTitle: post.title,
        postOwnerId: uid,
        recipientId,
        message: trimmedMessage,
        status: "pending",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json(
      { success: true, offerId },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "UNKNOWN_ERROR";

    const errorResponses: Record<
      string,
      { status: number; message: string }
    > = {
      POST_NOT_FOUND: {
        status: 404,
        message: "募集企画が見つかりません。",
      },
      RECIPIENT_NOT_FOUND: {
        status: 404,
        message: "送信先の学生が見つかりません。",
      },
      FORBIDDEN: {
        status: 403,
        message: "この募集企画からオファーを送信する権限がありません。",
      },
      ALREADY_SENT: {
        status: 409,
        message: "この学生には、すでに同じ企画からオファーを送信しています。",
      },
    };

    const response = errorResponses[message];

    if (response) {
      return NextResponse.json(
        { error: response.message },
        { status: response.status }
      );
    }

    console.error("オファー送信エラー:", error);

    return NextResponse.json(
      { error: "オファーの送信に失敗しました。" },
      { status: 500 }
    );
  }
}
