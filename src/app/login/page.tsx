import Link from 'next/link'

export const metadata = {
  title: 'Login - Rezva AI',
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#05050a] text-[#ede8df] font-sans flex flex-col items-center justify-center relative overflow-hidden"
         style={{ fontFamily: "'Outfit', system-ui, sans-serif" }}>
      
      {/* Background Noise & Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20"
           style={{
             backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.85\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'.028\'/%3E%3C/svg%3E")'
           }}></div>
      
      <div className="absolute top-[-10%] left-[-5%] w-[70%] h-[80%] pointer-events-none z-0"
           style={{ background: 'radial-gradient(ellipse, rgba(201, 160, 82, .07) 0%, transparent 65%)' }}></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[70%] pointer-events-none z-0"
           style={{ background: 'radial-gradient(ellipse, rgba(58, 92, 140, .07) 0%, transparent 60%)' }}></div>
           
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 h-[68px] flex items-center justify-between px-8 md:px-14 z-50 border-b border-white/5 bg-[#05050a]/80 backdrop-blur-md">
        <Link href="/" className="font-playfair text-[22px] tracking-wider" style={{
          background: 'linear-gradient(120deg, #c9a052, #e8c878, #c9a052)',
          backgroundSize: '200%',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Rezva
        </Link>
        <Link href="/" className="text-[#9a9488] text-[13px] tracking-wide hover:text-[#ede8df] transition-colors">
          Back to Home
        </Link>
      </nav>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md p-8 md:p-10 rounded-[28px] bg-[#0c0c14] border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.6)] backdrop-blur-xl">
        <div className="mb-10 text-center">
          <h1 className="font-playfair text-3xl md:text-4xl mb-3 text-[#ede8df]">
            Welcome Back
          </h1>
          <p className="text-[#9a9488] text-sm md:text-[15px] font-light">
            Sign in to access your Rezva dashboard.
          </p>
        </div>

        <form className="space-y-6" action="/dashboard">
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-widest text-[#c9a052] font-medium flex items-center gap-2">
              <span className="w-4 h-[1px] bg-[#c9a052] inline-block"></span>
              Email Address
            </label>
            <input 
              type="email" 
              required
              placeholder="you@restaurant.com"
              className="w-full bg-[#13131e] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-[#ede8df] placeholder-[#504e48] focus:outline-none focus:border-[#c9a052]/50 focus:ring-1 focus:ring-[#c9a052]/50 transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-widest text-[#c9a052] font-medium flex items-center gap-2">
              <span className="w-4 h-[1px] bg-[#c9a052] inline-block"></span>
              Password
            </label>
            <input 
              type="password" 
              required
              placeholder="••••••••"
              className="w-full bg-[#13131e] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-[#ede8df] placeholder-[#504e48] focus:outline-none focus:border-[#c9a052]/50 focus:ring-1 focus:ring-[#c9a052]/50 transition-all"
            />
          </div>

          <div className="flex items-center justify-between pb-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded border-white/20 bg-[#1a1a28] text-[#c9a052] focus:ring-[#c9a052]/30" />
              <span className="text-xs text-[#9a9488]">Remember me</span>
            </label>
            <a href="#" className="text-xs text-[#c9a052] hover:text-[#e8c878] transition-colors">
              Forgot password?
            </a>
          </div>

          <button 
            type="submit"
            className="w-full py-3.5 px-6 rounded-xl text-[#05050a] font-medium text-[14px] tracking-wide relative overflow-hidden group shadow-[0_20px_48px_rgba(201,160,82,0.15)] hover:shadow-[0_20px_48px_rgba(201,160,82,0.28)] transition-all hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #c9a052 0%, #a87828 100%)' }}
          >
            <span className="relative z-10">Sign In</span>
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </button>
        </form>

        <div className="mt-8 text-center border-t border-white/5 pt-6">
          <p className="text-xs text-[#504e48]">
            Don't have an account? <Link href="/" className="text-[#c9a052] hover:text-[#e8c878] transition-colors ml-1">Contact Sales</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
