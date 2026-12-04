import { RecurringInfo, Schedule } from '@/types/calendar';

export const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

/** 요일 정보를 사람이 읽을 수 있는 문구로 변환 */
export function formatRecurringLabel(r: RecurringInfo): string {
  if (r.mode === 'day') {
    return `매월 ${r.day}일`;
  }
  const dayLabel = WEEKDAY_LABELS[r.weekday ?? 0];
  if (r.isLast) {
    return `매월 마지막 ${dayLabel}요일`;
  }
  return `매월 ${r.week ?? 1}째주 ${dayLabel}요일`;
}

/** 요일 정보를 짧은 뱃지 문구로 변환 (목록 표시용) */
export function formatRecurringBadge(r: RecurringInfo): { top: string; bottom: string } {
  if (r.mode === 'day') {
    return { top: String(r.day), bottom: '매월' };
  }
  const dayLabel = WEEKDAY_LABELS[r.weekday ?? 0];
  return {
    top: r.isLast ? '마지막' : `${r.week}째`,
    bottom: `${dayLabel}요일`,
  };
}

/**
 * 특정 연/월에서 반복 패턴에 해당하는 날짜를 계산합니다.
 * 해당 월에 존재하지 않으면 null 반환 (예: 2월 30일, 5째주 수요일이 없는 달)
 */
export function resolveRecurringDate(
  year: number,
  month: number, // 1 ~ 12
  r: RecurringInfo
): string | null {
  // 해당 월의 마지막 날
  const lastDay = new Date(year, month, 0).getDate();

  if (r.mode === 'day') {
    const day = r.day ?? 1;
    if (day < 1 || day > lastDay) return null;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  const target = r.weekday ?? 0;

  // 마지막 주 특정 요일
  if (r.isLast) {
    for (let d = lastDay; d >= 1; d--) {
      if (new Date(year, month - 1, d).getDay() === target) {
        return `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
    }
    return null;
  }

  // N번째 주 특정 요일
  const week = r.week ?? 1;
  let firstMatch = 1;
  while (firstMatch <= lastDay && new Date(year, month - 1, firstMatch).getDay() !== target) {
    firstMatch++;
  }
  if (firstMatch > lastDay) return null;

  const day = firstMatch + (week - 1) * 7;
  if (day > lastDay) return null;

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** repeating 정보를 비교 가능한 문자열 키로 변환 */
export function recurringKey(r: RecurringInfo): string {
  if (r.mode === 'day') return `day-${r.day}`;
  return `weekday-${r.isLast ? 'last' : r.week}-${r.weekday}`;
}

/** 기존 스케줄(요일 정보 없는 경우)에 대한 패턴 추론 - 매월 N일로 취급 */
export function inferRecurringFromDate(dateStr: string): RecurringInfo {
  const day = parseInt(dateStr.split('-')[2], 10);
  return { mode: 'day', day: isNaN(day) ? 1 : day };
}

/** 스케줄의 반복 패턴 가져오기 (없으면 날짜에서 추론) */
export function getScheduleRecurring(schedule: Schedule | { date: string; recurring?: RecurringInfo }): RecurringInfo {
  return schedule.recurring ?? inferRecurringFromDate(schedule.date);
}

/** 스케줄이 주어진 반복 패턴에 속하는지 확인 */
export function matchesRecurring(
  schedule: Schedule | { date: string; recurring?: RecurringInfo },
  pattern: RecurringInfo
): boolean {
  const schedulePattern = schedule.recurring ?? inferRecurringFromDate(schedule.date);
  return recurringKey(schedulePattern) === recurringKey(pattern);
}

/** 현재 연도 + 다음 연도 (24개월) 에 대한 모든 날짜 목록 생성 */
export function buildMonthlyDates(
  pattern: RecurringInfo,
  baseYear = new Date().getFullYear()
): string[] {
  const dates: string[] = [];
  for (let y = baseYear; y <= baseYear + 1; y++) {
    for (let m = 1; m <= 12; m++) {
      const date = resolveRecurringDate(y, m, pattern);
      if (date) dates.push(date);
    }
  }
  return dates;
}
