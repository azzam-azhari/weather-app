export default function ErrorBanner({ message }) {
  return message ? <div>{message}</div> : null;
}
