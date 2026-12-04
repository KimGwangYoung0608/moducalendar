export interface User {
  id: string;
  name: string;
  colorIndex: number;
}

export interface Category {
  id: string;
  name: string;
  colorIndex: number;
}

export interface ScheduleFile {
  name: string;
  url: string;
  type: 'image' | 'pdf';
}

/**
 * 매월 반복 패턴 정보
 * - mode: 'day'  → 매월 N일
 * - mode: 'weekday' → 매월 N째주 X요일 (isLast=true 이면 마지막 X요일)
 */
export interface RecurringInfo {
  mode: 'day' | 'weekday';
  day?: number;       // mode === 'day' 일 때 사용 (1~31)
  week?: number;      // mode === 'weekday' 일 때 사용 (1~5)
  weekday?: number;   // 0(일) ~ 6(토)
  isLast?: boolean;   // 마지막 주 여부
}

export interface Schedule {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD format
  description: string;
  userId: string;
  categoryId: string;
  createdAt: string;
  isCompleted?: boolean; // 완료 여부
  files?: ScheduleFile[]; // 첨부 파일 (이미지, PDF)
  address?: string; // 주소 (카카오내비 연동용)
  recurring?: RecurringInfo; // 매월 반복 패턴 (없으면 date에서 추론)
}

export interface CalendarSettings {
  users: User[];
  categories: Category[];
}

export interface LunarResult {
  solarDate: string;
  lunarDate: string;
  zodiac: string;
  age: number;
}

export interface Holiday {
  date: string;
  name: string;
  isHoliday: boolean;
}
