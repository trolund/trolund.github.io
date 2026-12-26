import { VscGithubInverted } from 'react-icons/vsc';
import { FaLinkedin } from 'react-icons/fa';
import { cn } from '@/lib/utils';

type SocialLinksProps = {
  className?: string;
  linkClassName?: string;
  iconClassName?: string;
  iconSize?: number;
};

export default function SocialLinks({
  className,
  linkClassName,
  iconClassName,
  iconSize = 22,
}: SocialLinksProps) {
  const iconProps = {
    size: iconSize,
    className: iconClassName,
    color: iconClassName ? undefined : 'currentColor',
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-4 text-[0.95rem]', className)}>
      <a
        className={cn(
          'text-content-text inline-flex items-center gap-2 opacity-80 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-hidden dark:focus-visible:ring-white/25 dark:focus-visible:ring-offset-zinc-950',
          linkClassName,
        )}
        href="https://github.com/trolund"
        rel="noreferrer"
        target="_blank"
      >
        <VscGithubInverted {...iconProps} />
        GitHub
      </a>
      <a
        className={cn(
          'text-content-text inline-flex items-center gap-2 opacity-80 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-hidden dark:focus-visible:ring-white/25 dark:focus-visible:ring-offset-zinc-950',
          linkClassName,
        )}
        href="https://www.linkedin.com/in/trolund/"
        rel="noreferrer"
        target="_blank"
      >
        <FaLinkedin {...iconProps} />
        LinkedIn
      </a>
    </div>
  );
}
