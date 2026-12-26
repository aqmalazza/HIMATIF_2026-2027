/** Lambang garis tiap langkah, sepadan dengan benda yang digambar vision-stage.ts. */
const shapes = [
  // Visi: satu inti dan cincin-cincin yang mengelilinginya.
  'M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM12 2.5c2.8 0 5 4.3 5 9.5s-2.2 9.5-5 9.5-5-4.3-5-9.5 2.2-9.5 5-9.5ZM2.5 12c0-2.8 4.3-5 9.5-5s9.5 2.2 9.5 5-4.3 5-9.5 5-9.5-2.2-9.5-5Z',
  // Bertaqwa: bintang bersudut delapan.
  'M5.5 5.5h13v13h-13ZM12 2.8l9.2 9.2-9.2 9.2L2.8 12ZM12 9.8a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Z',
  // Karakter: lampu gagasan.
  'M9 17.5c0-3-3-4.2-3-8a6 6 0 1 1 12 0c0 3.8-3 5-3 8ZM9.5 20h5M10.8 22.2h2.4M12 7l2 2.5-2 2.5-2-2.5Z',
  // Potensi: undakan yang makin tinggi.
  'M3 21v-4h4.5v4M7.5 21v-8H12v8M12 21V9h4.5v12M16.5 21V5H21v16M2 21h20',
  // Kekeluargaan: mata rantai yang saling memegang.
  'M10.2 13.8a4 4 0 0 0 5.7 0l3.4-3.4a4 4 0 0 0-5.7-5.7l-1.7 1.7M13.8 10.2a4 4 0 0 0-5.7 0l-3.4 3.4a4 4 0 0 0 5.7 5.7l1.7-1.7',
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
