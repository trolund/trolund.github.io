import { parseISO, format } from 'date-fns';

type DateFormatterProps = {
  date: Date | string;
  readingMinutes?: number;
};

export default function DateFormatter({ date: dateString, readingMinutes }: DateFormatterProps) {
  const date = dateString instanceof Date ? dateString : parseISO(dateString);
  const dateTime = dateString instanceof Date ? dateString.toISOString() : dateString;

  return (
    <span>
      <time dateTime={dateTime}>{format(date, 'LLLL d, yyyy')}</time>
      {readingMinutes && (
        <span className="tracking-normal normal-case"> · {readingMinutes} min read</span>
      )}
    </span>
  );
}
