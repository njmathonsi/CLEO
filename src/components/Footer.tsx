export default function Footer() {
  return (
    <footer className="bg-charcoal text-white mt-24">
      <div className="mx-auto max-w-7xl px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <div className="font-serif text-2xl mb-3">CLEO <span className="text-accent text-sm tracking-[0.3em]">FASHION</span></div>
          <p className="text-sm text-white/70 max-w-xs">
            Affordable, on-trend women&apos;s fashion — sourced smart, sold direct.
            Same-week local delivery across Mpumalanga.
          </p>
        </div>
        <div>
          <h4 className="uppercase text-xs tracking-widest text-accent mb-4">Shop</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li><a href="/shop" className="hover:text-accent">All Products</a></li>
            <li><a href="/shop?category=jumpsuits" className="hover:text-accent">Jumpsuits</a></li>
            <li><a href="/shop?category=denim" className="hover:text-accent">Denim</a></li>
          </ul>
        </div>
        <div>
          <h4 className="uppercase text-xs tracking-widest text-accent mb-4">Get in touch</h4>
          <ul className="space-y-2 text-sm text-white/80">
            <li>WhatsApp orders welcome</li>
            <li>Delivery across eMalahleni &amp; Mpumalanga</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} CLEO FASHION. All rights reserved.
      </div>
    </footer>
  );
}
