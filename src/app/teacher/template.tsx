// A template remounts on every navigation, so each page plays its entrance animation (see .zk-page).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="zk-page">{children}</div>;
}
