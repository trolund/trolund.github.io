import {
  LuBox,
  LuCodeXml,
  LuFileLock,
  LuGamepad2,
  LuGlobe,
  LuTerminal,
  LuWaves,
} from 'react-icons/lu';

const icons: Record<string, React.ReactNode> = {
  cube: <LuBox />,
  waves: <LuWaves />,
  lock: <LuFileLock />,
  game: <LuGamepad2 />,
  web: <LuGlobe />,
  terminal: <LuTerminal />,
  code: <LuCodeXml />,
};

export default function ProjectIcon({ name = 'code' }: { name?: string }) {
  return (
    <span
      aria-hidden
      className="row-span-2 grid size-9 place-items-center rounded-xl bg-blue-500/10 text-xl text-[#405991] md:row-span-1 dark:bg-blue-400/15 dark:text-[#adc5ff]"
    >
      {Object.hasOwn(icons, name) ? icons[name] : icons.code}
    </span>
  );
}
