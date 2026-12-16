// Icons
import {
  BookOpen,
  Calendar,
  UserCheck,
  PartyPopper,
  ClipboardList,
  GraduationCap,
  MessageCircle,
  TriangleAlert,
} from "lucide-react";

// Router
import { Link } from "react-router-dom";

// TanStack Query
import { useQuery } from "@tanstack/react-query";

// Components
import Card from "@/shared/components/ui/Card";

// Queries
import { useTodayHoliday } from "@/features/holidays/queries/holidays.queries";

// Components
import MySalaryCard from "@/features/salary/components/MySalaryCard";
import BirthdayGreetingCard from "@/features/birthday/components/BirthdayGreetingCard";

// Utils
import { getDayOfWeekUZ } from "@/shared/utils/date.utils";

// API
import { schedulesAPI } from "@/features/schedules/api/schedules.api";

// Data
import { SELF_PAYROLL_VISIBLE } from "@/shared/data/selfPayroll.data";

const Dashboard = () => {
  // Holiday Info
  const { data: holidayInfo = { isHoliday: false, holiday: null } } =
    useTodayHoliday();

  return (
    <div className="space-y-4">
      {/* Tug'ilgan kun tabrigi — faqat o'sha kuni chiziladi */}
      <BirthdayGreetingCard />

      {/* Holiday Banner */}
      {holidayInfo.isHoliday && (
        <Card className="mb-6 bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-orange-100 rounded-full">
              <PartyPopper
                className="size-8 text-orange-600"
                strokeWidth={1.5}
              />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-orange-800">
                Bugun "{holidayInfo.holiday?.name}" bayram kuni!
              </h3>
              {holidayInfo.holiday?.description && (
                <p className="text-orange-600 text-sm mt-1">
                  {holidayInfo.holiday.description}
                </p>
              )}
              <p className="text-orange-500 text-sm mt-2">
                Dam olish kunlarida darslar o'tkazilmaydi va baholar qo'yilmaydi
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Shaxsiy oylik statistikasi — o'qituvchi o'z oyligini, dars soatini
          va qarzini bir qarashda ko'radi.
          ⚠️ Oylik xodimga YOPIQ (`selfPayroll.data.js`): karta chizilmaydi,
          chunki uning manbasi (`/payroll/my-stats`) serverda 403 qaytaradi. */}
      {SELF_PAYROLL_VISIBLE && <MySalaryCard />}

      <MySchedules />

      {/* Quick Actions */}
      <Card className="space-y-4" title="Boshqa harakatlar">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Grades */}
          <Link
            to="/grades"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ClipboardList
              className="size-6 text-primary mr-3"
              strokeWidth={1.5}
            />
            <p className="font-medium text-gray-900">Baholar jurnali</p>
          </Link>

          {/* O'quvchilar davomati — bugungi darsi bor sinflar */}
          <Link
            to="/attendance/students"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <UserCheck className="size-6 text-primary mr-3" strokeWidth={1.5} />
            <p className="font-medium text-gray-900">O'quvchilar davomati</p>
          </Link>

          {/* Messages */}
          <Link
            to="/my-messages"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <MessageCircle
              className="size-6 text-primary mr-3"
              strokeWidth={1.5}
            />
            <p className="font-medium text-gray-900">Xabarlar</p>
          </Link>

          {/* Schedules */}
          <Link
            to="/schedules"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Calendar className="size-6 text-primary mr-3" strokeWidth={1.5} />
            <p className="font-medium text-gray-900">Dars jadvali</p>
          </Link>

          {/* Penalties */}
          <Link
            to="/penalties/create"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <TriangleAlert
              className="size-6 text-primary mr-3"
              strokeWidth={1.5}
            />
            <p className="font-medium text-gray-900">Jarima qo'shish</p>
          </Link>
        </div>
      </Card>
    </div>
  );
};

const MySchedules = () => {
  const today = new Date();
  const dayName = getDayOfWeekUZ(today);

  const { data: schedules = [], isLoading: loading } = useQuery({
    queryKey: ["schedules", "today", "mine"],
    queryFn: () => schedulesAPI.getMyToday().then((r) => r.data.data),
  });

  const allLessons = schedules
    .flatMap((schedule) =>
      schedule.subjects.map((subject, index) => ({
        order: subject.order,
        displayOrder: subject.order || index + 1,
        subjectName: subject.subject.name,
        className: schedule.class.name,
        startTime: subject.startTime,
        endTime: subject.endTime,
      })),
    )
    .sort((a, b) => a.order - b.order);

  if (dayName === "yakshanba") {
    return null;
  }

  if (loading) {
    return (
      <Card>
        <div className="flex items-center justify-center p-8">
          <div className="animate-pulse text-gray-500">Yuklanmoqda...</div>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Bugungi dars jadvali" className="space-y-4">
      {/* No data */}
      {allLessons.length === 0 && (
        <div className="text-center py-8">
          <BookOpen
            className="size-12 text-gray-300 mx-auto mb-3"
            strokeWidth={1.5}
          />
          <p className="text-gray-500">Bugun darslar yo'q</p>
        </div>
      )}

      {/* Lessons */}
      {!!allLessons.length && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {allLessons.map((lesson, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {/* Order */}
              <span className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 font-semibold rounded">
                {lesson.displayOrder}
              </span>

              {/* Subject and Time */}
              <div className="grow">
                <p className="text-sm font-medium text-gray-900 sm:text-base">
                  {lesson.subjectName}
                </p>
                {lesson.startTime && lesson.endTime && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    {lesson.startTime} - {lesson.endTime}
                  </p>
                )}
              </div>

              {/* Class */}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <GraduationCap
                  strokeWidth={1.5}
                  className="hidden size-4 sm:inline-block"
                />
                <span>{lesson.className}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default Dashboard;
