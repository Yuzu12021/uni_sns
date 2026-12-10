
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    applicationId: string;
  }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // ① 認証トークンを確認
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

    // ② リクエストを確認
    const { applicationId } = await params;

    const body = await request.json().catch(() => null);
    const status = body?.status;

    if (status !== "accepted" && status !== "rejected") {
      return NextResponse.json(
        { error: "無効なステータスです。" },
        { status: 400 }
      );
    }

    const applicationRef = adminDb
      .collection("applications")
      .doc(applicationId);

    // ③ 応募承認とチャット参加を一括処理
    await adminDb.runTransaction(async (transaction) => {
      // 最初に必要なデータをすべて読み取る
      const applicationSnapshot =
        await transaction.get(applicationRef);

      if (!applicationSnapshot.exists) {
        throw new Error("APPLICATION_NOT_FOUND");
      }

      const application = applicationSnapshot.data()!;

      const postRef = adminDb
        .collection("posts")
        .doc(application.postId);

      const postSnapshot = await transaction.get(postRef);

      if (!postSnapshot.exists) {
        throw new Error("POST_NOT_FOUND");
      }

      const post = postSnapshot.data()!;

      // 募集投稿の所有者本人だけが操作できる
      if (
        post.ownerId !== uid ||
        application.postOwnerId !== uid
      ) {
        throw new Error("FORBIDDEN");
      }

      // 二重承認・二重却下を防ぐ
      if (application.status !== "pending") {
        throw new Error("ALREADY_PROCESSED");
      }

      // 承認時だけチャットを取得
      const chatRef = adminDb
        .collection("chats")
        .doc(application.postId);

      const chatSnapshot =
        status === "accepted"
          ? await transaction.get(chatRef)
          : null;

      // 既存チャットの整合性確認
      if (chatSnapshot?.exists) {
        const chat = chatSnapshot.data()!;

        if (
          chat.postId !== application.postId ||
          chat.ownerId !== post.ownerId
        ) {
          throw new Error("INVALID_CHAT");
        }
      }

      // ここから先は書き込みだけ
      transaction.update(applicationRef, {
        status,
        updatedAt: FieldValue.serverTimestamp(),
      });

      if (status === "accepted") {
        if (chatSnapshot?.exists) {
          transaction.update(chatRef, {
            memberIds: FieldValue.arrayUnion(
              uid,
              application.applicantId
            ),
            updatedAt: FieldValue.serverTimestamp(),
          });
        } else {
          transaction.create(chatRef, {
            postId: application.postId,
            postTitle: post.title,
            ownerId: uid,
            memberIds: [
              uid,
              application.applicantId,
            ],
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "UNKNOWN_ERROR";

    const errorResponses: Record<
      string,
      { status: number; message: string }
    > = {
      APPLICATION_NOT_FOUND: {
        status: 404,
        message: "応募が見つかりません。",
      },
      POST_NOT_FOUND: {
        status: 404,
        message: "募集投稿が見つかりません。",
      },
      FORBIDDEN: {
        status: 403,
        message: "この応募を操作する権限がありません。",
      },
      ALREADY_PROCESSED: {
        status: 409,
        message: "この応募はすでに処理されています。",
      },
      INVALID_CHAT: {
        status: 409,
        message: "チャット情報に不整合があります。",
      },
    };

    const response = errorResponses[message];

    if (response) {
      return NextResponse.json(
        { error: response.message },
        { status: response.status }
      );
    }

    console.error("応募ステータス更新エラー:", error);

    return NextResponse.json(
      { error: "応募の処理に失敗しました。" },
      { status: 500 }
    );
  }
}
