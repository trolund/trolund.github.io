import type { ReactNode } from 'react';
import ScrollDeck from './scroll-deck';

type HomeNavigationProps = {
  work: ReactNode;
  projects?: ReactNode;
  writing?: ReactNode;
  contact: ReactNode;
};

export default function HomeNavigation({ work, projects, writing, contact }: HomeNavigationProps) {
  const cards = [
    { id: 'work', label: 'Work', content: work },
    { id: 'projects', label: 'Projects', content: projects },
    { id: 'writing', label: 'Writing', content: writing },
    { id: 'contact', label: 'Contact', alias: 'footer', content: contact },
  ].filter(({ content }) => content);

  return (
    <ScrollDeck label="Portfolio" cards={cards} intro={{ id: 'intro', label: 'Introduction' }} />
  );
}
