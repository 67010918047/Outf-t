import BannerCarousel from "./BannerCarousel";
import PremiumSlide from "./PremiumSlide";
import "./home-banner.css";

export default function HomeBanner() {
  return (
    <BannerCarousel>
    <section className="hb" aria-label="outf!t">
      <div className="hb-copy">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hb-logo-img" src="/logo-banner.png" alt="outf!t" />
        <p className="hb-tag">Discover • Share • <em>Shop • Live</em></p>
        <p className="hb-sub">
          แพลตฟอร์มแฟชั่นครบวงจร ที่ให้คุณมากกว่าการแต่งตัว<br />
          ค้นหาไอเดีย แชร์สไตล์ และช้อปตามลุคที่ชอบได้ในที่เดียว
        </p>
      </div>
    </section>
    <PremiumSlide />
    </BannerCarousel>
  );
}
