import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { User, Category, RecurringInfo } from '@/types/calendar';
import { WEEKDAY_LABELS } from '@/utils/monthlyRecurrence';
import { cn } from '@/lib/utils';

interface MonthlyScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    day: number;
    title: string;
    description: string;
    userId: string;
    categoryId: string;
    recurring: RecurringInfo;
  }) => void;
  users: User[];
  categories: Category[];
  editingSchedule?: {
    day: number;
    title: string;
    description: string;
    userId: string;
    categoryId: string;
    recurring?: RecurringInfo;
  } | null;
}

type Mode = 'day' | 'weekday';

export function MonthlyScheduleModal({
  isOpen,
  onClose,
  onSubmit,
  users,
  categories,
  editingSchedule,
}: MonthlyScheduleModalProps) {
  const [mode, setMode] = useState<Mode>('day');
  const [day, setDay] = useState<string>('1');
  const [week, setWeek] = useState<string>('1');
  const [isLastWeek, setIsLastWeek] = useState(false);
  const [weekday, setWeekday] = useState<string>('3'); // 수요일 기본
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [userId, setUserId] = useState(users[0]?.id || 'none');
  const [categoryId, setCategoryId] = useState('none');

  const resetToDefaults = () => {
    setMode('day');
    setDay('1');
    setWeek('1');
    setIsLastWeek(false);
    setWeekday('3');
    setTitle('');
    setDescription('');
    setUserId(users[0]?.id || 'none');
    setCategoryId('none');
  };

  // 사용자 목록은 5초마다 새 배열로 교체되므로, "누구를 편집 중인지"만 추적한다.
  // 이렇게 해야 입력 중에 폼이 초기화되지 않는다.
  const editingKey = editingSchedule
    ? `${editingSchedule.day}-${editingSchedule.title}-${
        editingSchedule.recurring
          ? `${editingSchedule.recurring.mode}-${editingSchedule.recurring.day ?? ''}-${
              editingSchedule.recurring.week ?? ''
            }-${editingSchedule.recurring.weekday ?? ''}-${editingSchedule.recurring.isLast ? 1 : 0}`
          : ''
      }`
    : 'new';

  // 모달이 열린 상태에서 편집 대상이 바뀐 경우에만 폼을 채운다.
  const initializedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isOpen) {
      initializedKeyRef.current = null;
      return;
    }

    // 이미 이 대상으로 초기화했다면 다시 채우지 않는다 (입력 보존)
    if (initializedKeyRef.current === editingKey) return;

    if (editingSchedule) {
      const r: RecurringInfo =
        editingSchedule.recurring ?? { mode: 'day', day: editingSchedule.day };

      if (r.mode === 'weekday') {
        setMode('weekday');
        setWeekday(String(r.weekday ?? 0));
        setIsLastWeek(Boolean(r.isLast));
        setWeek(String(r.week ?? 1));
        setDay('1');
      } else {
        setMode('day');
        setDay(String(r.day ?? 1));
        setWeek('1');
        setIsLastWeek(false);
        setWeekday('3');
      }

      setTitle(editingSchedule.title);
      setDescription(editingSchedule.description);
      setUserId(editingSchedule.userId || 'none');
      setCategoryId(editingSchedule.categoryId || 'none');
    } else {
      resetToDefaults();
    }

    initializedKeyRef.current = editingKey;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingKey]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let recurring: RecurringInfo;

    if (mode === 'day') {
      const dayNum = parseInt(day, 10);
      if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
        alert('1~31 사이의 날짜를 입력해주세요.');
        return;
      }
      recurring = { mode: 'day', day: dayNum };
    } else {
      const weekdayNum = parseInt(weekday, 10);
      if (isLastWeek) {
        recurring = { mode: 'weekday', weekday: weekdayNum, isLast: true };
      } else {
        const weekNum = parseInt(week, 10);
        if (isNaN(weekNum) || weekNum < 1 || weekNum > 5) {
          alert('1~5 사이의 주차를 선택해주세요.');
          return;
        }
        recurring = { mode: 'weekday', weekday: weekdayNum, week: weekNum };
      }
    }

    if (!title.trim()) {
      alert('제목을 입력해주세요.');
      return;
    }

    // day 값은 호환성을 위해 1로 전달 (실제 날짜는 recurring으로 계산)
    onSubmit({
      day: mode === 'day' ? parseInt(day, 10) : 1,
      title: title.trim(),
      description: description.trim(),
      userId: userId === 'none' ? '' : userId,
      categoryId: categoryId === 'none' ? '' : categoryId,
      recurring,
    });

    resetToDefaults();
    onClose();
  };

  const handleClose = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    resetToDefaults();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleClose();
        }}
      />
      <div className="relative bg-card rounded-xl shadow-xl w-full max-w-md mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleClose();
          }}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-xl font-semibold mb-1">
          {editingSchedule ? '매월 스케줄 수정' : '매월 스케줄 추가'}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {editingSchedule
            ? '매월 반복되는 모든 스케줄이 일괄 수정됩니다'
            : '현재 연도와 다음 연도 24개월에 자동 등록됩니다'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 반복 방식 선택 */}
          <div className="space-y-2">
            <Label>반복 방식</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('day')}
                className={cn(
                  'h-10 rounded-md border text-sm font-medium transition-colors',
                  mode === 'day'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background hover:bg-muted border-input'
                )}
              >
                날짜로 지정
              </button>
              <button
                type="button"
                onClick={() => setMode('weekday')}
                className={cn(
                  'h-10 rounded-md border text-sm font-medium transition-colors',
                  mode === 'weekday'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background hover:bg-muted border-input'
                )}
              >
                요일로 지정
              </button>
            </div>
          </div>

          {/* 날짜 모드 */}
          {mode === 'day' && (
            <div className="space-y-2">
              <Label htmlFor="day">매월 날짜</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="day"
                  type="number"
                  min="1"
                  max="31"
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  className="w-24"
                  required
                />
                <span className="text-sm text-muted-foreground">일</span>
              </div>
              <p className="text-xs text-muted-foreground">
                매월 반복될 날짜 (1~31일). 해당 날짜가 없는 달은 자동 생략됩니다.
              </p>
            </div>
          )}

          {/* 요일 모드 */}
          {mode === 'weekday' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>주차</Label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3, 4, 5].map((w) => (
                    <button
                      key={w}
                      type="button"
                      disabled={isLastWeek}
                      onClick={() => setWeek(String(w))}
                      className={cn(
                        'h-9 rounded-md border text-sm transition-colors',
                        !isLastWeek && week === String(w)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background hover:bg-muted border-input',
                        isLastWeek && 'opacity-40 cursor-not-allowed'
                      )}
                    >
                      {w}째주
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsLastWeek(!isLastWeek)}
                    className={cn(
                      'h-9 rounded-md border text-sm transition-colors',
                      isLastWeek
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-muted border-input'
                    )}
                  >
                    마지막주
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  5째주가 없는 달은 자동 생략됩니다.
                </p>
              </div>

              <div className="space-y-2">
                <Label>요일</Label>
                <div className="grid grid-cols-7 gap-1">
                  {WEEKDAY_LABELS.map((label, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setWeekday(String(idx))}
                      className={cn(
                        'h-9 rounded-md border text-sm transition-colors',
                        weekday === String(idx)
                          ? idx === 0
                            ? 'bg-red-500 text-white border-red-500'
                            : idx === 6
                              ? 'bg-blue-500 text-white border-blue-500'
                              : 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background hover:bg-muted border-input'
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-2 rounded-lg bg-muted/50 text-xs text-muted-foreground">
                설정: <strong className="text-foreground">
                  {isLastWeek
                    ? `매월 마지막 ${WEEKDAY_LABELS[parseInt(weekday, 10)]}요일`
                    : `매월 ${week}째주 ${WEEKDAY_LABELS[parseInt(weekday, 10)]}요일`}
                </strong>
              </div>
            </div>
          )}

          {/* Title Input */}
          <div className="space-y-2">
            <Label htmlFor="title">스케줄 제목</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="스케줄 제목을 입력하세요"
              required
            />
          </div>

          {/* User and Category Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>사용자</Label>
              <Select value={userId} onValueChange={setUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="사용자 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">없음</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>카테고리</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="카테고리 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">없음</SelectItem>
                  {categories
                    .filter((cat) => cat.name !== '생일')
                    .map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description Input */}
          <div className="space-y-2">
            <Label htmlFor="description">상세 내용</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="상세 내용을 입력하세요 (선택사항)"
              rows={3}
            />
          </div>

          {/* Warning for editing */}
          {editingSchedule && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800">
                ⚠️ 주의: 수정 시 매월 반복되는 모든 스케줄이 일괄 변경됩니다.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleClose();
              }}
              className="flex-1"
            >
              취소
            </Button>
            <Button type="submit" className="flex-1">
              {editingSchedule ? '수정완료' : '입력완료'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
