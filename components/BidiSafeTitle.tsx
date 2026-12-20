export function BidiSafeTitle({ title }: { title: string }) {
  return title.split(/(\d+\s*[-–]\s*\d+)/u).map((part, index) =>
    /^\d+\s*[-–]\s*\d+$/u.test(part)
      ? <bdi key={`${index}-${part}`} dir="ltr" className="whitespace-nowrap">{part}</bdi>
      : part,
  );
}
