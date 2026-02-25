import dayjs from 'dayjs';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import duration from 'dayjs/plugin/duration';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';

// Extend dayjs with plugins
dayjs.extend(relativeTime);
dayjs.extend(duration);
dayjs.extend(advancedFormat);
dayjs.extend(utc);

export function formatRelativeTimeWithUnits(
  date: string | Date,
  isAgo: boolean = true
) {
  const currentDate = dayjs();
  const diffInMilliseconds = currentDate.diff(date);

  const duration = dayjs.duration(diffInMilliseconds);

  let formattedTime = '';

  if (duration.asSeconds() < 60) {
    const seconds = Math.floor(duration.asSeconds());
    formattedTime = `${seconds} ${seconds === 1 ? 'sec' : 'secs'} ${isAgo ? 'ago' : ''}`;
  } else if (duration.asMinutes() < 60) {
    const minutes = Math.floor(duration.asMinutes());
    formattedTime = `${minutes} ${minutes === 1 ? 'min' : 'mins'} ${isAgo ? 'ago' : ''}`;
  } else if (duration.asHours() < 24) {
    const hours = Math.floor(duration.asHours());
    formattedTime = `${hours} ${hours === 1 ? 'hour' : 'hours'} ${isAgo ? 'ago' : ''}`;
  } else if (duration.asDays() < 30) {
    const days = Math.floor(duration.asDays());
    formattedTime = `${days} ${days === 1 ? 'day' : 'days'} ${isAgo ? 'ago' : ''}`;
  } else if (duration.asMonths() < 12) {
    const months = Math.floor(duration.asMonths());
    formattedTime = `${months} ${months === 1 ? 'month' : 'months'} ${isAgo ? 'ago' : ''}`;
  } else {
    const years = Math.floor(duration.asYears());
    formattedTime = `${years} ${years === 1 ? 'year' : 'years'} ${isAgo ? 'ago' : ''}`;
  }

  return formattedTime;
}
