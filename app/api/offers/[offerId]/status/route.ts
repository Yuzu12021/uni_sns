
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    offerId: string;
  }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // ① ログイン本人を確認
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

    // ② リクエストを検証
    const { offerId } = await params;
    const body = await request.json().catch(() => null);
    const status = body?.status;

    if (status !== "accepted" && status !== "rejected") {
      return NextResponse.json(
        { error: "無効なステータスです。" },
        { status: 400 }
      );
    }

    if (!offerId) {
      return NextResponse.json(
        { error: "オファーIDが必要です。" },
        { status: 400 }
      );
    }

    const offerRef = adminDb.collection("offers").doc(offerId);

    // ③ オファー更新とチャット参加を一括処理
    await adminDb.runTransaction(async (transaction) => {
      const offerSnapshot = await transaction.get(offerRef);

      if (!offerSnapshot.exists) {
        throw new Error("OFFER_NOT_FOUND");
      }

      const offer = offerSnapshot.data()!;

      // オファーの受信者本人だけが操作できる
      if (offer.recipientId !== uid) {
        throw new Error("FORBIDDEN");
      }

      // 二重承認・二重辞退を禁止
      if (offer.status !== "pending") {
        throw new Error("ALREADY_PROCESSED");
      }

      // 募集投稿の存在と所有者を確認
      const postRef = adminDb
        .collection("posts")
        .doc(offer.postId);

      const postSnapshot = await transaction.get(postRef);

      if (!postSnapshot.exists) {
        throw new Error("POST_NOT_FOUND");
      }

      const post = postSnapshot.data()!;

      if (
        post.ownerId !== offer.postOwnerId ||
        post.ownerId === uid
      ) {
        throw new Error("INVALID_OFFER");
      }

      // トランザクションでは書き込み前に読み取りを済ませる
      const chatRef = adminDb
        .collection("chats")
        .doc(offer.postId);

      const chatSnapshot =
        status === "accepted"
          ? await transaction.get(chatRef)
          : null;

      // オファーの状態を変更
      transaction.update(offerRef, {
        status,
        updatedAt: FieldValue.serverTimestamp(),
      });

      // 辞退ならチャットには参加させない
      if (status === "rejected") {
        return;
      }

      // 承認なら既存のプロジェクトチャットに参加
      if (chatSnapshot?.exists) {
        const chat = chatSnapshot.data()!;

        // 別企画のチャットを誤って更新しない
        if (
          chat.postId !== offer.postId ||
          chat.ownerId !== post.ownerId
        ) {
          throw new Error("INVALID_CHAT");
        }

        transaction.update(chatRef, {
          memberIds: FieldValue.arrayUnion(
            post.ownerId,
            uid
          ),
          updatedAt: FieldValue.serverTimestamp(),
        });
      } else {
        transaction.create(chatRef, {
          postId: offer.postId,
          postTitle: post.title,
          ownerId: post.ownerId,
          memberIds: [post.ownerId, uid],
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "UNKNOWN_ERROR";

    const knownErrors: Record<
      string,
      { status: number; message: string }
    > = {
      OFFER_NOT_FOUND: {
        status: 404,
        message: "オファーが見つかりません。",
      },
      FORBIDDEN: {
        status: 403,
        message: "このオファーを操作する権限がありません。",
      },
      ALREADY_PROCESSED: {
        status: 409,
        message: "このオファーはすでに処理されています。",
      },
      POST_NOT_FOUND: {
        status: 404,
        message: "募集投稿が見つかりません。",
      },
      INVALID_OFFER: {
        status: 409,
        message: "オファーと募集投稿の情報が一致しません。",
      },
      INVALID_CHAT: {
        status: 409,
        message: "チャット情報に不整合があります。",
      },
    };

    const knownError = knownErrors[message];

    if (knownError) {
      return NextResponse.json(
        { error: knownError.message },
        { status: knownError.status }
      );
    }

    console.error("オファー処理エラー:", error);

    return NextResponse.json(
      { error: "オファーの処理に失敗しました。" },
      { status: 500 }
    );
  }
}
