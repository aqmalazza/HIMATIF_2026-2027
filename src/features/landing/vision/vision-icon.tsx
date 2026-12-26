/** Lambang garis tiap langkah, sepadan dengan benda yang digambar vision-stage.ts. */
const shapes = [
  // Visi: diafragma lensa.
  'M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0 -19 0ZM16.2 13.3L8.2 20.7M13 16.3L2.6 13.1M8.8 15L6.4 4.4M7.8 10.7L15.8 3.3M11 7.7L21.4 10.9M15.2 9L17.6 19.6',
  // Kekeluargaan: bantalan peluru.
  'M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0 -19 0ZM8 12a4 4 0 1 0 8 0 4 4 0 1 0 -8 0ZM16.6 14.6a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0 -3.2 0ZM13 18.2a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0 -3.2 0ZM7.8 18.2a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0 -3.2 0ZM4.2 14.6a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0 -3.2 0ZM4.2 9.4a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0 -3.2 0ZM7.8 5.8a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0 -3.2 0ZM13 5.8a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0 -3.2 0ZM16.6 9.4a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0 -3.2 0Z',
  // Aspirasi: corong pengeras suara.
  'M2.5 8.5h4.5v6H2.5ZM4 8.5v6M5.5 8.5v6M7 10h1.8C13 10 16.5 8 19.5 4.5v14C16.5 15 13 13 8.8 13H7M21.5 4.2v14.6M4.7 14.5V20M2.8 20h4',
  // Potensi: silinder hidrolik yang makin tinggi.
  'M2 21.5h20M3.5 21.5v-5h4v5M5.5 16.5v-3M4.3 11.3h2.4v2.2H4.3ZM10 21.5v-7h4v7M12 14.5V9.7M10.8 7.5h2.4v2.2h-2.4ZM16.5 21.5v-9h4v9M18.5 12.5V5M17.3 2.8h2.4V5h-2.4Z',
  // Kolaborasi: dua roda gigi yang bertemu.
  'M12.7 13.2L14.3 13.4L14.3 14.6L12.7 14.8L12.4 15.8L13.6 16.8L12.8 17.8L11.5 17.1L10.6 17.7L11.0 19.2L9.7 19.6L9.1 18.2L8.1 18.2L7.5 19.6L6.2 19.2L6.6 17.7L5.7 17.1L4.4 17.8L3.6 16.8L4.8 15.8L4.5 14.8L2.9 14.6L2.9 13.4L4.5 13.2L4.8 12.2L3.6 11.2L4.4 10.2L5.7 10.9L6.6 10.3L6.2 8.8L7.5 8.4L8.1 9.8L9.1 9.8L9.7 8.4L11.0 8.8L10.6 10.3L11.5 10.9L12.8 10.2L13.6 11.2L12.4 12.2ZM10.3 14a1.7 1.7 0 1 1-3.3 0 1.7 1.7 0 0 1 3.3 0ZM19.8 7.0L21.2 7.5L20.8 8.6L19.4 8.1L18.8 8.6L19.3 10.1L18.2 10.5L17.7 9.0L17.0 8.9L16.1 10.2L15.1 9.5L15.9 8.2L15.6 7.6L14.0 7.8L13.9 6.6L15.4 6.4L15.7 5.7L14.6 4.6L15.5 3.8L16.6 4.9L17.3 4.6L17.5 3.1L18.6 3.3L18.5 4.8L19.1 5.2L20.4 4.4L21.0 5.4L19.7 6.2ZM18.6 6.8a1.0 1.0 0 1 1-2.0 0 1.0 1.0 0 0 1 2.0 0Z',
  // Kebermaknaan: giroskop.
  'M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0 -19 0ZM7.3 18A7.6 3.1 -51.6 1 0 16.7 6A7.6 3.1 -51.6 1 0 7.3 18ZM7.1 10.2A5.2 1.9 20.1 1 0 16.9 13.8A5.2 1.9 20.1 1 0 7.1 10.2ZM13.9 6.9 10.1 17.1M12 .8v1.7M12 21.5v1.7',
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
