
"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";

import { db } from "../lib/firebase";
import { useAuthUser } from "./useAuthUser";
import type { UserProfile } from "../types/user";

import {
  missions,
  completeMission,
  isProfileCompleted,
  getProfileRequirements,
  type OnboardingProgress,
} from "../services/onboardingService";

export function useOnboarding() {
  const {
    uid,
    loading: authLoading,
    isAllowedUser,
  } = useAuthUser();

  const [profile, setProfile] =
    useState<UserProfile | null>(null);

  const [progress, setProgress] =
    useState<OnboardingProgress>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    setProfile(null);
    setProgress({});
    setError("");

    if (!uid || !isAllowedUser) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(
      doc(db, "users", uid),

      (snapshot) => {
        const data = snapshot.exists()
          ? snapshot.data()
          : null;

        const userProfile =
          data as UserProfile | null;

        const savedProgress: OnboardingProgress =
          data?.onboarding ?? {};

        setProfile(userProfile);

        const profileDone =
          isProfileCompleted(userProfile);

        setProgress({
          ...savedProgress,
          profileCompleted:
            savedProgress.profileCompleted === true ||
            profileDone,
        });

        setLoading(false);

        if (
          profileDone &&
          !savedProgress.profileCompleted
        ) {
          void completeMission(
            uid,
            "profileCompleted"
          ).catch((err) => {
            console.error(
              "ミッションの保存に失敗しました:",
              err
            );
            setError(
              "ミッションの進捗を保存できませんでした。"
            );
          });
        }
      },

      (err) => {
        console.error(err);
        setError(
          "ミッションの進捗を取得できませんでした。"
        );
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [uid, authLoading, isAllowedUser]);

  const completedCount = missions.filter(
    (mission) => progress[mission.id] === true
  ).length;

  const currentMission =
    missions.find(
      (mission) => progress[mission.id] !== true
    ) ?? null;

  const currentMissionIndex = currentMission
    ? missions.findIndex(
        (mission) => mission.id === currentMission.id
      )
    : -1;

  return {
    uid,
    profile,
    dismissed: progress.dismissed === true,
    progress,
    loading: authLoading || loading,
    error,
    missions,
    currentMission,
    currentMissionIndex,
    completedCount,
    totalCount: missions.length,
    allCompleted: completedCount === missions.length,
    profileRequirements: getProfileRequirements(profile),
  };
}
