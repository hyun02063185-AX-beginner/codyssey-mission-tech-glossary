import type { RichCopy } from './screenCopy';

export default function ScreenText({ copy }: { copy: RichCopy }) {
  return typeof copy === 'string' ? copy : copy.map((part, index) => {
    if (typeof part === 'string') return part;
    const { tag: Tag, text } = part;
    return <Tag key={index}>{text}</Tag>;
  });
}
