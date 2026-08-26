"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (data.success) {
        window.location.href = "/"
      } else {
        setError(data.message || "Login gagal.")
        setIsLoading(false)
      }
    } catch {
      setError("Terjadi kesalahan koneksi.")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-surface-container-low relative overflow-hidden">
      {/* Ambient Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[100px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-[1000px] flex flex-col md:flex-row bg-white rounded-[2.5rem] shadow-2xl shadow-surface-variant/50 border border-surface-variant/50 overflow-hidden relative z-10 m-6"
      >
        {/* Left Side - Image/Branding */}
        <div className="w-full md:w-1/2 bg-primary p-12 flex flex-col justify-between relative overflow-hidden hidden md:flex">
          <div className="absolute inset-0">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBEnzmyY2bIrPcsXULB4NN3558EDj24ImSvxrrtM6MHxHC7JrF-QxdNJJQ4V062qQoMbD95ZD_6FWHYrwIGrWz9XBbwXf56IHN6GGgfKH70RLJebMEGXMgaAe6Rl3Kyet2clLy9QRqjZWeb9laIyFYJCEjE77mwYOId6yDXLkJxv76CRiMZ1sJCcEqQYxFSo_YAXVyjuqeGhgBeI6a5HNrGz_m_8EOmqG5vl-hbMKffxIj_6xG0uI4i" 
              alt="Background" 
              className="w-full h-full object-cover opacity-20 mix-blend-overlay"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-transparent" />
          </div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/20 p-2">
              <img src="/images/logo_desa.png" alt="Logo SIDARA" className="w-full h-full object-contain" />
            </div>
            <h1 className="font-display-lg text-4xl text-white mb-4 leading-tight tracking-tight">SIDARA<br/>Admin Panel</h1>
            <p className="font-body-md text-white/80">Sistem Informasi & Data Terpadu Desa Sedaraja.</p>
          </div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
              <span className="material-symbols-outlined text-secondary-container text-3xl">shield_person</span>
              <div>
                <p className="font-title-md text-[14px] text-white">Akses Terbatas</p>
                <p className="font-label-sm text-[11px] text-white/70">Hanya untuk aparatur desa.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-center">
          <div className="mb-10 text-center md:text-left">
            <h2 className="font-display-lg text-3xl text-on-surface mb-2 tracking-tight">Selamat Datang</h2>
            <p className="font-body-md text-on-surface-variant">Silakan masuk menggunakan kredensial Anda.</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-error/10 border border-error/20 rounded-2xl text-error font-title-md text-[14px] flex items-center gap-3"
            >
              <span className="material-symbols-outlined text-[20px]">error</span>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block font-title-md text-[13px] text-on-surface-variant mb-2">Username / NIP</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/50">person</span>
                  <Input 
                    type="text" 
                    placeholder="Masukkan username" 
                    className="pl-12 h-14 rounded-2xl bg-surface-bright border-surface-variant/50 focus-visible:ring-primary focus-visible:border-primary text-[15px]"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block font-title-md text-[13px] text-on-surface-variant mb-2">
                  Password
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/50">lock</span>
                  <Input 
                    type="password" 
                    placeholder="••••••••" 
                    className="pl-12 h-14 rounded-2xl bg-surface-bright border-surface-variant/50 focus-visible:ring-primary focus-visible:border-primary text-[15px]"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={isLoading}
              className="w-full h-14 rounded-2xl bg-primary hover:bg-primary-container text-white font-title-md text-[15px] shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
            >
              {isLoading ? (
                <span className="material-symbols-outlined animate-spin">progress_activity</span>
              ) : (
                "Masuk ke Dashboard"
              )}
            </Button>
          </form>

          <div className="mt-8 p-4 bg-surface-bright rounded-2xl border border-surface-variant/30">
            <p className="font-label-sm text-[12px] text-on-surface-variant text-center mb-2">Akun Akses Cepat:</p>
            <div className="flex gap-4 justify-center">
              <button 
                type="button"
                onClick={() => { setUsername("admin@sidara.id"); setPassword("admin.sidara123"); }}
                className="text-primary font-label-sm text-[12px] hover:underline"
              >
                Isi Otomatis
              </button>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <p className="font-label-sm text-[12px] text-on-surface-variant">
              &copy; 2026 Pemerintah Desa Sedaraja. <br className="md:hidden" />All rights reserved.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
