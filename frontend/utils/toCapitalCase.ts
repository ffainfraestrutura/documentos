export default function toCapitalCase(value?: string | null) {
  return (
    value?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase()) ?? ""
  );
}
