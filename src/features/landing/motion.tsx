'use client'

import dynamic from 'next/dynamic'

/**
 * Animasi dimuat setelah halaman tampil, supaya GSAP tidak menunda isi utama. Tanpa JavaScript,
 * atau jika pengguna memilih gerakan minimal, semua isi langsung tampil tanpa animasi.
 */
export const Motion = dynamic(() => import('./animations'), { ssr: false })
