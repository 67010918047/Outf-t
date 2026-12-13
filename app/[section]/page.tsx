import { notFound } from "next/navigation";

const TITLES: Record<string, string> = {
  explore: "Explore", live: "Live", marketplace: "Marketplace", wardrobe: "My Wardrobe",
  planner: "Outfit Planner", battle: "Outfit Battle", messages: "Messages", wishlist: "Wishlist", premium: "Premium",
};

export default async function Soon({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!TITLES[section]) notFound();
  return (
    <div className="box">
      <h2>{TITLES[section]}</h2>
      <p>ฟีเจอร์นี้กำลังพัฒนา เร็ว ๆ นี้</p>
    </div>
  );
}
