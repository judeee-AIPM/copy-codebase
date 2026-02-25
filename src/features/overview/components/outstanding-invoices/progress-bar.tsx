import { FC } from 'react';

// Define the type for each segment of the progress bar
interface ProgressBarSegment {
  fraction: number;
  color: string;
}

interface ProgressBarProps {
  segments: ProgressBarSegment[];
  height?: string;
}

const ProgressBar: FC<ProgressBarProps> = ({ segments, height = 'h-5' }) => {
  return (
    <div className={`w-full ${height} flex gap-0.5 overflow-hidden rounded-sm`}>
      {segments.map((segment, index) => (
        <div
          key={index}
          style={{ width: `${segment.fraction * 100}%` }}
          className={`h-full ${segment?.fraction} ${segment.color}`}
          role='progressbar'
        />
      ))}
    </div>
  );
};

export default ProgressBar;
