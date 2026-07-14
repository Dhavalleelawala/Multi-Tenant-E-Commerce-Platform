import { Link } from "react-router-dom";

const AuthLayout = ({
  title = "Login",
  subtitle = "Get access to your Orders, Wishlist and Recommendations",
  children,
  wide = false,
}) => {
  return (
    <div className="min-h-screen bg-fk-bg text-fk-text font-sans">
      <header className="bg-fk-blue text-white flex items-center justify-between gap-4 px-6 py-3 shadow-[0_2px_4px_rgba(0,0,0,0.12)]">
        <Link to="/customer" className="no-underline text-white">
          <strong className="block text-[1.35rem] italic font-bold tracking-tight leading-none">
            MultiCommerce
          </strong>
          <span className="block text-[0.7rem] text-fk-yellow-accent mt-0.5">Explore Plus</span>
        </Link>
        <div className="flex gap-[18px] flex-wrap max-[800px]:gap-3">
          <Link to="/customer/products" className="text-white no-underline text-sm font-medium hover:underline">
            Browse Products
          </Link>
          <Link to="/login" className="text-white no-underline text-sm font-medium hover:underline">
            Login
          </Link>
          <Link to="/register" className="text-white no-underline text-sm font-medium hover:underline">
            Sign Up
          </Link>
        </div>
      </header>

      <main
        className={`mx-auto my-10 grid min-h-[520px] bg-white shadow-fk-lg rounded-sm overflow-hidden max-[800px]:my-5 max-[800px]:min-h-0 ${
          wide
            ? "w-[min(960px,calc(100%-32px))] grid-cols-[300px_1fr] max-[800px]:w-[min(480px,calc(100%-24px))] max-[800px]:grid-cols-1"
            : "w-[min(860px,calc(100%-32px))] grid-cols-[320px_1fr] max-[800px]:w-[min(480px,calc(100%-24px))] max-[800px]:grid-cols-1"
        }`}
      >
        <aside className="bg-fk-blue text-white px-7 py-10 relative flex flex-col max-[800px]:px-[22px] max-[800px]:py-7 max-[800px]:pb-5">
          <h1 className="m-0 mb-3.5 text-[1.75rem] font-semibold">{title}</h1>
          <p className="m-0 text-fk-aside-text text-[0.98rem] leading-relaxed">{subtitle}</p>
          <ul className="list-none m-0 mt-7 p-0 grid gap-3.5">
            <li className="flex items-start gap-2.5 text-sm text-fk-perk-text leading-snug">
              <i className="fa-solid fa-truck-fast mt-0.5 text-fk-yellow-accent" aria-hidden="true" />
              Fast delivery across India
            </li>
            <li className="flex items-start gap-2.5 text-sm text-fk-perk-text leading-snug">
              <i className="fa-solid fa-shield-halved mt-0.5 text-fk-yellow-accent" aria-hidden="true" />
              Secure payments with Razorpay
            </li>
            <li className="flex items-start gap-2.5 text-sm text-fk-perk-text leading-snug">
              <i className="fa-solid fa-rotate-left mt-0.5 text-fk-yellow-accent" aria-hidden="true" />
              Easy returns on eligible orders
            </li>
          </ul>
          <div
            className="mt-auto pt-9 opacity-[0.22] text-[5.5rem] text-center leading-none max-[800px]:hidden"
            aria-hidden="true"
          >
            <i className="fa-solid fa-bag-shopping" />
          </div>
        </aside>

        <section className="px-10 pt-9 pb-7 flex flex-col max-[800px]:px-[22px] max-[800px]:py-7">
          {children}
        </section>
      </main>
    </div>
  );
};

export default AuthLayout;
