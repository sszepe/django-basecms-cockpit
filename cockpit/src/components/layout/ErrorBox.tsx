interface ErrorBoxProps { message: string; }
export function ErrorBox({ message }: ErrorBoxProps) {
  if (!message) return null;
  return <div className="error-banner" role="alert"><div className="banner-text">{message}</div></div>;
}
