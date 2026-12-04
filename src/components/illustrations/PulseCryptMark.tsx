export function PulseCryptMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="14" stroke="#51463E" strokeWidth="1.2" />
      <path
        d="M21.5 9.5C18.2 9.5 15.5 12.2 15.5 15.5C15.5 18.8 18.2 21.5 21.5 21.5C22.4 21.5 23.2 21.3 24 20.9C22.2 23 19.3 24 16.3 23.6C11.9 23 8.8 19 9.4 14.6C9.9 10.6 13.4 7.7 17.4 7.8C19 7.8 20.4 8.4 21.5 9.5Z"
        fill="#FEEDCD"
      />
      <path
        d="M11 19.5L13 13.5L15.5 15.5L18 13.5L20 19.5L15.5 23L11 19.5Z"
        fill="#221E1D"
        stroke="#E95D06"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="13.8" cy="17.2" r="1" fill="#FFCE34" />
      <circle cx="17.2" cy="17.2" r="1" fill="#FFCE34" />
    </svg>
  );
}
