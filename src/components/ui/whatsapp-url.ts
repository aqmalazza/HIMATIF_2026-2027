/** Alamat yang langsung membuka ruang obrolan WhatsApp nomor itu, di HP maupun di laptop. */
export const whatsappUrl = (number: string) => `https://wa.me/${number.replace(/\D/g, '')}`
