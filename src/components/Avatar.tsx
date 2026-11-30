/**
 * A user's avatar: users.avatar is either an emoji or the URL of a photo the student uploaded.
 * Works in server and client components; sized by the surrounding font size (1.5em).
 */
export const isPhotoAvatar = (value: string | null | undefined) => Boolean(value && /^https?:\/\//.test(value));

/** For plain text (Telegram messages, titles): a photo becomes a neutral emoji. */
export const avatarEmoji = (value: string | null | undefined) => (isPhotoAvatar(value) ? "🙂" : (value ?? "🙂"));

export function Avatar({ value, className = "" }: { value: string | null | undefined; className?: string }) {
  if (isPhotoAvatar(value)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={value!} alt="" loading="lazy" className={`inline-block h-[1.5em] w-[1.5em] shrink-0 rounded-full object-cover align-middle ${className}`} />;
  }
  return <>{value}</>;
}
