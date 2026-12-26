/** Peragaan tiap layanan hanya berjalan selama section-nya terlihat. */
export function animateServices() {
  const section = document.getElementById('layanan')
  if (!section) return
  const observer = new IntersectionObserver(([entry]) =>
    section.toggleAttribute('data-hidup', entry!.isIntersecting),
  )
  observer.observe(section)
  return () => {
    observer.disconnect()
    section.removeAttribute('data-hidup')
  }
}
