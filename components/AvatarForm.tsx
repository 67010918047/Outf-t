"use client";

export default function AvatarForm({ action, children }: { action: (f: FormData) => Promise<void>; children: React.ReactNode }) {
  return (
    <form action={action}>
      <label className="avatar-edit" title="เปลี่ยนรูปโปรไฟล์">
        {children}
        <input type="file" name="avatar" accept="image/jpeg,image/png" hidden
          onChange={(e) => e.currentTarget.form?.requestSubmit()} />
        <span>เปลี่ยนรูป</span>
      </label>
    </form>
  );
}
