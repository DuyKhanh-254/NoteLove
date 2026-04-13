import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      {...props}
    />
  );
}

export function HeartIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 20.2 4.5 12.8a4.8 4.8 0 0 1 6.8-6.8L12 6.7l.7-.7a4.8 4.8 0 0 1 6.8 6.8Z" />
    </BaseIcon>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m12 3 1.1 2.3 2.5.4-1.8 1.8.4 2.5L12 9l-2.2 1 .4-2.5L8.4 5.7l2.5-.4Z" />
      <path d="M4 12h2.2m11.6 0H20M12 19.8V22M12 2v2.2M6.8 17.2l1.6-1.6m7.9-7.9 1.6-1.6M6.8 6.8 8.4 8.4m7.9 7.9 1.6 1.6" />
      <circle cx="12" cy="12" r="3.2" />
    </BaseIcon>
  );
}

export function CameraIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4.5 7.5h3l1.4-2h6.2l1.4 2h3A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V9a1.5 1.5 0 0 1 1.5-1.5Z" />
      <circle cx="12" cy="13" r="3.5" />
    </BaseIcon>
  );
}

export function NoteIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6 4.5h9l3 3V19.5H6Z" />
      <path d="M15 4.5v3h3M8.5 11h7M8.5 14h5.5" />
    </BaseIcon>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6 4.5v3M18 4.5v3M4 8.5h16M5.5 6.5h13A1.5 1.5 0 0 1 20 8v10.5A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5V8A1.5 1.5 0 0 1 5.5 6.5Z" />
    </BaseIcon>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 4.5a4.5 4.5 0 0 1 4.5 4.5v2.2c0 1 .3 1.9.9 2.7l1 1.4H5.6l1-1.4c.6-.8.9-1.7.9-2.7V9A4.5 4.5 0 0 1 12 4.5Z" />
      <path d="M10 18.5a2 2 0 0 0 4 0" />
    </BaseIcon>
  );
}

export function CakeIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7 10.5h10v8H7Z" />
      <path d="M7 13.5h10" />
      <path d="M9.2 8.5v2M12 7v3.5M14.8 8.5v2" />
      <path d="M9.2 6.2c0 .5-.4.9-.9.9M12 4.8c0 .7-.6 1.2-1.2 1.2M14.8 6.2c0 .5-.4.9-.9.9" />
    </BaseIcon>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m14.5 6.5-5 5 5 5" />
    </BaseIcon>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m9.5 6.5 5 5-5 5" />
    </BaseIcon>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m12 3 1.2 3.4L16.6 7.6l-3.4 1.2L12 12.2l-1.2-3.4L7.4 7.6l3.4-1.2Z" />
      <path d="M18.5 14.5 19.3 17l2.5.8-2.5.8-.8 2.5-.8-2.5-2.5-.8 2.5-.8ZM5.5 14.5l.8 2.5 2.5.8-2.5.8-.8 2.5-.8-2.5-2.5-.8 2.5-.8Z" />
    </BaseIcon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7 10V8.2a5 5 0 1 1 10 0V10" />
      <rect width="12" height="10" x="6" y="10" rx="2" />
    </BaseIcon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </BaseIcon>
  );
}

export function LetterIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect width="16" height="12" x="4" y="6" rx="1.8" />
      <path d="m5 7 7 6 7-6" />
    </BaseIcon>
  );
}

export function DiaryIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7 4.5h9.5A1.5 1.5 0 0 1 18 6v13.5H8.2A2.2 2.2 0 0 1 6 17.3V5.5A1 1 0 0 1 7 4.5Z" />
      <path d="M9.2 7.5h5.8M9.2 10.5h5.8M9.2 13.5h4.2M6 6.2h1.2M6 9.2h1.2M6 12.2h1.2M6 15.2h1.2" />
    </BaseIcon>
  );
}

export function PushPinIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M9 5.2h6l-1 4 2.5 2.3H7.5L10 9.2Z" />
      <path d="M12 11.5v8.2" />
    </BaseIcon>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m15.8 5.2 3 3" />
      <path d="M6.4 18.8 5 22l3.2-1.4 10-10a2.1 2.1 0 0 0-3-3Z" />
    </BaseIcon>
  );
}
