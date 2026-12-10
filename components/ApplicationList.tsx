
"use client";

import { useEffect, useState } from "react";
import { auth } from "../lib/firebase";
import { getUserProfile } from "../services/userService";
import { Application } from "../types/application";
import { UserProfile } from "../types/user";
import ProfileModal from "./ProfileModal";

type ApplicationListProps = {
  applications: Application[];
  postId: string;
  postTitle: string;
  ownerId: string;
};

export default function ApplicationList({
  applications,
}: ApplicationListProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [profiles, setProfiles] = useState<Record<string, UserProfile>>({});
  const [selectedProfile, setSelectedProfile] =
    useState<UserProfile | null>(null);

  const [localApplications, setLocalApplications] =
    useState<Application[]>(applications);

  const [processingId, setProcessingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setLocalApplications(applications);
  }, [applications]);

  useEffect(() => {
    let cancelled = false;

    const fetchProfiles = async () => {
      const profileMap: Record<string, UserProfile> = {};

      for (const application of applications) {
        const profile = await getUserProfile(application.applicantId);

        if (profile) {
          profileMap[application.applicantId] = profile;
        }
      }

      if (!cancelled) {
        setProfiles(profileMap);
      }
    };

    if (applications.length > 0) {
      fetchProfiles().catch((error) => {
        console.error("プロフィール取得エラー:", error);
      });
    } else {
      setProfiles({});
    }

    return () => {
      cancelled = true;
    };
  }, [applications]);

  const handleStatusChange = async (
    application: Application,
    status: "accepted" | "rejected"
  ) => {
    if (processingId) return;

    setProcessingId(application.id);
    setErrorMessage("");

    try {
      const user = auth.currentUser;

      if (!user) {
        throw new Error("ログインし直してください。");
      }

      const token = await user.getIdToken();

      const response = await fetch(
        `/api/applications/${encodeURIComponent(application.id)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "応募の処理に失敗しました。"
        );
      }

      setLocalApplications((current) =>
        current.map((item) =>
          item.id === application.id
            ? { ...item, status }
            : item
        )
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "応募の処理に失敗しました。"
      );
    } finally {
      setProcessingId(null);
    }
  };

  const statusLabel = {
    pending: "応募中",
    accepted: "承認済み",
    rejected: "辞退",
  };

  return (
    <section className="mb-8 rounded-2xl border bg-white p-5 text-slate-950">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-left"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            応募者一覧
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-600">
            {localApplications.length}件の応募があります
          </p>
        </div>

        <span className="text-sm font-bold text-slate-600">
          {isOpen ? "閉じる" : "開く"}
        </span>
      </button>

      {isOpen && (
        <div className="mt-5 space-y-3">
          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700"
            >
              {errorMessage}
            </p>
          )}

          {localApplications.length === 0 ? (
            <p className="text-sm font-medium text-slate-600">
              まだ応募はありません。
            </p>
          ) : (
            localApplications.map((application) => {
              const profile = profiles[application.applicantId];

              const displayName =
                profile?.nickname ||
                profile?.name ||
                application.applicantEmail;

              const iconUrl =
                profile?.iconUrl ||
                "https://placehold.jp/150x150.png";

              const isProcessing =
                processingId === application.id;

              return (
                <div
                  key={application.id}
                  className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (profile) {
                        setSelectedProfile(profile);
                      }
                    }}
                    className="flex items-center gap-3 text-left"
                  >
                    <img
                      src={iconUrl}
                      alt="応募者アイコン"
                      className="h-12 w-12 rounded-full border bg-white object-cover"
                    />

                    <div>
                      <p className="font-bold text-slate-950">
                        {displayName}
                      </p>
                      <p
                        className={`text-xs font-bold ${
                          application.status === "accepted"
                            ? "text-green-700"
                            : application.status === "rejected"
                            ? "text-red-700"
                            : "text-slate-600"
                        }`}
                      >
                        {statusLabel[application.status]}
                      </p>
                    </div>
                  </button>

                  <div className="flex gap-2">
                    {application.status === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={processingId !== null}
                          onClick={() =>
                            handleStatusChange(
                              application,
                              "accepted"
                            )
                          }
                          className="rounded-xl bg-green-600 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing ? "処理中..." : "承認"}
                        </button>

                        <button
                          type="button"
                          disabled={processingId !== null}
                          onClick={() =>
                            handleStatusChange(
                              application,
                              "rejected"
                            )
                          }
                          className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          辞退
                        </button>
                      </>
                    )}

                    {application.status === "accepted" && (
                      <span className="rounded-xl bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
                        承認済み
                      </span>
                    )}

                    {application.status === "rejected" && (
                      <span className="rounded-xl bg-red-100 px-4 py-2 text-sm font-bold text-red-700">
                        辞退済み
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {selectedProfile && (
        <ProfileModal
          profile={selectedProfile}
          onClose={() => setSelectedProfile(null)}
        />
      )}
    </section>
  );
}
