export function updateStreak(lastCompletedDate: string | null, current: number, longest: number) {
  const today = new Date();
  const isoToday = today.toISOString().slice(0, 10);
  if (!lastCompletedDate) {
    return { current: 1, longest: Math.max(longest, 1), lastCompletedDate: isoToday };
  }

  const last = new Date(lastCompletedDate);
  const diffDays = Math.floor((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return { current, longest, lastCompletedDate };
  }

  if (diffDays === 1) {
    const nextCurrent = current + 1;
    return { current: nextCurrent, longest: Math.max(longest, nextCurrent), lastCompletedDate: isoToday };
  }

  return { current: 1, longest: Math.max(longest, 1), lastCompletedDate: isoToday };
}
