import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { getSessionForRunner } from "@/lib/quiz/queries";
import { submitAttempt, completeQuizSession } from "@/lib/quiz/actions";

export default async function QuizRunPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const session = await getSessionForRunner(sessionId);

  if (session.completedAt) {
    redirect(`/quiz/${sessionId}/results`);
  }

  return (
    <div>
      <AppHeader title="Quiz" />
      <QuizRunner
        session={session}
        submitAttempt={submitAttempt}
        completeQuizSession={completeQuizSession}
      />
    </div>
  );
}
