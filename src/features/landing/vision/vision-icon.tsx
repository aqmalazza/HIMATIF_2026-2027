/** Lambang garis tiap langkah, sepadan dengan benda yang digambar vision-stage.ts. */
const shapes = [
  // Visi: rumah dengan tunas yang tumbuh di dalamnya.
  'M2.5 11 12 3l9.5 8M5 9.2V21h14V9.2M12 18v-6.5M12 14.5c2.6 0 3.8-1.2 3.8-3.2-2.4 0-3.8 1-3.8 3.2ZM12 16.5c-2.6 0-3.8-1.2-3.8-3.2 2.4 0 3.8 1 3.8 3.2Z',
  // Kekeluargaan: mata rantai yang saling memegang.
  'M10.2 13.8a4 4 0 0 0 5.7 0l3.4-3.4a4 4 0 0 0-5.7-5.7l-1.7 1.7M13.8 10.2a4 4 0 0 0-5.7 0l-3.4 3.4a4 4 0 0 0 5.7 5.7l1.7-1.7',
  // Aspirasi: dua gelembung bicara.
  'M4 3h11.5A1.5 1.5 0 0 1 17 4.5v5.5a1.5 1.5 0 0 1-1.5 1.5H8.5L5 14.5v-3H4A1.5 1.5 0 0 1 2.5 10V4.5A1.5 1.5 0 0 1 4 3ZM20 9.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-1V21l-3.5-3.5H11A1.5 1.5 0 0 1 9.5 16v-1.5',
  // Potensi: undakan yang makin tinggi.
  'M3 21v-4h4.5v4M7.5 21v-8H12v8M12 21V9h4.5v12M16.5 21V5H21v16M2 21h20',
  // Kolaborasi: dua roda gigi yang bertemu.
  'M12.7 13.2L14.3 13.4L14.3 14.6L12.7 14.8L12.4 15.8L13.6 16.8L12.8 17.8L11.5 17.1L10.6 17.7L11.0 19.2L9.7 19.6L9.1 18.2L8.1 18.2L7.5 19.6L6.2 19.2L6.6 17.7L5.7 17.1L4.4 17.8L3.6 16.8L4.8 15.8L4.5 14.8L2.9 14.6L2.9 13.4L4.5 13.2L4.8 12.2L3.6 11.2L4.4 10.2L5.7 10.9L6.6 10.3L6.2 8.8L7.5 8.4L8.1 9.8L9.1 9.8L9.7 8.4L11.0 8.8L10.6 10.3L11.5 10.9L12.8 10.2L13.6 11.2L12.4 12.2ZM10.3 14a1.7 1.7 0 1 1-3.3 0 1.7 1.7 0 0 1 3.3 0ZM19.8 7.0L21.2 7.5L20.8 8.6L19.4 8.1L18.8 8.6L19.3 10.1L18.2 10.5L17.7 9.0L17.0 8.9L16.1 10.2L15.1 9.5L15.9 8.2L15.6 7.6L14.0 7.8L13.9 6.6L15.4 6.4L15.7 5.7L14.6 4.6L15.5 3.8L16.6 4.9L17.3 4.6L17.5 3.1L18.6 3.3L18.5 4.8L19.1 5.2L20.4 4.4L21.0 5.4L19.7 6.2ZM18.6 6.8a1.0 1.0 0 1 1-2.0 0 1.0 1.0 0 0 1 2.0 0Z',
  // Kebermaknaan: jarum kompas.
  'M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19ZM15.8 8.2l-2.4 5.2-5.2 2.4 2.4-5.2ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2',
]

export function VisionIcon({ step, className }: { step: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d={shapes[step % shapes.length]} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
